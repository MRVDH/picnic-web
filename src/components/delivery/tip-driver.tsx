"use client";

import { useState } from "react";

import Image from "next/image";

import { FilledButton } from "@/components/ui/filled-button";
import { TextArea } from "@/components/ui/text-area";
import { TextField } from "@/components/ui/text-field";
import { useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { callApi } from "@/lib/core/call-api";
import type { TipConfigData } from "@/lib/core/delivery-types";
import { formatPrice } from "@/lib/core/format-price";

/**
 * Tipping the driver ("Blij met …?"): the amounts Picnic suggests or one of the user's own, and a
 * message. Sending it opens the payment page. Shows nothing when Picnic doesn't allow a tip.
 */
export function TipDriver({ deliveryId }: { deliveryId: string }) {
  const t = useTranslations();
  const { state } = useApiResource<TipConfigData>(
    `/api/deliveries/${encodeURIComponent(deliveryId)}/tip`,
    t.loadError
  );
  if (state.status !== "success" || !state.data.allowed || !state.data.runnerName) return null;
  return <TipForm deliveryId={deliveryId} config={state.data} runnerName={state.data.runnerName} />;
}

function TipForm({
  deliveryId,
  config,
  runnerName,
}: {
  deliveryId: string;
  config: TipConfigData;
  runnerName: string;
}) {
  const t = useTranslations();
  const [selected, setSelected] = useState<number | "custom" | null>(null);
  const [customAmount, setCustomAmount] = useState("");
  const [comment, setComment] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);

  const amount = selected === "custom" ? parseEuros(customAmount) : selected;

  async function handleSend() {
    if (amount === null) return;
    const { min, max } = config.limits;
    if (amount < min) return setError(t.tipMinimum.replace("{amount}", formatPrice(min)));
    if (amount > max) return setError(t.tipMaximum.replace("{amount}", formatPrice(max)));

    setSending(true);
    setError(null);
    try {
      const { redirectUrl } = await callApi<{ redirectUrl: string }>(
        `/api/deliveries/${encodeURIComponent(deliveryId)}/tip`,
        "POST",
        { amount, comment }
      );
      window.location.assign(redirectUrl);
    } catch {
      setError(t.sendError);
      setSending(false);
    }
  }

  const amountClass = (isSelected: boolean) =>
    `min-w-16 rounded-full border px-4 py-2 text-base font-semibold transition-colors ${
      isSelected
        ? "border-picnic-red bg-picnic-red text-white"
        : "border-card-border text-foreground bg-white hover:border-gray-400"
    }`;

  return (
    <section className="border-card-border bg-card-bg space-y-4 rounded-xl border p-4 text-center">
      <h2 className="text-foreground text-lg font-semibold">
        {t.tipTitle.replace("{name}", runnerName)}
      </h2>
      {config.runnerImageUrl && (
        <Image
          src={config.runnerImageUrl}
          alt=""
          width={96}
          height={96}
          unoptimized
          className="mx-auto h-24 w-24 rounded-full object-cover"
        />
      )}
      <div className="flex flex-wrap justify-center gap-2">
        {config.amounts.map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={selected === value}
            onClick={() => {
              setSelected(value);
              setError(null);
            }}
            className={amountClass(selected === value)}
          >
            {formatPrice(value)}
          </button>
        ))}
        <button
          type="button"
          aria-pressed={selected === "custom"}
          aria-label={t.tipCustomTitle}
          onClick={() => {
            setSelected("custom");
            setError(null);
          }}
          className={amountClass(selected === "custom")}
        >
          …
        </button>
      </div>
      <p className="text-text-muted text-sm">{t.tipFooter.replace("{name}", runnerName)}</p>
      {selected === "custom" && (
        <TextField
          label={t.tipCustomTitle}
          value={customAmount}
          onChange={(event) => {
            setCustomAmount(event.target.value);
            setError(null);
          }}
          inputMode="decimal"
          placeholder="2,50"
          className="mx-auto max-w-48 text-left"
          autoFocus
        />
      )}
      <TextArea
        placeholder={t.tipComment}
        value={comment}
        onChange={(event) => setComment(event.target.value)}
      />
      {error && (
        <p role="alert" className="text-picnic-red text-sm">
          {error}
        </p>
      )}
      <FilledButton disabled={amount === null} loading={sending} onClick={() => void handleSend()}>
        {t.tipSend}
      </FilledButton>
    </section>
  );
}

/** Reads "2,50" or "2.5" as 250 cents; null for anything else. */
function parseEuros(text: string): number | null {
  const match = /^(\d+)(?:[.,](\d{1,2}))?$/.exec(text.trim());
  return match ? Number(match[1]) * 100 + Number((match[2] ?? "").padEnd(2, "0")) : null;
}
