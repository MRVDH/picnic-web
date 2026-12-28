import type { NextRequest } from "next/server";

import { mapCheckoutStart } from "@/lib/checkout/map-checkout";
import { handlePicnicRoute, readJsonBody, requireText } from "@/lib/core/picnic-route";

const OPTIONS = { route: "/api/cart/checkout/current", error: "Failed to load the checkout." };

/** POST: returns a checkout that was started earlier, to pick it up after a page reload. */
export function POST(request: NextRequest) {
  return handlePicnicRoute(request, OPTIONS, async (client) => {
    const orderId = requireText(await readJsonBody(request), "orderId");
    return mapCheckoutStart(await client.checkout.getCurrentCheckout(orderId));
  });
}
