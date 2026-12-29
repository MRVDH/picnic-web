"use client";

import { useMemo, useState } from "react";

import Link from "next/link";
import { useParams } from "next/navigation";

import { CartToast } from "@/components/cart/cart-toast";
import { type IssueDraft, IssueOverview } from "@/components/delivery/issue-overview";
import {
  ChooseClassifications,
  ChooseKind,
  ChooseProduct,
  ChooseQuantity,
  ChooseResolution,
  type IssueKind,
  type IssueProduct,
  WriteMessage,
} from "@/components/delivery/issue-steps";
import { ErrorView } from "@/components/ui/error-view";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { SubPage } from "@/components/ui/sub-page";
import { useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { callApi } from "@/lib/core/call-api";
import type { DeliveryDetailData, IssueInput, IssueResolution } from "@/lib/core/delivery-types";

type ArticleKind = Extract<IssueKind, "NOT_PRESENT" | "LOW_QUALITY">;

type Step =
  | { name: "kind" }
  | { name: "product"; kind: ArticleKind }
  | { name: "quantity"; kind: ArticleKind; product: IssueProduct }
  | { name: "classification"; product: IssueProduct; quantity: number }
  | { name: "message"; reason: "TOO_LATE" | "UNKNOWN" }
  | { name: "overview" }
  | { name: "resolution"; resolutions: IssueResolution[] }
  | { name: "done"; resolution: IssueResolution; photosFailed: boolean };

/**
 * Reporting a problem with a delivery, in the app's steps: what is wrong, which product and how
 * many, an overview with comments and photos, and the solution Picnic offers.
 */
export default function DeliveryIssuePage() {
  const t = useTranslations();
  const { deliveryId } = useParams<{ deliveryId: string }>();
  const deliveryHref = `/deliveries/${deliveryId}`;
  const issueUrl = `/api/deliveries/${deliveryId}/issue`;
  const { state, retry } = useApiResource<DeliveryDetailData>(
    `/api/deliveries/${deliveryId}`,
    t.deliveriesDetailLoadError
  );

  // The steps so far, so "back" returns to the previous one.
  const [steps, setSteps] = useState<Step[]>([{ name: "kind" }]);
  const [drafts, setDrafts] = useState<IssueDraft[]>([]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const step = steps[steps.length - 1];
  const goTo = (next: Step) => setSteps((previous) => [...previous, next]);

  const products = useMemo(
    () => (state.status === "success" ? toIssueProducts(state.data) : []),
    [state]
  );

  function addDraft(
    type: ArticleKind,
    product: IssueProduct,
    quantity: number,
    classificationIds: string[] = [],
    comment = ""
  ) {
    const draft: IssueDraft = {
      articleId: product.id,
      name: product.name,
      quantity,
      total: product.quantity,
      type,
      classificationIds,
      comment,
      photos: [],
    };
    setDrafts((previous) => [...previous.filter((d) => d.articleId !== product.id), draft]);
    setSteps([{ name: "overview" }]);
  }

  function chooseQuantity(kind: ArticleKind, product: IssueProduct, quantity: number) {
    if (kind === "NOT_PRESENT") addDraft(kind, product, quantity);
    else goTo({ name: "classification", product, quantity });
  }

  async function send(issue: IssueInput, resolution: IssueResolution) {
    setSending(true);
    try {
      const form = new FormData();
      form.set("issue", JSON.stringify(issue));
      form.set("resolution", resolution);
      if (issue.articles.length > 0) {
        for (const { articleId, photos } of drafts) {
          for (const photo of photos) form.append(`photos:${articleId}`, photo);
        }
      }
      const { photosFailed } = await callApi<{ photosFailed: boolean }>(issueUrl, "POST", form);
      setSteps([{ name: "done", resolution, photosFailed }]);
    } catch {
      setError(t.sendError);
    } finally {
      setSending(false);
    }
  }

  // The photos go along as files.
  const articleIssue: IssueInput = {
    articles: drafts.map((draft) => ({ ...draft, photos: undefined })),
  };

  /** Asks what Picnic offers; without an offer the app sends the report right away. */
  async function loadResolutions() {
    setSending(true);
    try {
      const { resolutions } = await callApi<{ resolutions: IssueResolution[] }>(
        `${issueUrl}/resolutions`,
        "POST",
        articleIssue
      );
      if (resolutions.length > 0) goTo({ name: "resolution", resolutions });
      else await send(articleIssue, "FORCED_REPORT");
    } catch {
      setError(t.sendError);
    } finally {
      setSending(false);
    }
  }

  const { title, subtitle } = stepTexts(step, drafts.length > 0, t);

  return (
    <SubPage
      title={title}
      subtitle={subtitle}
      backHref={deliveryHref}
      onBack={steps.length > 1 ? () => setSteps(steps.slice(0, -1)) : null}
    >
      <CartToast message={error} onDismiss={() => setError(null)} variant="error" />
      {state.status === "loading" && <LoadingSpinner />}
      {state.status === "error" && <ErrorView message={state.message} onRetry={retry} />}

      {state.status === "success" && step.name === "kind" && (
        <ChooseKind
          onlyProducts={drafts.length > 0}
          onChoose={(kind) =>
            kind === "NOT_PRESENT" || kind === "LOW_QUALITY"
              ? goTo({ name: "product", kind })
              : goTo({ name: "message", reason: kind })
          }
        />
      )}
      {step.name === "product" && (
        <ChooseProduct
          products={products}
          onChoose={(product) =>
            product.quantity > 1
              ? goTo({ name: "quantity", kind: step.kind, product })
              : chooseQuantity(step.kind, product, 1)
          }
        />
      )}
      {step.name === "quantity" && (
        <ChooseQuantity
          product={step.product}
          onConfirm={(quantity) => chooseQuantity(step.kind, step.product, quantity)}
        />
      )}
      {step.name === "classification" && (
        <ChooseClassifications
          deliveryId={state.status === "success" ? state.data.id : ""}
          product={step.product}
          onConfirm={(ids, comment) =>
            addDraft("LOW_QUALITY", step.product, step.quantity, ids, comment)
          }
        />
      )}
      {step.name === "message" && (
        <WriteMessage
          required={step.reason === "UNKNOWN"}
          loading={sending}
          onSend={(text) => void send({ articles: [], text, reason: step.reason }, "FORCED_REPORT")}
        />
      )}
      {step.name === "overview" && (
        <IssueOverview
          drafts={drafts}
          loading={sending}
          onChange={(changed) => {
            setDrafts(changed);
            if (changed.length === 0) setSteps([{ name: "kind" }]);
          }}
          onAddAnother={() => goTo({ name: "kind" })}
          onSend={() => void loadResolutions()}
        />
      )}
      {step.name === "resolution" && (
        <ChooseResolution
          resolutions={step.resolutions}
          loading={sending}
          onConfirm={(resolution) => void send(articleIssue, resolution)}
        />
      )}
      {step.name === "done" && (
        <div className="space-y-6">
          {step.photosFailed && (
            <p role="alert" className="text-picnic-red text-sm">
              {t.issuePhotoError}
            </p>
          )}
          <Link href={deliveryHref} className="text-picnic-red font-medium hover:underline">
            {t.deliveriesDetailTitle}
          </Link>
        </div>
      )}
    </SubPage>
  );
}

function stepTexts(
  step: Step,
  hasDrafts: boolean,
  t: ReturnType<typeof useTranslations>
): { title: string; subtitle?: string } {
  switch (step.name) {
    case "kind":
      return hasDrafts
        ? { title: t.issueAnotherTitle }
        : { title: t.issueTitle, subtitle: t.issueSubtitle };
    case "product":
      return {
        title: step.kind === "NOT_PRESENT" ? t.issueMissing : t.issueQuality,
        subtitle: t.issueWhichProduct,
      };
    case "quantity":
      return { title: t.issueQuantityTitle };
    case "classification":
      return { title: t.issueClassificationTitle, subtitle: step.product.name };
    case "message":
      return step.reason === "TOO_LATE"
        ? { title: t.issueLateTitle, subtitle: t.issueLateSubtitle }
        : { title: t.issueOtherTitle, subtitle: t.issueOtherSubtitle };
    case "overview":
      return { title: t.issueOverviewTitle, subtitle: t.issueOverviewSubtitle };
    case "resolution":
      return { title: t.issueResolutionTitle, subtitle: t.issueResolutionSubtitle };
    case "done":
      return step.resolution === "REFUND"
        ? { title: t.issueRefundTitle, subtitle: t.issueRefundSubtitle }
        : { title: t.issueThanks };
  }
}

/** The products of all orders in the delivery, once each with their total quantity. */
function toIssueProducts(delivery: DeliveryDetailData): IssueProduct[] {
  const products = new Map<string, IssueProduct>();
  for (const { productId, name, imageId, quantity } of delivery.orders.flatMap((o) => o.items)) {
    const known = products.get(productId);
    if (known) known.quantity += quantity;
    else products.set(productId, { id: productId, name, imageId, quantity });
  }
  return [...products.values()];
}
