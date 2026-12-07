import type { ApiErrorResponse, CartData } from "@/lib/core/types";

let inFlight: Promise<CartData | ApiErrorResponse> | null = null;

/**
 * Reads the cart when a page opens. The header badge, CartProvider and the cart and checkout pages
 * all load the cart in the same render, so each would send its own GET to Picnic. A call made
 * while a load is in flight gets that load's result instead; the first call after it settles sends
 * a new request.
 *
 * Reads after a cart change (CartProvider's `refresh`) fetch on their own, so they never get a
 * response that was sent before the change.
 */
export function loadCart(): Promise<CartData | ApiErrorResponse> {
  inFlight ??= fetch("/api/cart")
    .then((res) => res.json() as Promise<CartData | ApiErrorResponse>)
    .finally(() => {
      inFlight = null;
    });
  return inFlight;
}
