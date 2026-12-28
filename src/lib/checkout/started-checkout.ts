// Remembers the checkout that was started in this tab, so a page reload doesn't lose it.
import { callApi } from "@/lib/core/call-api";
import type { CheckoutStartData } from "@/lib/core/checkout-types";
import { STARTED_CHECKOUT_STORAGE_KEY } from "@/lib/core/constants";
import type { CartData } from "@/lib/core/types";

type StartedCheckout = { orderId: string; cart: string };

/** What the cart holds, to notice that the user changed it after starting the checkout. */
function describeCart(cart: CartData): string {
  return `${cart.totalCount}/${cart.totalPrice}/${cart.deliveryBannerText}`;
}

export function rememberCheckout(checkout: CheckoutStartData, cart: CartData): void {
  const started: StartedCheckout = { orderId: checkout.orderId, cart: describeCart(cart) };
  sessionStorage.setItem(STARTED_CHECKOUT_STORAGE_KEY, JSON.stringify(started));
}

/**
 * Returns the checkout that was started for this cart, as Picnic has it now, or null when there is
 * none, it expired or the cart changed since: then the user starts a new one.
 */
export async function resumeCheckout(cart: CartData): Promise<CheckoutStartData | null> {
  const stored = sessionStorage.getItem(STARTED_CHECKOUT_STORAGE_KEY);
  if (!stored) return null;
  try {
    const started = JSON.parse(stored) as StartedCheckout;
    if (started.cart === describeCart(cart)) {
      const checkout = await callApi<CheckoutStartData>("/api/cart/checkout/current", "POST", {
        orderId: started.orderId,
      });
      if (new Date(checkout.transactionExpiry).getTime() > Date.now()) return checkout;
    }
  } catch {
    // Picnic no longer has the checkout.
  }
  sessionStorage.removeItem(STARTED_CHECKOUT_STORAGE_KEY);
  return null;
}
