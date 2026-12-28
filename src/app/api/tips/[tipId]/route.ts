import type { NextRequest } from "next/server";

import { handlePicnicRoute } from "@/lib/core/picnic-route";

const OPTIONS = { route: "/api/tips/[tipId]", error: "Failed to load the tip." };

/** GET: whether a tip is paid. */
export function GET(request: NextRequest, { params }: { params: Promise<{ tipId: string }> }) {
  return handlePicnicRoute(request, OPTIONS, async (client) => {
    const checkout = await client.delivery.getTipCheckout((await params).tipId);
    return { paid: checkout.checkout_status === "FINISHED" };
  });
}
