import { describe, expect, it } from "vitest";

import { parseIssue, parseResolution } from "@/lib/delivery/map-issue";

describe("parseIssue", () => {
  it("reports a product with what is wrong and the wanted solution", () => {
    const article = {
      articleId: "s1",
      name: "Melk",
      quantity: 2,
      total: 3,
      type: "LOW_QUALITY",
      classificationIds: ["DAMAGED"],
      comment: " Lekt ",
    };

    expect(parseIssue({ articles: [article] }, "REFUND")).toEqual({
      articles: [
        {
          article_id: "s1",
          quantity: 2,
          issue_type: "LOW_QUALITY",
          reason: "LOW_QUALITY",
          article_feedback_classification_ids: ["DAMAGED"],
          feedback_comment: "Lekt",
        },
      ],
      desired_resolution: "REFUND",
    });
  });

  it("gives a problem without products a reason", () => {
    expect(parseIssue({ articles: [], reason: "TOO_LATE" }, "FORCED_REPORT")).toEqual({
      articles: [],
      desired_resolution: "FORCED_REPORT",
      reason: "TOO_LATE",
    });
  });

  it.each([null, {}, { articles: [{ articleId: "s1" }] }])("rejects %j", (input) => {
    expect(() => parseIssue(input)).toThrow("Invalid issue");
  });

  it("rejects an unknown solution", () => {
    expect(() => parseResolution("MILLION_EUROS")).toThrow("Invalid resolution");
  });
});
