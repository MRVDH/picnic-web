// Turns a problem as the web's report page describes it into picnic-api's DeliveryIssue.
import type PicnicClient from "picnic-api";

import type { IssueInput, IssueResolution, ReportedArticle } from "@/lib/core/delivery-types";
import { BadRequestError } from "@/lib/core/picnic-route";

type DeliveryIssue = PicnicClient.Types.delivery.DeliveryIssue;

const RESOLUTIONS: readonly unknown[] = ["FREE_IN_BASKET", "REFUND", "REPORT", "FORCED_REPORT"];

export function parseIssue(raw: unknown, resolution?: IssueResolution): DeliveryIssue {
  const input = raw as Partial<IssueInput> | null;
  if (!Array.isArray(input?.articles) || !input.articles.every(isReportedArticle)) {
    throw new BadRequestError("Invalid issue");
  }
  return {
    articles: input.articles.map(toArticleIssue),
    ...(typeof input.text === "string" && input.text.trim() && { text: input.text.trim() }),
    ...(resolution && { desired_resolution: resolution }),
    ...(input.articles.length === 0 && { reason: input.reason ?? "UNKNOWN" }),
  };
}

export function parseResolution(value: unknown): IssueResolution {
  if (!RESOLUTIONS.includes(value)) throw new BadRequestError("Invalid resolution");
  return value as IssueResolution;
}

function isReportedArticle(article: Partial<ReportedArticle> | null): boolean {
  return (
    typeof article?.articleId === "string" &&
    Number.isInteger(article.quantity) &&
    (article.type === "NOT_PRESENT" || article.type === "LOW_QUALITY") &&
    Array.isArray(article.classificationIds)
  );
}

function toArticleIssue(article: ReportedArticle): DeliveryIssue["articles"][number] {
  return {
    article_id: article.articleId,
    quantity: article.quantity,
    issue_type: article.type,
    reason: article.type,
    article_feedback_classification_ids: article.classificationIds,
    feedback_comment: article.comment?.trim() || null,
  };
}
