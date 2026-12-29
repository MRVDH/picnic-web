import type { NextRequest } from "next/server";

import { BadRequestError, handlePicnicRoute } from "@/lib/core/picnic-route";
import { parseIssue, parseResolution } from "@/lib/delivery/map-issue";

const OPTIONS = {
  route: "/api/deliveries/[deliveryId]/issue",
  error: "Failed to report the problem.",
};

/**
 * POST (multipart): reports a problem with a delivery. `issue` is an IssueInput as JSON,
 * `resolution` what the user wants and `photos:<articleId>` the photos of a product. The report
 * stands when a photo fails to upload; `photosFailed` says so.
 */
export function POST(
  request: NextRequest,
  { params }: { params: Promise<{ deliveryId: string }> }
) {
  return handlePicnicRoute(request, OPTIONS, async (client) => {
    const { deliveryId } = await params;
    const form = await request.formData().catch(() => {
      throw new BadRequestError("Invalid request body");
    });
    const issue = parseIssue(parseJson(form.get("issue")), parseResolution(form.get("resolution")));
    const { report_id: reportId } = await client.delivery.reportDeliveryIssue(deliveryId, issue);

    const uploads = issue.articles.flatMap(({ article_id: articleId }) => {
      const photos = form.getAll(`photos:${articleId}`).filter((photo) => photo instanceof File);
      return photos.length === 0
        ? []
        : [
            client.delivery.uploadDeliveryIssueImages(
              deliveryId,
              reportId,
              articleId,
              photos.map((photo) => ({ data: photo, filename: photo.name }))
            ),
          ];
    });
    const results = await Promise.allSettled(uploads);
    return { photosFailed: results.some((result) => result.status === "rejected") };
  });
}

function parseJson(value: FormDataEntryValue | null): unknown {
  try {
    return JSON.parse(String(value));
  } catch {
    throw new BadRequestError("Invalid issue");
  }
}
