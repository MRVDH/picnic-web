import type { NextRequest } from "next/server";

import { handlePicnicRoute } from "@/lib/core/picnic-route";

type Context = { params: Promise<{ optionId: string }> };

const ROUTE = "/api/wallet/payment-options/[optionId]";

/** PUT: makes a stored payment method the preferred one. */
export function PUT(request: NextRequest, { params }: Context) {
  const options = { route: ROUTE, error: "Failed to change the payment method." };
  return handlePicnicRoute(request, options, async (client) =>
    client.payment.setPreferredPaymentOption((await params).optionId)
  );
}

/** DELETE: removes a stored payment method. */
export function DELETE(request: NextRequest, { params }: Context) {
  const options = { route: ROUTE, error: "Failed to remove the payment method." };
  return handlePicnicRoute(request, options, async (client) =>
    client.payment.deletePaymentOption((await params).optionId)
  );
}
