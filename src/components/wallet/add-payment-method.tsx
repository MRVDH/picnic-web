"use client";

import { type FormEvent, useState } from "react";

import Image from "next/image";

import { ChevronRightIcon } from "@/components/layout/nav-icons";
import { FilledButton } from "@/components/ui/filled-button";
import { TextField } from "@/components/ui/text-field";
import { useTranslations } from "@/contexts/country-context";
import type { PaymentMethodData } from "@/lib/core/checkout-types";
import { isValidIban } from "@/lib/wallet/is-valid-iban";

type AddPaymentMethodProps = {
  methods: PaymentMethodData[];
  disabled: boolean;
  /** Stores a method; direct debit comes with an IBAN. */
  onAdd: (method: PaymentMethodData, iban?: string) => void;
};

/** "Betaalmethode toevoegen": a row per method; direct debit first asks for the IBAN. */
export function AddPaymentMethod({ methods, disabled, onAdd }: AddPaymentMethodProps) {
  const t = useTranslations();
  const [showDirectDebit, setShowDirectDebit] = useState(false);

  return (
    <section className="mt-8">
      <h2 className="text-foreground mb-2 text-xl font-bold">{t.paymentAddTitle}</h2>
      <ul className="divide-card-border divide-y">
        {methods.map((method) => {
          const isDirectDebit = method.paymentMethod === "DIRECT_DEBIT";
          return (
            <li key={method.paymentMethod}>
              <button
                type="button"
                disabled={disabled}
                aria-expanded={isDirectDebit ? showDirectDebit : undefined}
                onClick={() =>
                  isDirectDebit ? setShowDirectDebit((shown) => !shown) : onAdd(method)
                }
                className="flex w-full items-center gap-4 py-4 text-left transition-colors hover:bg-gray-50 disabled:opacity-50"
              >
                <Image
                  src={method.iconUrl}
                  alt=""
                  width={44}
                  height={32}
                  unoptimized
                  className="h-8 w-11 shrink-0 object-contain"
                />
                <span className="text-foreground flex-1">{method.displayName}</span>
                <ChevronRightIcon className="h-4 w-4 text-gray-400" />
              </button>
              {isDirectDebit && showDirectDebit && (
                <DirectDebitForm disabled={disabled} onSubmit={(iban) => onAdd(method, iban)} />
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function DirectDebitForm({
  disabled,
  onSubmit,
}: {
  disabled: boolean;
  onSubmit: (iban: string) => void;
}) {
  const t = useTranslations();
  const [iban, setIban] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!iban.trim()) setError(t.paymentIbanEmpty);
    else if (!isValidIban(iban)) setError(t.paymentIbanInvalid);
    else onSubmit(iban);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 pb-6">
      <TextField
        label={t.paymentIbanLabel}
        value={iban}
        onChange={(event) => {
          setIban(event.target.value);
          setError(null);
        }}
        error={error}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
      />
      <label className="text-foreground flex items-start gap-3 text-sm">
        <input
          type="checkbox"
          checked={agreed}
          onChange={(event) => setAgreed(event.target.checked)}
          className="mt-0.5 h-4 w-4 accent-[#4B8505]"
        />
        {t.paymentDirectDebitAgree}
      </label>
      <p className="text-text-muted text-sm">{t.paymentSecure}</p>
      <FilledButton type="submit" disabled={disabled || !agreed}>
        {t.confirmButton}
      </FilledButton>
    </form>
  );
}
