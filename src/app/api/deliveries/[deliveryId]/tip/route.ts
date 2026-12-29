import type { NextRequest } from "next/server";

import type { TipConfigData } from "@/lib/core/delivery-types";
import { BadRequestError, handlePicnicRoute, readJsonBody } from "@/lib/core/picnic-route";

type Context = { params: Promise<{ deliveryId: string }> };

const ROUTE = "/api/deliveries/[deliveryId]/tip";

/** GET: the driver, and whether and how much the user can tip. */
export function GET(request: NextRequest, { params }: Context) {
  const options = { route: ROUTE, error: "Failed to load the tip options." };
  return handlePicnicRoute(request, options, async (client): Promise<TipConfigData> => {
    const { runner, config } = await client.delivery.getTipConfig((await params).deliveryId);
    return {
      allowed: config.tipping_allowed,
      runnerName: runner?.runner_first_name ?? null,
      runnerImageUrl: runner?.runner_image_url ?? null,
      amounts: config.tip_amounts,
      limits: config.tip_limits,
    };
  });
}

/** POST: creates a tip and starts its payment; returns the payment page to go to. */
export function POST(request: NextRequest, { params }: Context) {
  const options = { route: ROUTE, error: "Failed to send the tip." };
  return handlePicnicRoute(request, options, async (client) => {
    const { deliveryId } = await params;
    const { amount, comment } = await readJsonBody(request);
    if (!Number.isInteger(amount) || (amount as number) <= 0) {
      throw new BadRequestError("amount must be a positive number of cents");
    }
    const { tip_id: tipId } = await client.delivery.submitTip(
      deliveryId,
      amount as number,
      typeof comment === "string" && comment.trim() ? comment.trim() : undefined
    );
    const returnUrl = `${request.nextUrl.origin}/deliveries/${encodeURIComponent(deliveryId)}/tip/${encodeURIComponent(tipId)}`;
    const payment = await client.delivery.initiateTipPayment(tipId, returnUrl);
    const redirectUrl = payment.action?.redirect_url ?? payment.issuer_authentication_url;
    // Without a payment page Picnic charges the stored payment method, so the status page is next.
    return { redirectUrl: redirectUrl || returnUrl };
  });
}
