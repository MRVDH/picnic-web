"use client";

import { useState } from "react";

import Image from "next/image";

import { CartToast } from "@/components/cart/cart-toast";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { ErrorView } from "@/components/ui/error-view";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { RadioDot } from "@/components/ui/radio-dot";
import { SubPage } from "@/components/ui/sub-page";
import { AddPaymentMethod } from "@/components/wallet/add-payment-method";
import { useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { callApi } from "@/lib/core/call-api";
import type { PaymentProfileApiResponse } from "@/lib/core/checkout-types";

type StoredOption = PaymentProfileApiResponse["storedOptions"][number];

/**
 * The payment methods page ("Betaling" in the app): choose the preferred method, remove one or
 * add one. Cards can't be added here, because the app stores them in a separate card vault.
 */
export default function WalletPaymentMethodsPage() {
  const t = useTranslations();
  const { state, retry } = useApiResource<PaymentProfileApiResponse>(
    "/api/cart/checkout/payment-profile",
    t.walletLoadError
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [toDelete, setToDelete] = useState<StoredOption | null>(null);

  async function change(request: () => Promise<unknown>) {
    setSaving(true);
    try {
      await request();
      retry();
    } catch {
      setError(t.saveError);
    } finally {
      setSaving(false);
    }
  }

  const optionUrl = (id: string) => `/api/wallet/payment-options/${encodeURIComponent(id)}`;
  const profile = state.status === "success" ? state.data : null;

  return (
    <SubPage title={t.walletPaymentTitle} backHref="/wallet">
      <CartToast message={error} onDismiss={() => setError(null)} variant="error" />
      {state.status === "loading" && <LoadingSpinner />}
      {state.status === "error" && <ErrorView message={state.message} onRetry={retry} />}

      {profile && (
        <>
          <section>
            <h2 className="text-foreground mb-2 text-xl font-bold">{t.walletYourPaymentMethod}</h2>
            {profile.storedOptions.length === 0 ? (
              <p className="text-text-muted text-sm">{t.walletNoPaymentMethod}</p>
            ) : (
              <ul className="divide-card-border divide-y">
                {profile.storedOptions.map((option) => {
                  const preferred = option.id === profile.preferredPaymentOptionId;
                  return (
                    <li key={option.id} className="flex items-center gap-4">
                      <button
                        type="button"
                        aria-pressed={preferred}
                        disabled={saving}
                        onClick={() => {
                          if (!preferred) void change(() => callApi(optionUrl(option.id), "PUT"));
                        }}
                        className="flex min-w-0 flex-1 items-center gap-4 py-4 text-left disabled:opacity-50"
                      >
                        <RadioDot selected={preferred} />
                        {option.iconUrl && (
                          <Image
                            src={option.iconUrl}
                            alt=""
                            width={44}
                            height={32}
                            unoptimized
                            className="h-8 w-11 shrink-0 object-contain"
                          />
                        )}
                        <span className="min-w-0">
                          <span className="text-foreground block">{option.displayName}</span>
                          {option.account && (
                            <span className="text-text-muted block text-sm">{option.account}</span>
                          )}
                        </span>
                      </button>
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => setToDelete(option)}
                        className="text-picnic-red text-sm font-medium hover:underline disabled:opacity-50"
                      >
                        {t.deleteButton}
                      </button>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          {profile.addableMethods.length > 0 && (
            <AddPaymentMethod
              // A new form after a method was added.
              key={profile.storedOptions.length}
              methods={profile.addableMethods}
              disabled={saving}
              onAdd={({ paymentMethod, brand }, iban) =>
                void change(() =>
                  callApi("/api/wallet/payment-options", "POST", { paymentMethod, brand, iban })
                )
              }
            />
          )}
        </>
      )}

      {toDelete && (
        <ConfirmModal
          title={t.paymentDeleteTitle}
          message={t.paymentDeleteBody}
          confirmLabel={t.deleteButton}
          cancelLabel={t.cancelButton}
          onConfirm={() => {
            void change(() => callApi(optionUrl(toDelete.id), "DELETE"));
            setToDelete(null);
          }}
          onCancel={() => setToDelete(null)}
        />
      )}
    </SubPage>
  );
}
