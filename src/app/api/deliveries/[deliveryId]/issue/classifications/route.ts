import type { NextRequest } from "next/server";

import { BadRequestError, handlePicnicRoute } from "@/lib/core/picnic-route";

const OPTIONS = {
  route: "/api/deliveries/[deliveryId]/issue/classifications",
  error: "Failed to load what can be wrong.",
};

/** GET ?articleId=: what can be wrong with a product, e.g. "Beschadigd". */
export function GET(request: NextRequest) {
  return handlePicnicRoute(request, OPTIONS, async (client) => {
    const articleId = request.nextUrl.searchParams.get("articleId");
    if (!articleId) throw new BadRequestError("articleId is required");
    const result = await client.delivery.getArticleFeedbackClassifications(articleId);
    return { classifications: result.article_feedback_classifications };
  });
}
