"use client";

import { use, useCallback, useEffect, useState } from "react";

import Link from "next/link";

import { CartToast } from "@/components/cart/cart-toast";
import { AllergenBadges } from "@/components/product/allergen-badges";
import { NutritionTable } from "@/components/product/nutrition-table";
import { FavoriteButton } from "@/components/recipe/favorite-button";
import { IngredientEditModal } from "@/components/recipe/ingredient-edit-modal";
import { RecipeHeroImage } from "@/components/recipe/recipe-hero-image";
import { RecipeIngredientRow } from "@/components/recipe/recipe-ingredient-row";
import { ErrorView } from "@/components/ui/error-view";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { CartProvider, useCart } from "@/contexts/cart-context";
import { useCountryCode, useTranslations } from "@/contexts/country-context";
import { SavedRecipesProvider } from "@/contexts/saved-recipes-context";
import { usePageTitle } from "@/hooks/use-page-title";
import { TOKEN_EXPIRED_REDIRECT } from "@/lib/core/constants";
import { formatEuroPrice } from "@/lib/core/format-price";
import type { ApiErrorResponse, RecipeDetail } from "@/lib/core/types";
import { renderMarkdownBold } from "@/lib/pml/render-markdown-bold";

type PageState =
  | { status: "loading" }
  | { status: "success"; recipe: RecipeDetail }
  | { status: "error"; message: string };

type AddState = "idle" | "adding" | "done";

/** The ingredients selected when the recipe opens: all but the condiments and unavailable ones. */
const defaultCheckedIds = (recipe: RecipeDetail): Set<string> =>
  new Set(recipe.ingredients.filter((i) => !i.isCondiment && !i.isUnavailable).map((i) => i.id));

// ─── Inner page (needs cart context) ─────────────────────────────────────────

function RecipeDetailInner({ recipeId }: { recipeId: string }) {
  const t = useTranslations();
  const countryCode = useCountryCode();
  const { refresh } = useCart();

  const [pageState, setPageState] = useState<PageState>({ status: "loading" });
  const [portions, setPortions] = useState(2);
  const [addState, setAddState] = useState<AddState>("idle");
  const [confirmedPortions, setConfirmedPortions] = useState<number | null>(null);
  const [checkedIds, setCheckedIds] = useState<Set<string>>(() => new Set());
  const [editingIngredientId, setEditingIngredientId] = useState<string | null>(null);

  usePageTitle(pageState.status === "success" ? pageState.recipe.name : t.cookbookTitle);

  useEffect(() => {
    const controller = new AbortController();
    fetch(`/api/recipe/${encodeURIComponent(recipeId)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: RecipeDetail & Partial<ApiErrorResponse>) => {
        if ("error" in data && data.error) {
          if (data.error === "Your token has expired") {
            window.location.href = TOKEN_EXPIRED_REDIRECT;
            return;
          }
          setPageState({ status: "error", message: data.error });
          return;
        }
        const recipe = data as RecipeDetail;
        const p = recipe.portions ?? 2;
        setConfirmedPortions(p);
        setPortions(p);
        setPageState({ status: "success", recipe });
        setCheckedIds(defaultCheckedIds(recipe));
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setPageState({ status: "error", message: t.recipeLoadError });
      });
    return () => controller.abort();
  }, [recipeId, t.recipeLoadError]);

  /** Merge a freshly fetched recipe into page state; shared by the portions
   *  debounce below and by the ingredient editor's save handler. */
  const applyFetchedRecipe = useCallback((fetched: RecipeDetail, forPortions: number) => {
    setConfirmedPortions(forPortions);
    setPageState((prev) =>
      prev.status === "success"
        ? {
            status: "success",
            recipe: {
              ...prev.recipe,
              portions: fetched.portions,
              ingredients: fetched.ingredients,
              steps: fetched.steps,
              stepsPortionWarning: fetched.stepsPortionWarning,
              recipeNutritionRows: fetched.recipeNutritionRows,
            },
          }
        : prev
    );
    setCheckedIds(defaultCheckedIds(fetched));
  }, []);

  useEffect(() => {
    if (pageState.status !== "success") return;
    if (confirmedPortions === null || confirmedPortions === portions) return;

    const controller = new AbortController();
    const timer = setTimeout(() => {
      fetch(`/api/recipe/${encodeURIComponent(recipeId)}?portions=${portions}`, {
        signal: controller.signal,
      })
        .then((res) => res.json())
        .then((data: RecipeDetail & Partial<ApiErrorResponse>) => {
          if (!("error" in data) || !data.error) {
            applyFetchedRecipe(data as RecipeDetail, portions);
          }
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") return;
        });
    }, 600);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [portions, confirmedPortions, pageState.status, recipeId, applyFetchedRecipe]);

  const handleAddToCart = useCallback(async () => {
    if (pageState.status !== "success" || addState !== "idle") return;
    setAddState("adding");
    const { recipe } = pageState;
    const selectedIngredients = recipe.ingredients
      .filter((ing) => checkedIds.has(ing.id))
      .map((ing) => ({
        id: ing.id,
        ingredientId: ing.ingredientId,
        count: Math.max(1, Math.ceil((ing.quantity * portions) / recipe.portions)),
      }));
    try {
      const res = await fetch(`/api/recipe/${encodeURIComponent(recipeId)}/add-to-cart`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ portions, selectedIngredients }),
      });
      if (!res.ok) {
        setAddState("idle");
        return;
      }
      refresh();
      setAddState("done");
      setTimeout(() => setAddState("idle"), 2500);
    } catch {
      setAddState("idle");
    }
  }, [pageState, addState, portions, recipeId, refresh, checkedIds]);

  if (pageState.status === "loading") {
    return (
      <div className="flex min-h-full flex-1 flex-col">
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
          <LoadingSpinner />
        </main>
      </div>
    );
  }

  if (pageState.status === "error") {
    return (
      <div className="flex min-h-full flex-1 flex-col">
        <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
          <ErrorView
            message={pageState.message}
            onRetry={() => setPageState({ status: "loading" })}
          />
        </main>
      </div>
    );
  }

  const { recipe } = pageState;
  const mainIngredients = recipe.ingredients.filter((i) => !i.isCondiment);
  const condiments = recipe.ingredients.filter((i) => i.isCondiment);
  const ingredientsRefreshing = confirmedPortions !== null && confirmedPortions !== portions;

  const pricePortions = ingredientsRefreshing ? (confirmedPortions ?? portions) : portions;
  const totalCents = mainIngredients.reduce((sum, ing) => {
    if (ing.isUnavailable) return sum;
    const qty = Math.max(1, Math.ceil((ing.quantity * pricePortions) / recipe.portions));
    const bundleTier = ing.priceRanges?.filter((t) => t.quantity <= qty).at(-1);
    const unitPrice = bundleTier ? bundleTier.pricePerUnit : ing.displayPrice;
    return sum + unitPrice * qty;
  }, 0);
  const pricePerServing =
    pricePortions > 0 ? formatEuroPrice(Math.round(totalCents / pricePortions)) : null;

  const buttonLabel =
    addState === "adding"
      ? t.recipeAddingToCart
      : addState === "done"
        ? t.recipeAddedToCart
        : t.recipeAddToCart;

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-8">
        {/* Back link */}
        <Link
          href="/cookbook"
          className="text-text-muted hover:text-foreground mb-6 inline-flex items-center gap-1 text-sm transition-colors"
        >
          ← {t.cookbookTitle}
        </Link>

        {/* Hero image */}
        <div className="relative mb-8 overflow-hidden rounded-2xl bg-gray-50">
          <FavoriteButton recipeId={recipeId} className="absolute top-3 right-3 z-10" />
          {recipe.imageId ? (
            <RecipeHeroImage imageId={recipe.imageId} countryCode={countryCode} alt={recipe.name} />
          ) : (
            <div className="aspect-video w-full bg-gray-100" />
          )}
        </div>

        {/* Title */}
        <h1 className="text-foreground mb-3 text-2xl font-bold">{recipe.name}</h1>

        {/* Meta: portions · price per serving · total · cooking time */}
        <div className="text-text-muted mb-6 flex flex-wrap items-center gap-4 text-sm">
          <span className="flex items-center gap-2">
            {t.recipePortions}:{" "}
            <button
              type="button"
              onClick={() => setPortions((p) => Math.max(1, p - 1))}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-gray-300 text-xs transition-colors hover:border-gray-500"
            >
              −
            </button>
            <span className="text-foreground mx-1 font-medium">{portions}</span>
            <button
              type="button"
              onClick={() => setPortions((p) => p + 1)}
              className="inline-flex h-6 w-6 items-center justify-center rounded-full border border-gray-300 text-xs transition-colors hover:border-gray-500"
            >
              +
            </button>
          </span>
          {pricePerServing && (
            <span
              className={`transition-opacity duration-150 ${ingredientsRefreshing ? "opacity-40" : ""}`}
            >
              <span className="text-foreground font-medium">{pricePerServing}</span>{" "}
              <span className="text-gray-400">{t.recipePricePerServing}</span>
              <span className="mx-1.5 text-gray-300">·</span>
              <span className="text-foreground font-medium">
                {formatEuroPrice(totalCents)}
              </span>{" "}
              <span className="text-gray-400">{t.recipePriceTotal}</span>
              {recipe.cookingTimeMinutes !== null && (
                <>
                  <span className="mx-1.5 text-gray-300">·</span>
                  <span>
                    ⏱ {recipe.cookingTimeMinutes} {t.cookingTimeMinutes}
                  </span>
                </>
              )}
            </span>
          )}
        </div>

        {/* Add to cart */}
        {mainIngredients.length > 0 && (
          <button
            type="button"
            onClick={handleAddToCart}
            disabled={addState !== "idle" || ingredientsRefreshing || checkedIds.size === 0}
            className={`mb-8 w-full rounded-xl px-6 py-3 text-sm font-semibold text-white transition-colors focus:ring-2 focus:ring-offset-2 focus:outline-none ${
              addState === "done"
                ? "bg-green-500 focus:ring-green-500"
                : "bg-picnic-red focus:ring-picnic-red hover:bg-red-700 disabled:opacity-60"
            }`}
          >
            {buttonLabel}
          </button>
        )}

        {/* Refreshable content: ingredients, steps, nutrition */}
        <div className="relative">
          {ingredientsRefreshing && (
            <div className="absolute inset-0 z-10 flex items-center justify-center">
              <div className="border-t-picnic-red h-8 w-8 animate-spin rounded-full border-4 border-gray-200" />
            </div>
          )}
          <div
            className={`transition-opacity duration-150 ${ingredientsRefreshing ? "pointer-events-none opacity-40" : ""}`}
          >
            {mainIngredients.length > 0 && (
              <section className="mb-6">
                <h2 className="text-foreground mb-2 text-base font-semibold">
                  {t.recipeIngredients}
                </h2>
                <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white px-4">
                  {mainIngredients.map((ing) => (
                    <RecipeIngredientRow
                      key={ing.id}
                      ingredient={ing}
                      qty={Math.max(1, Math.ceil((ing.quantity * pricePortions) / recipe.portions))}
                      portions={pricePortions}
                      basePortion={recipe.portions}
                      checked={checkedIds.has(ing.id)}
                      onToggle={() =>
                        setCheckedIds((prev) => {
                          const next = new Set(prev);
                          if (next.has(ing.id)) next.delete(ing.id);
                          else next.add(ing.id);
                          return next;
                        })
                      }
                      onEdit={
                        ing.ingredientId
                          ? () => setEditingIngredientId(ing.ingredientId)
                          : undefined
                      }
                    />
                  ))}
                </div>
              </section>
            )}
            {condiments.length > 0 && (
              <section className="mb-6">
                <h2 className="text-text-muted mb-2 text-sm font-medium">{t.recipeCondiments}</h2>
                <div className="divide-y divide-gray-100 rounded-xl border border-gray-100 bg-gray-50 px-4">
                  {condiments.map((ing) => (
                    <RecipeIngredientRow
                      key={ing.id}
                      ingredient={ing}
                      qty={Math.max(1, Math.ceil((ing.quantity * pricePortions) / recipe.portions))}
                      portions={pricePortions}
                      basePortion={recipe.portions}
                      checked={checkedIds.has(ing.id)}
                      onToggle={() =>
                        setCheckedIds((prev) => {
                          const next = new Set(prev);
                          if (next.has(ing.id)) next.delete(ing.id);
                          else next.add(ing.id);
                          return next;
                        })
                      }
                      onEdit={
                        ing.ingredientId
                          ? () => setEditingIngredientId(ing.ingredientId)
                          : undefined
                      }
                    />
                  ))}
                </div>
              </section>
            )}
            {recipe.steps.length > 0 && (
              <section className="mb-6">
                <h2 className="text-foreground mb-3 text-base font-semibold">{t.recipeSteps}</h2>
                {recipe.stepsPortionWarning && (
                  <p className="mb-3 rounded-lg bg-amber-50 px-4 py-2 text-xs text-amber-700">
                    {recipe.stepsPortionWarning}
                  </p>
                )}
                <ol className="space-y-4">
                  {recipe.steps.map((step, i) => (
                    <li key={i} className="flex gap-3">
                      <span className="bg-picnic-red mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold text-white">
                        {i + 1}
                      </span>
                      <p className="text-text-dark text-sm leading-relaxed">
                        {renderMarkdownBold(step)}
                      </p>
                    </li>
                  ))}
                </ol>
              </section>
            )}
            {recipe.recipeNutritionRows.length > 0 && (
              <section className="mb-6">
                <h2 className="text-foreground mb-2 text-base font-semibold">
                  {t.recipeNutrition}
                </h2>
                <p className="text-text-muted mb-2 text-xs">{t.recipePricePerServing}</p>
                <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
                  <NutritionTable rows={recipe.recipeNutritionRows} />
                </div>
              </section>
            )}
          </div>
        </div>

        {/* Allergens */}
        {(recipe.allergens.confirmed.length > 0 || recipe.allergens.mayContain.length > 0) && (
          <section className="mb-6 rounded-xl border border-gray-200 bg-white p-4">
            <AllergenBadges
              allergens={recipe.allergens}
              title=""
              confirmedLabel={t.recipeAllergens}
              mayContainLabel={t.recipeMayContain}
            />
          </section>
        )}
        {editingIngredientId && (
          <IngredientEditModal
            recipeId={recipeId}
            ingredientId={editingIngredientId}
            portions={pricePortions}
            onClose={() => setEditingIngredientId(null)}
            onSaved={() => {
              setEditingIngredientId(null);
              fetch(`/api/recipe/${encodeURIComponent(recipeId)}?portions=${pricePortions}`)
                .then((res) => res.json())
                .then((data: RecipeDetail & Partial<ApiErrorResponse>) => {
                  if (!("error" in data) || !data.error) {
                    applyFetchedRecipe(data as RecipeDetail, pricePortions);
                  }
                })
                .catch(() => {});
              refresh();
            }}
          />
        )}
      </main>
    </div>
  );
}

// ─── Page wrapper ─────────────────────────────────────────────────────────────

export default function RecipeDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToastMessage(null), []);

  return (
    <CartProvider>
      <SavedRecipesProvider showToast={setToastMessage}>
        <RecipeDetailInner recipeId={id} />
        <CartToast message={toastMessage} onDismiss={dismissToast} />
      </SavedRecipesProvider>
    </CartProvider>
  );
}
