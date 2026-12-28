"use client";

import { type FormEvent, useState } from "react";

import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { useTranslations } from "@/contexts/country-context";
import { callApi } from "@/lib/core/call-api";
import type { CheckoutStartData } from "@/lib/core/checkout-types";
import { formatPrice } from "@/lib/core/format-price";

type CouponFormProps = {
  checkout: CheckoutStartData;
  /** Called with the order after Picnic accepted the code: its total has changed. */
  onApplied: (checkout: CheckoutStartData) => void;
};

/** The coupon code of a started checkout: a question that opens the form, or the discount. */
export function CouponForm({ checkout, onApplied }: CouponFormProps) {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  if (checkout.coupon?.valid) {
    return (
      <div className="flex justify-between text-sm">
        <span className="text-foreground">
          {t.couponDiscount} ({checkout.coupon.code})
        </span>
        {checkout.coupon.savings > 0 && (
          <span className="font-medium text-[#4B8505]">
            -{formatPrice(checkout.coupon.savings)}
          </span>
        )}
      </div>
    );
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="text-picnic-red text-sm font-medium hover:underline"
      >
        {t.couponQuestion}
      </button>
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!code.trim()) {
      setError(t.couponEmpty);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const updated = await callApi<CheckoutStartData>("/api/cart/checkout/coupon", "POST", {
        orderId: checkout.orderId,
        code,
      });
      if (updated.coupon?.valid) onApplied(updated);
      else setError(t.couponInvalid);
    } catch {
      setError(t.saveError);
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-3">
      <div>
        <p className="text-foreground font-semibold">{t.couponTitle}</p>
        <p className="text-text-muted text-sm">{t.couponSubtitle}</p>
      </div>
      <TextField
        label={t.couponPlaceholder}
        value={code}
        onChange={(event) => {
          setCode(event.target.value);
          setError(null);
        }}
        error={error}
        autoCapitalize="characters"
        autoComplete="off"
        autoFocus
      />
      <Button type="submit" loading={loading}>
        {t.confirmButton}
      </Button>
    </form>
  );
}
