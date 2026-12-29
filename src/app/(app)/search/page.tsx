"use client";

import { Suspense, useCallback, useEffect, useState } from "react";

import { useRouter, useSearchParams } from "next/navigation";

import { CartToast } from "@/components/cart/cart-toast";
import { CmfPageView } from "@/components/cmf/cmf-page-view";
import { RscPageView } from "@/components/rsc/rsc-page-view";
import { ResultsView } from "@/components/search/results-view";
import { SearchBar } from "@/components/search/search-bar";
import { ErrorView } from "@/components/ui/error-view";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { CartProvider } from "@/contexts/cart-context";
import { useTranslations } from "@/contexts/country-context";
import { usePublishHeaderSections } from "@/contexts/header-sections-context";
import { SavedRecipesProvider } from "@/contexts/saved-recipes-context";
import { usePageTitle } from "@/hooks/use-page-title";
import { TOKEN_EXPIRED_REDIRECT } from "@/lib/core/constants";
import type {
  ApiErrorResponse,
  Product,
  SearchApiResponse,
  SearchLanding,
  SearchSection,
} from "@/lib/core/types";

type SearchState =
  | { status: "idle" }
  | { status: "loading"; query: string }
  | {
      status: "success";
      query: string;
      products: Product[];
      sections: SearchSection[];
    }
  | { status: "error"; query: string; message: string };

type LandingState =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; landing: SearchLanding }
  | { status: "error"; message: string };

export default function SearchRoute() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <SearchPage />
    </Suspense>
  );
}

function SearchPage() {
  const t = useTranslations();
  const searchParams = useSearchParams();
  const router = useRouter();
  const urlQuery = searchParams.get("q") ?? "";

  const [searchState, setSearchState] = useState<SearchState>({
    status: "idle",
  });

  const [landingState, setLandingState] = useState<LandingState>({
    status: "idle",
  });

  const titleContext = searchState.status !== "idle" ? `"${searchState.query}"` : undefined;
  usePageTitle(titleContext);
  usePublishHeaderSections(searchState.status === "success" ? searchState.sections : []);

  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToastMessage(null), []);

  const handleSearch = useCallback(
    async (query: string) => {
      const trimmed = query.trim();

      if (trimmed === "") {
        setSearchState({ status: "idle" });
        router.push("/search");
        return;
      }

      // Only push when the URL doesn't already carry this query —
      // avoids a redundant navigation that can cause useSearchParams
      // to transiently return stale/empty values during the transition.
      const currentQ = new URLSearchParams(window.location.search).get("q") ?? "";
      if (currentQ !== trimmed) {
        router.push(`/search?q=${encodeURIComponent(trimmed)}`);
      }
      setSearchState({ status: "loading", query: trimmed });

      try {
        const url = `/api/search?q=${encodeURIComponent(trimmed)}`;
        const response = await fetch(url);
        const data: SearchApiResponse | ApiErrorResponse = await response.json();

        if ("error" in data) {
          if ("code" in data && data.code === "TOKEN_EXPIRED") {
            window.location.href = TOKEN_EXPIRED_REDIRECT;
            return;
          }
          setSearchState({ status: "error", query: trimmed, message: data.error });
          return;
        }

        setSearchState({
          status: "success",
          query: trimmed,
          products: data.products,
          sections: data.sections,
        });
      } catch {
        setSearchState({
          status: "error",
          query: trimmed,
          message: t.searchError,
        });
      }
    },
    [router, t.searchError]
  );

  // Auto-search when the page loads with ?q= or when URL changes (back/forward)
  useEffect(() => {
    if (urlQuery) {
      handleSearch(urlQuery);
    } else {
      setSearchState({ status: "idle" });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlQuery]);

  // Fetch the landing when in idle state (no search query active)
  useEffect(() => {
    if (searchState.status !== "idle") return;
    if (landingState.status !== "idle") return;

    setLandingState({ status: "loading" });

    fetch("/api/search/landing")
      .then((res) => res.json())
      .then((data: SearchLanding & Partial<ApiErrorResponse>) => {
        if ("error" in data && data.error) {
          if (data.code === "TOKEN_EXPIRED") {
            window.location.href = TOKEN_EXPIRED_REDIRECT;
            return;
          }
          setLandingState({ status: "error", message: data.error });
          return;
        }
        setLandingState({ status: "success", landing: data });
      })
      .catch(() => {
        setLandingState({
          status: "error",
          message: t.categoriesLoadError,
        });
      });
  }, [searchState.status, landingState.status, t.categoriesLoadError]);

  return (
    <CartProvider showToast={setToastMessage}>
      <div className="flex min-h-full flex-1 flex-col">
        <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
          <div className="mb-8">
            <SearchBar
              key={urlQuery}
              onSearch={handleSearch}
              isLoading={searchState.status === "loading"}
              initialQuery={urlQuery}
            />
          </div>

          {searchState.status === "idle" && (
            <SavedRecipesProvider showToast={setToastMessage}>
              <LandingView landingState={landingState} />
            </SavedRecipesProvider>
          )}
          {searchState.status === "loading" && <LoadingSpinner />}
          {searchState.status === "error" && <ErrorView message={searchState.message} />}
          {searchState.status === "success" && (
            <ResultsView
              query={searchState.query}
              products={searchState.products}
              sections={searchState.sections}
            />
          )}
        </main>

        <CartToast message={toastMessage} onDismiss={dismissToast} />
      </div>
    </CartProvider>
  );
}

// ─── Landing sub-view ────────────────────────────────────────────────────────

function LandingView({ landingState }: { landingState: LandingState }) {
  if (landingState.status === "loading") return <LoadingSpinner />;
  if (landingState.status === "error") {
    return <ErrorView message={landingState.message} />;
  }
  if (landingState.status !== "success") return null;

  const { landing } = landingState;
  return landing.format === "cmf" ? (
    <CmfPageView page={landing.page} />
  ) : (
    <RscPageView page={landing.page} />
  );
}
