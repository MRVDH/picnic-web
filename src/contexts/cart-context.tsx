"use client";

/**
 * Cart context for the search results page (PLP).
 *
 * Manages client-side cart state: product quantities, totals, and bundle data.
 * Provides optimistic updates with per-product mutation queuing and rollback
 * on failure. Components consume this via the `useCart` hook.
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";

import { writeCartBadgeCache } from "@/hooks/use-cart-badge-cache";
import { createMutationQueue } from "@/lib/cart/mutation-queue";
import type { BundleProgress, BundleThreshold, CartData } from "@/lib/core/types";

// ─── Toast callback type ──────────────────────────────────────────────────────

type ToastFn = (message: string) => void;

// ─── Context shape ────────────────────────────────────────────────────────────

type CartContextValue = {
  /** Product ID → current quantity in cart. */
  quantities: Map<string, number>;
  /** Total cart price in cents. */
  totalPrice: number;
  /** Total item count. */
  totalCount: number;
  /** Product ID → bundle thresholds (empty until data is registered). */
  bundleData: Map<string, BundleThreshold[]>;
  /** Whether the initial cart fetch is in progress. */
  isLoading: boolean;
  /** Add 1 unit of a product (optimistic). */
  addProduct: (productId: string, maxCount: number) => void;
  /** Remove 1 unit of a product (optimistic). */
  removeProduct: (productId: string) => void;
  /** Get current quantity for a product (0 if not in cart). */
  getQuantity: (productId: string) => number;
  /** Get bundle progress for a product, or null. */
  getBundleProgress: (productId: string) => BundleProgress | null;
  /** Register bundle thresholds for a product (from search results). */
  registerBundleData: (productId: string, thresholds: BundleThreshold[]) => void;
  /** Re-fetch /api/cart and reconcile state. Used after bulk operations like recipe add. */
  refresh: () => void;
  /**
   * The cart's delivery slot line: the chosen slot, or the prompt to choose one ("Kies je
   * bezorgmoment"). `null` until the cart is loaded.
   */
  deliverySlot: { text: string; isExplicit: boolean } | null;
  /** Reconcile with a cart the server returned, e.g. after choosing a delivery slot. */
  applyCart: (cart: CartData) => void;
};

const CartContext = createContext<CartContextValue | null>(null);

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return ctx;
}

/**
 * Optional hook: returns CartContextValue if inside a CartProvider, else null.
 * Used by SharedHeader to optionally consume cart state.
 */
export function useCartOptional(): CartContextValue | null {
  return useContext(CartContext);
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

/** Total quantity per product. A product can sit on several lines (e.g. in a recipe group). */
function buildQuantitiesMap(cart: CartData): Map<string, number> {
  const map = new Map<string, number>();
  for (const item of cart.items) {
    map.set(item.productId, (map.get(item.productId) ?? 0) + item.quantity);
  }
  return map;
}

async function postCartMutation(productId: string, action: "add" | "remove"): Promise<CartData> {
  const response = await fetch("/api/cart", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ productId, action, count: 1 }),
  });

  const data = await response.json();

  if (!response.ok || "error" in data) {
    throw new Error(data.error ?? "Cart mutation failed");
  }

  return data as CartData;
}

// ─── Provider ─────────────────────────────────────────────────────────────────

type CartProviderProps = {
  children: ReactNode;
  showToast?: ToastFn;
};

export function CartProvider({ children, showToast }: CartProviderProps) {
  const [quantities, setQuantities] = useState<Map<string, number>>(new Map());
  const [totalPrice, setTotalPrice] = useState(0);
  const [totalCount, setTotalCount] = useState(0);
  const [bundleData, setBundleData] = useState<Map<string, BundleThreshold[]>>(new Map());
  const [isLoading, setIsLoading] = useState(true);
  const [deliverySlot, setDeliverySlot] = useState<CartContextValue["deliverySlot"]>(null);

  // Track the last server-confirmed quantities for rollback.
  const confirmedRef = useRef<Map<string, number>>(new Map());
  const confirmedTotalPriceRef = useRef(0);
  const confirmedTotalCountRef = useRef(0);
  const showToastRef = useRef(showToast);

  // Keep the toast ref in sync without accessing during render.
  useEffect(() => {
    showToastRef.current = showToast;
  }, [showToast]);

  // Publish totals to the persistent header badge (it lives outside this provider).
  useEffect(() => {
    if (isLoading) return;
    writeCartBadgeCache({ totalPrice, totalCount });
  }, [isLoading, totalPrice, totalCount]);

  // Reconcile state from a server response.
  const reconcileFromServer = useCallback((cart: CartData) => {
    const newQuantities = buildQuantitiesMap(cart);
    confirmedRef.current = new Map(newQuantities);
    confirmedTotalPriceRef.current = cart.totalPrice;
    confirmedTotalCountRef.current = cart.totalCount;
    setQuantities(newQuantities);
    setTotalPrice(cart.totalPrice);
    setTotalCount(cart.totalCount);
    setDeliverySlot({
      text: cart.deliveryBannerText,
      isExplicit: cart.selectedSlot?.isExplicitSelection ?? false,
    });
  }, []);

  // Rollback to last confirmed state for a specific product.
  const rollbackProduct = useCallback((productId: string) => {
    setQuantities((prev) => {
      const next = new Map(prev);
      const confirmedQty = confirmedRef.current.get(productId) ?? 0;
      if (confirmedQty === 0) {
        next.delete(productId);
      } else {
        next.set(productId, confirmedQty);
      }
      return next;
    });
    setTotalPrice(confirmedTotalPriceRef.current);
    setTotalCount(confirmedTotalCountRef.current);
  }, []);

  // Mutation queue — initialized lazily in an effect to avoid ref access during render.
  const queueRef = useRef<ReturnType<typeof createMutationQueue<CartData>> | null>(null);

  useEffect(() => {
    queueRef.current = createMutationQueue<CartData>((productId, result, error) => {
      if (error) {
        rollbackProduct(productId);
        showToastRef.current?.("Er ging iets mis. Probeer het opnieuw.");
        return;
      }
      if (result) {
        reconcileFromServer(result);
      }
    });
  }, [rollbackProduct, reconcileFromServer]);

  // Initial cart fetch.
  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/cart", { signal: controller.signal })
      .then((res) => res.json())
      .then((data: CartData) => {
        if ("error" in data) {
          setIsLoading(false);
          return;
        }
        reconcileFromServer(data);
        setIsLoading(false);
      })
      .catch((err) => {
        if (err instanceof DOMException && err.name === "AbortError") return;
        setIsLoading(false);
      });

    return () => {
      controller.abort();
    };
  }, [reconcileFromServer]);

  // ─── Actions ──────────────────────────────────────────────────────────

  const addProduct = useCallback((productId: string, maxCount: number) => {
    setQuantities((prev) => {
      const current = prev.get(productId) ?? 0;
      if (current >= maxCount) return prev;
      const next = new Map(prev);
      next.set(productId, current + 1);
      return next;
    });

    // Optimistic total bump (+1 item — actual price reconciled on response).
    setTotalCount((c) => c + 1);

    queueRef.current?.enqueue(productId, () => postCartMutation(productId, "add"));
  }, []);

  const removeProduct = useCallback((productId: string) => {
    setQuantities((prev) => {
      const current = prev.get(productId) ?? 0;
      if (current <= 0) return prev;
      const next = new Map(prev);
      const newQty = current - 1;
      if (newQty === 0) {
        next.delete(productId);
      } else {
        next.set(productId, newQty);
      }
      return next;
    });

    setTotalCount((c) => Math.max(0, c - 1));

    queueRef.current?.enqueue(productId, () => postCartMutation(productId, "remove"));
  }, []);

  const getQuantity = useCallback(
    (productId: string): number => quantities.get(productId) ?? 0,
    [quantities]
  );

  const getBundleProgress = useCallback(
    (productId: string): BundleProgress | null => {
      const thresholds = bundleData.get(productId);
      if (!thresholds || thresholds.length === 0) return null;
      return {
        productId,
        thresholds,
        currentQuantity: quantities.get(productId) ?? 0,
      };
    },
    [bundleData, quantities]
  );

  const registerBundleData = useCallback((productId: string, thresholds: BundleThreshold[]) => {
    if (thresholds.length === 0) return;
    setBundleData((prev) => {
      if (prev.has(productId)) return prev;
      const next = new Map(prev);
      next.set(productId, thresholds);
      return next;
    });
  }, []);

  const refresh = useCallback(() => {
    fetch("/api/cart")
      .then((res) => res.json())
      .then((data: CartData) => {
        if (!("error" in data)) reconcileFromServer(data);
      })
      .catch(() => {});
  }, [reconcileFromServer]);

  const value = useMemo<CartContextValue>(
    () => ({
      quantities,
      totalPrice,
      totalCount,
      bundleData,
      isLoading,
      addProduct,
      removeProduct,
      getQuantity,
      getBundleProgress,
      registerBundleData,
      refresh,
      deliverySlot,
      applyCart: reconcileFromServer,
    }),
    [
      quantities,
      totalPrice,
      totalCount,
      bundleData,
      isLoading,
      addProduct,
      removeProduct,
      getQuantity,
      getBundleProgress,
      registerBundleData,
      refresh,
      deliverySlot,
      reconcileFromServer,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}
