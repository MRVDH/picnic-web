"use client";

import { CmfPageView } from "@/components/cmf/cmf-page-view";
import { ProductGrid } from "@/components/product/product-grid";
import { RscPageView } from "@/components/rsc/rsc-page-view";
import { BackArrowIcon } from "@/components/ui/back-arrow-icon";
import { ErrorView } from "@/components/ui/error-view";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslations } from "@/contexts/country-context";
import type { CmfPage } from "@/lib/cmf/cmf-page-types";
import type { Product, SearchSection } from "@/lib/core/types";
import type { RscPageModel } from "@/lib/rsc/rsc-page-types";

export type CategoryProductsState =
  | { status: "idle" }
  | { status: "loading" }
  | {
      status: "success";
      title: string;
      products: Product[];
      sections: SearchSection[];
      /** Set for pages Picnic serves as React Server Components; rendered instead of the products. */
      rscPage?: RscPageModel;
      /** Set for RSC pages that are CMF pages (most theme pages); rendered instead of `rscPage`. */
      cmfPage?: CmfPage;
    }
  | { status: "error"; message: string };

type CategoryProductsViewProps = {
  categoryName: string;
  state: CategoryProductsState;
  onBack: () => void;
  onRetry: () => void;
};

export function CategoryProductsView({
  categoryName,
  state,
  onBack,
  onRetry,
}: CategoryProductsViewProps) {
  const t = useTranslations();
  return (
    <div>
      <button
        type="button"
        onClick={onBack}
        className="mb-4 flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700"
      >
        <BackArrowIcon />
        {t.backButton}
      </button>

      {/* A card whose text is in its image links without a name; the page's own text has it. */}
      {categoryName && (
        <h2 className="text-foreground mb-3 text-lg font-semibold">{categoryName}</h2>
      )}

      {(state.status === "loading" || state.status === "idle") && <LoadingSpinner />}
      {state.status === "error" && (
        <div>
          <ErrorView message={state.message} />
          <button
            type="button"
            onClick={onRetry}
            className="mt-3 text-sm font-medium text-red-600 hover:text-red-700"
          >
            {t.retryLabel}
          </button>
        </div>
      )}
      {state.status === "success" && state.cmfPage && <CmfPageView page={state.cmfPage} />}
      {state.status === "success" && state.rscPage && !state.cmfPage && (
        <RscPageView page={state.rscPage} />
      )}
      {state.status === "success" && !state.rscPage && state.products.length === 0 && (
        <p className="py-8 text-center text-sm text-gray-500">{t.noProductsInCategory}</p>
      )}
      {state.status === "success" && state.products.length > 0 && (
        <div>
          <p className="mb-4 text-sm text-gray-500">
            {state.products.length}{" "}
            {state.products.length === 1 ? t.productSingular : t.productPlural}
          </p>
          {state.sections.length > 0 ? (
            <ProductGrid sections={state.sections} />
          ) : (
            <ProductGrid products={state.products} />
          )}
        </div>
      )}
    </div>
  );
}
