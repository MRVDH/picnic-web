"use client";

import { useCallback, useState } from "react";

import { CartToast } from "@/components/cart/cart-toast";
import { CmfPageView } from "@/components/cmf/cmf-page-view";
import { DeliverySlotBanner } from "@/components/delivery/delivery-slot-banner";
import { DeliverySlotPicker } from "@/components/delivery/delivery-slot-picker";
import { ErrorView } from "@/components/ui/error-view";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { CartProvider, useCart } from "@/contexts/cart-context";
import { useTranslations } from "@/contexts/country-context";
import { SavedRecipesProvider } from "@/contexts/saved-recipes-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { usePageTitle } from "@/hooks/use-page-title";
import type { HomeApiResponse } from "@/lib/cmf/cmf-page-types";

/**
 * The app's "Ontdek" home: the delivery slot, then the sections Picnic picks
 * for the customer (campaign cards, rows of products and recipes, the loyalty
 * card, the personal promotions and shortcuts), in the app's order.
 */
export default function DiscoverPage() {
  const t = useTranslations();
  usePageTitle(t.discoverTitle);
  const { state, retry } = useApiResource<HomeApiResponse>("/api/home", t.discoverLoadError);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const dismissToast = useCallback(() => setToastMessage(null), []);

  return (
    <CartProvider showToast={setToastMessage}>
      <SavedRecipesProvider showToast={setToastMessage}>
        <div className="flex min-h-full flex-1 flex-col">
          <main className="mx-auto w-full max-w-7xl flex-1 px-6 py-8">
            <h1 className="sr-only">{t.discoverTitle}</h1>
            <DeliverySlotSection />
            {state.status === "loading" && <LoadingSpinner />}
            {state.status === "error" && <ErrorView message={state.message} onRetry={retry} />}
            {state.status === "success" && <CmfPageView page={state.data} />}
          </main>
          <CartToast message={toastMessage} onDismiss={dismissToast} />
        </div>
      </SavedRecipesProvider>
    </CartProvider>
  );
}

/** The delivery slot at the top, as the app's action bar shows it; opens the slot picker. */
function DeliverySlotSection() {
  const cart = useCart();
  const [isPickerOpen, setIsPickerOpen] = useState(false);
  if (!cart.deliverySlot) return null;

  return (
    <div className="mb-8">
      <DeliverySlotBanner
        bannerText={cart.deliverySlot.text}
        isExplicit={cart.deliverySlot.isExplicit}
        onTap={() => setIsPickerOpen(true)}
      />
      {isPickerOpen && (
        <DeliverySlotPicker
          onClose={() => setIsPickerOpen(false)}
          onSlotSelected={(updatedCart) => {
            cart.applyCart(updatedCart);
            setIsPickerOpen(false);
          }}
        />
      )}
    </div>
  );
}
