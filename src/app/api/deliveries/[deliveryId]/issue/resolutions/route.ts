import type { NextRequest } from "next/server";

import { handlePicnicRoute, readJsonBody } from "@/lib/core/picnic-route";
import { parseIssue } from "@/lib/delivery/map-issue";

const OPTIONS = {
  route: "/api/deliveries/[deliveryId]/issue/resolutions",
  error: "Failed to load the solutions.",
};

/** POST: what Picnic offers for a problem, e.g. a refund. This reports nothing yet. */
export function POST(
  request: NextRequest,
  { params }: { params: Promise<{ deliveryId: string }> }
) {
  return handlePicnicRoute(request, OPTIONS, async (client) => {
    const issue = parseIssue(await readJsonBody(request));
    const { deliveryId } = await params;
    return { resolutions: await client.delivery.getIssueResolutionOptions(deliveryId, issue) };
  });
}
