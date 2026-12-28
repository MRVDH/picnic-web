import type { NextRequest } from "next/server";

import { mapCheckoutStart } from "@/lib/checkout/map-checkout";
import { handlePicnicRoute, readJsonBody, requireText } from "@/lib/core/picnic-route";

const OPTIONS = { route: "/api/cart/checkout/coupon", error: "Failed to set the coupon code." };

/** POST: sets a coupon code on a started checkout; returns the order, whose coupon says if it's valid. */
export function POST(request: NextRequest) {
  return handlePicnicRoute(request, OPTIONS, async (client) => {
    const body = await readJsonBody(request);
    return mapCheckoutStart(
      await client.checkout.setCouponCode(requireText(body, "orderId"), requireText(body, "code"))
    );
  });
}
