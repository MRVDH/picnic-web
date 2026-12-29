import type { NextRequest } from "next/server";

import { handlePicnicRoute, readJsonBody, requireText } from "@/lib/core/picnic-route";

const OPTIONS = {
  route: "/api/wallet/payment-options",
  error: "Failed to add the payment method.",
};

/** POST: adds a payment method; direct debit needs an `iban`, which means the user agreed to it. */
export function POST(request: NextRequest) {
  return handlePicnicRoute(request, OPTIONS, async (client) => {
    const body = await readJsonBody(request);
    const paymentMethod = requireText(body, "paymentMethod");
    await client.payment.addPaymentOption({
      payment_method: paymentMethod,
      ...(typeof body.brand === "string" && { selected_brand: body.brand }),
      ...(paymentMethod === "DIRECT_DEBIT" && {
        iban: requireText(body, "iban").replace(/\s/g, ""),
        direct_debit_agreed: true,
      }),
    });
  });
}
