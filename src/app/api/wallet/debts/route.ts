import type { NextRequest } from "next/server";

import { handlePicnicRoute, readJsonBody, requireText } from "@/lib/core/picnic-route";
import { mapDebt } from "@/lib/wallet/map-debt";

const ROUTE = "/api/wallet/debts";

/** GET: the deliveries that still have to be paid. */
export function GET(request: NextRequest) {
  const options = { route: ROUTE, error: "Failed to load the open payments." };
  return handlePicnicRoute(request, options, async (client, countryCode) => ({
    debts: (await client.payment.getDebts()).delivery_debts.map((debt) =>
      mapDebt(debt, countryCode)
    ),
  }));
}

/** POST: starts the payment of a delivery's debt; returns the payment page to go to. */
export function POST(request: NextRequest) {
  const options = { route: ROUTE, error: "Failed to start the payment." };
  return handlePicnicRoute(request, options, async (client) => {
    const deliveryId = requireText(await readJsonBody(request), "deliveryId");
    const returnUrl = `${request.nextUrl.origin}/wallet`;
    const payment = await client.payment.initiateDebtPayment(deliveryId, returnUrl);
    if (!payment.redirect_url) throw new Error("Picnic sent no payment page");
    return { transactionId: payment.transaction_id, redirectUrl: payment.redirect_url };
  });
}
