import type { NextRequest } from "next/server";

import { BadRequestError, handlePicnicRoute } from "@/lib/core/picnic-route";

const OPTIONS = { route: "/api/wallet/debts/status", error: "Failed to load the payment." };

/** GET ?transactionId=: the status of a debt's payment: PAID, PENDING, FAILED or CHARGEBACK. */
export function GET(request: NextRequest) {
  return handlePicnicRoute(request, OPTIONS, async (client) => {
    const transactionId = request.nextUrl.searchParams.get("transactionId");
    if (!transactionId) throw new BadRequestError("transactionId is required");
    return { status: (await client.payment.getWalletTransactionStatus(transactionId)).status };
  });
}
