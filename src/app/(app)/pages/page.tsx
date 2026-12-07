"use client";

import { useCallback, useEffect, useState } from "react";

import { useSearchParams } from "next/navigation";

import { CartToast } from "@/components/cart/cart-toast";
import { CategoryProductsView } from "@/components/category/category-products-view";
import type { CategoryProductsState } from "@/components/category/category-products-view";
import { CartProvider } from "@/contexts/cart-context";
import { useTranslations } from "@/contexts/country-context";
import { usePublishHeaderSections } from "@/contexts/header-sections-context";
import { SavedRecipesProvider } from "@/contexts/saved-recipes-context";
import { useBackNavigation } from "@/hooks/use-back-navigation";
import { usePageTitle } from "@/hooks/use-page-title";
import { TOKEN_EXPIRED_REDIRECT } from "@/lib/core/constants";
import type { ApiErrorResponse, CategoryProductsApiResponse } from "@/lib/core/types";

export default function ShortcutProductsPage() {
  const t = useTranslations();
  const searchParams = useSearchParams();

  const pageId = searchParams.get("pageId") ?? "";
  const title = searchParams.get("title") ?? t.defaultPageTitle;

  const initialStatus: CategoryProductsState = pageId
    ? { status: "loading" }
    : { status: "error", message: t.noPageSpecified };

  const [state, setState] = useState<CategoryProductsState>(initialStatus);
  const [retryCount, setRetryCount] = useState(0);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToastMessage(null), []);

  const pageTitle = state.status === "success" ? state.title : undefined;
  usePageTitle(pageTitle ?? title);

  useEffect(() => {
    if (!pageId) {
      return;
    }

    const controller = new AbortController();

    fetch(`/api/pages/products?pageId=${encodeURIComponent(pageId)}`, { signal: controller.signal })
      .then((res) => res.json())
      .then((data: CategoryProductsApiResponse & Partial<ApiErrorResponse>) => {
        if ("error" in data && data.error) {
          if (data.code === "TOKEN_EXPIRED") {
            window.location.href = TOKEN_EXPIRED_REDIRECT;
            return;
          }
          setState({ status: "error", message: data.error });
          return;
        }
        setState({
          status: "success",
          // The API sends "" for pages without a title; keep the one from the link then.
          title: data.title || title,
          products: Array.isArray(data.products) ? data.products : [],
          sections: Array.isArray(data.sections) ? data.sections : [],
          rscPage: data.rscPage,
          cmfPage: data.cmfPage,
        });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setState({
          status: "error",
          message: t.productsLoadError,
        });
      });

    return () => controller.abort();
  }, [pageId, title, retryCount, t.productsLoadError]);

  const handleBack = useBackNavigation("/search");

  const handleRetry = useCallback(() => {
    setState({ status: "loading" });
    setRetryCount((c) => c + 1);
  }, []);

  const displayName = state.status === "success" ? state.title : title;

  const sections = state.status === "success" ? state.sections : [];
  usePublishHeaderSections(sections);

  return (
    <CartProvider showToast={setToastMessage}>
      {/* Theme pages show recipe tiles, whose heart reads the saved recipes. */}
      <SavedRecipesProvider showToast={setToastMessage}>
        <div className="flex min-h-full flex-1 flex-col">
          <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
            <CategoryProductsView
              categoryName={displayName}
              state={state}
              onBack={handleBack}
              onRetry={handleRetry}
            />
          </main>
          <CartToast message={toastMessage} onDismiss={dismissToast} />
        </div>
      </SavedRecipesProvider>
    </CartProvider>
  );
}
