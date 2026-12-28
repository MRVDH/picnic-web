"use client";

import { useEffect, useState } from "react";

import Link from "next/link";

import { CartToast } from "@/components/cart/cart-toast";
import { Button } from "@/components/ui/button";
import { useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { callApi } from "@/lib/core/call-api";
import { DEBT_PAYMENT_STORAGE_KEY } from "@/lib/core/constants";
import { formatPrice } from "@/lib/core/format-price";
import type { DebtData, DebtsApiResponse } from "@/lib/core/wallet-types";

/**
 * "Openstaande bedragen": the deliveries that still have to be paid, each with a button to pay.
 * Shows nothing without debts or when they can't be loaded, so the wallet stays usable. Back from
 * the payment page, a message says how the payment went.
 */
export function DebtsSection() {
  const t = useTranslations();
  const { state } = useApiResource<DebtsApiResponse>("/api/wallet/debts", t.loadError);
  const [toast, setToast] = useState<{ message: string; variant: "info" | "error" } | null>(null);
  const [payingId, setPayingId] = useState<string | null>(null);

  useEffect(() => {
    const transactionId = sessionStorage.getItem(DEBT_PAYMENT_STORAGE_KEY);
    if (!transactionId) return;
    sessionStorage.removeItem(DEBT_PAYMENT_STORAGE_KEY);
    callApi<{ status: string }>(
      `/api/wallet/debts/status?transactionId=${encodeURIComponent(transactionId)}`
    )
      .then(({ status }) => {
        if (status === "PAID") setToast({ message: t.debtPaid, variant: "info" });
        if (status === "FAILED") setToast({ message: t.debtPaymentFailed, variant: "error" });
      })
      .catch(() => {
        // The list below still shows whether the debt is open.
      });
  }, [t.debtPaid, t.debtPaymentFailed]);

  async function pay(deliveryId: string) {
    setPayingId(deliveryId);
    try {
      const payment = await callApi<{ transactionId: string; redirectUrl: string }>(
        "/api/wallet/debts",
        "POST",
        { deliveryId }
      );
      sessionStorage.setItem(DEBT_PAYMENT_STORAGE_KEY, payment.transactionId);
      window.location.assign(payment.redirectUrl);
    } catch {
      setToast({ message: t.debtPaymentFailed, variant: "error" });
      setPayingId(null);
    }
  }

  const debts = state.status === "success" ? state.data.debts : [];

  return (
    <>
      <CartToast
        message={toast?.message ?? null}
        onDismiss={() => setToast(null)}
        variant={toast?.variant}
      />
      {debts.length > 0 && (
        <section className="mt-6">
          <h2 className="text-foreground mb-2 text-xl font-bold">{t.debtsTitle}</h2>
          <ul className="divide-card-border divide-y">
            {debts.map((debt) => (
              <DebtRow
                key={debt.deliveryId}
                debt={debt}
                loading={payingId === debt.deliveryId}
                disabled={payingId !== null}
                onPay={() => void pay(debt.deliveryId)}
              />
            ))}
          </ul>
        </section>
      )}
    </>
  );
}

function DebtRow({
  debt,
  loading,
  disabled,
  onPay,
}: {
  debt: DebtData;
  loading: boolean;
  disabled: boolean;
  onPay: () => void;
}) {
  const t = useTranslations();
  const failed = debt.isDirectDebit ? t.debtFailedDirectDebit : t.debtFailed;

  return (
    <li className="space-y-3 py-4">
      <Link
        href={`/deliveries/${encodeURIComponent(debt.deliveryId)}`}
        className="text-picnic-red flex justify-between gap-3 font-semibold"
      >
        <span>{t.debtDelivery.replace("{date}", debt.dateText)}</span>
        <span>{formatPrice(debt.amount)}</span>
      </Link>
      <p className="text-foreground text-sm">
        {debt.isPending ? t.debtPending : `${failed} ${t.debtPrompt}`}
      </p>
      <Button type="button" loading={loading} disabled={disabled} onClick={onPay}>
        {t.debtPay}
      </Button>
    </li>
  );
}
