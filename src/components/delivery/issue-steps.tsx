"use client";

// The steps of the page to report a problem with a delivery, in the order the app shows them.
import { type ReactNode, useState } from "react";

import Image from "next/image";

import { ChevronRightIcon } from "@/components/layout/nav-icons";
import { ErrorView } from "@/components/ui/error-view";
import { FilledButton } from "@/components/ui/filled-button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { RadioDot } from "@/components/ui/radio-dot";
import { TextArea } from "@/components/ui/text-area";
import { useCountryCode, useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import type { IssueClassification, IssueResolution } from "@/lib/core/delivery-types";
import { buildImageUrl } from "@/lib/core/image-url";

/** A product of the delivery that can have a problem. */
export type IssueProduct = { id: string; name: string; imageId: string; quantity: number };

export type IssueKind = "NOT_PRESENT" | "LOW_QUALITY" | "TOO_LATE" | "UNKNOWN";

function RowList({ children }: { children: ReactNode }) {
  return <ul className="divide-card-border border-card-border divide-y border-y">{children}</ul>;
}

function Row({ onClick, children }: { onClick: () => void; children: ReactNode }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        className="text-foreground flex w-full items-center gap-4 py-4 text-left transition-colors hover:bg-gray-50"
      >
        <span className="flex min-w-0 flex-1 items-center gap-4">{children}</span>
        <ChevronRightIcon className="h-4 w-4 shrink-0 text-gray-400" />
      </button>
    </li>
  );
}

function ProductImage({ product }: { product: IssueProduct }) {
  const countryCode = useCountryCode();
  if (!product.imageId) return null;
  return (
    <Image
      src={buildImageUrl(product.imageId, countryCode)}
      alt=""
      width={56}
      height={56}
      unoptimized
      className="h-14 w-14 shrink-0 object-contain"
    />
  );
}

/**
 * "Wat is er mis?": a product, the delivery time or something else. Next to reported products only
 * another product can be added: the other two are a report of their own.
 */
export function ChooseKind({
  onlyProducts,
  onChoose,
}: {
  onlyProducts: boolean;
  onChoose: (kind: IssueKind) => void;
}) {
  const t = useTranslations();
  const kinds: [IssueKind, string][] = [
    ["NOT_PRESENT", t.issueMissing],
    ["LOW_QUALITY", t.issueQuality],
    ...(onlyProducts
      ? []
      : ([
          ["TOO_LATE", t.issueLate],
          ["UNKNOWN", t.issueOther],
        ] satisfies [IssueKind, string][])),
  ];
  return (
    <RowList>
      {kinds.map(([kind, label]) => (
        <Row key={kind} onClick={() => onChoose(kind)}>
          {label}
        </Row>
      ))}
    </RowList>
  );
}

export function ChooseProduct({
  products,
  onChoose,
}: {
  products: IssueProduct[];
  onChoose: (product: IssueProduct) => void;
}) {
  return (
    <RowList>
      {products.map((product) => (
        <Row key={product.id} onClick={() => onChoose(product)}>
          <ProductImage product={product} />
          <span className="min-w-0 flex-1">{product.name}</span>
          <span className="text-text-muted">{product.quantity}×</span>
        </Row>
      ))}
    </RowList>
  );
}

/** "Om hoeveel producten gaat het?" */
export function ChooseQuantity({
  product,
  onConfirm,
}: {
  product: IssueProduct;
  onConfirm: (quantity: number) => void;
}) {
  const t = useTranslations();
  const [quantity, setQuantity] = useState(1);
  return (
    <div className="space-y-8">
      <div className="flex items-center gap-4">
        <ProductImage product={product} />
        <p className="text-foreground min-w-0 flex-1">{product.name}</p>
        <QuantityStepper
          quantity={quantity}
          maxCount={product.quantity}
          variant="cart"
          onIncrement={() => setQuantity((n) => Math.min(n + 1, product.quantity))}
          onDecrement={() => setQuantity((n) => Math.max(n - 1, 1))}
        />
      </div>
      <FilledButton onClick={() => onConfirm(quantity)}>{t.confirmButton}</FilledButton>
    </div>
  );
}

/** What is wrong with a product: Picnic's options for it, or the user's own words. */
export function ChooseClassifications({
  deliveryId,
  product,
  onConfirm,
}: {
  deliveryId: string;
  product: IssueProduct;
  onConfirm: (classificationIds: string[], comment: string) => void;
}) {
  const t = useTranslations();
  const { state, retry } = useApiResource<{ classifications: IssueClassification[] }>(
    `/api/deliveries/${encodeURIComponent(deliveryId)}/issue/classifications?articleId=${encodeURIComponent(product.id)}`,
    t.loadError
  );
  const [selected, setSelected] = useState<string[]>([]);
  const [comment, setComment] = useState("");
  const [showComment, setShowComment] = useState(false);

  if (state.status === "loading") return <LoadingSpinner />;
  if (state.status === "error") return <ErrorView message={state.message} onRetry={retry} />;

  const { classifications } = state.data;
  const hasComment = showComment || classifications.length === 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {classifications.map(({ id, label }) => {
          const isSelected = selected.includes(id);
          return (
            <button
              key={id}
              type="button"
              role="checkbox"
              aria-checked={isSelected}
              onClick={() =>
                setSelected(isSelected ? selected.filter((s) => s !== id) : [...selected, id])
              }
              className={`rounded-full border px-4 py-2 text-base transition-colors ${
                isSelected
                  ? "border-picnic-red bg-picnic-red text-white"
                  : "border-card-border text-foreground bg-white hover:border-gray-400"
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
      {hasComment ? (
        <TextArea
          placeholder={t.issueCustomPlaceholder}
          value={comment}
          onChange={(event) => setComment(event.target.value)}
        />
      ) : (
        <button
          type="button"
          onClick={() => setShowComment(true)}
          className="text-picnic-red font-medium hover:underline"
        >
          {t.issueCustomOption}
        </button>
      )}
      <FilledButton
        disabled={selected.length === 0 && !comment.trim()}
        onClick={() => onConfirm(selected, comment)}
      >
        {t.issueNext}
      </FilledButton>
    </div>
  );
}

/** A message about the whole delivery; for a late delivery it may be empty. */
export function WriteMessage({
  required,
  loading,
  onSend,
}: {
  required: boolean;
  loading: boolean;
  onSend: (text: string) => void;
}) {
  const t = useTranslations();
  const [text, setText] = useState("");
  return (
    <div className="space-y-6">
      <TextArea
        rows={5}
        placeholder={t.issueCommentPlaceholder}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <FilledButton
        disabled={required && !text.trim()}
        loading={loading}
        onClick={() => onSend(text)}
      >
        {t.issueSend}
      </FilledButton>
    </div>
  );
}

/** How Picnic can make it right, e.g. "Geld terug". */
export function ChooseResolution({
  resolutions,
  loading,
  onConfirm,
}: {
  resolutions: IssueResolution[];
  loading: boolean;
  onConfirm: (resolution: IssueResolution) => void;
}) {
  const t = useTranslations();
  const [selected, setSelected] = useState<IssueResolution | null>(null);
  const labels: Record<IssueResolution, string> = {
    FREE_IN_BASKET: t.issueResolutionFree,
    REFUND: t.issueResolutionRefund,
    REPORT: t.issueResolutionReport,
    FORCED_REPORT: t.issueResolutionReport,
  };
  return (
    <div className="space-y-8">
      <div role="radiogroup" className="space-y-3">
        {resolutions.map((resolution) => (
          <button
            key={resolution}
            type="button"
            role="radio"
            aria-checked={selected === resolution}
            onClick={() => setSelected(resolution)}
            className={`text-foreground flex w-full items-center gap-4 rounded-xl border bg-[#fcfaf9] p-4 text-left font-medium transition-colors ${selected === resolution ? "border-[#4B8505]" : "border-[#f8f5f2] hover:border-gray-300"}`}
          >
            <RadioDot selected={selected === resolution} />
            {labels[resolution] ?? resolution}
          </button>
        ))}
      </div>
      <FilledButton
        disabled={!selected}
        loading={loading}
        onClick={() => selected && onConfirm(selected)}
      >
        {t.confirmButton}
      </FilledButton>
    </div>
  );
}
