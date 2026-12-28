"use client";

import { useState } from "react";

import Image from "next/image";

import { CartToast } from "@/components/cart/cart-toast";
import { ConfirmModal } from "@/components/ui/confirm-modal";
import { ErrorView } from "@/components/ui/error-view";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { SubPage } from "@/components/ui/sub-page";
import { useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { callApi } from "@/lib/core/call-api";
import type { AvatarData } from "@/lib/core/user-types";

/**
 * "Profielfoto": the current picture and Picnic's characters to choose from. Uploading a photo of
 * one's own is left out for now.
 */
export default function AvatarPage() {
  const t = useTranslations();
  const { state, retry } = useApiResource<AvatarData>("/api/user/avatar", t.loadError);
  const [saving, setSaving] = useState(false);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [error, setError] = useState<string | null>(null);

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

  return (
    <SubPage title={t.avatarTitle} backHref="/profile">
      <CartToast message={error} onDismiss={() => setError(null)} variant="error" />
      {state.status === "loading" && <LoadingSpinner />}
      {state.status === "error" && <ErrorView message={state.message} onRetry={retry} />}

      {state.status === "success" && (
        <>
          <div className="border-card-border mb-6 flex flex-col items-center gap-3 border-b pb-6">
            <Image
              src={state.data.currentUrl}
              alt={t.avatarTitle}
              width={128}
              height={128}
              unoptimized
              className="h-32 w-32 rounded-full object-cover"
            />
            {!state.data.isDefault && (
              <button
                type="button"
                disabled={saving}
                onClick={() => setConfirmRemove(true)}
                className="text-picnic-red text-sm font-medium hover:underline disabled:opacity-50"
              >
                {t.avatarRemove}
              </button>
            )}
          </div>
          <ul className="grid grid-cols-3 gap-4 sm:grid-cols-4">
            {state.data.options.map((option) => {
              const selected = option.url === state.data.currentUrl;
              return (
                <li key={option.id}>
                  <button
                    type="button"
                    aria-pressed={selected}
                    disabled={saving}
                    onClick={() =>
                      void change(() => callApi("/api/user/avatar", "PUT", { imageId: option.id }))
                    }
                    className={`block w-full overflow-hidden rounded-full border-4 transition-colors disabled:opacity-50 ${selected ? "border-[#4B8505]" : "border-transparent hover:border-gray-200"}`}
                  >
                    <Image
                      src={option.url}
                      alt={option.name}
                      width={128}
                      height={128}
                      unoptimized
                      className="aspect-square w-full object-cover"
                    />
                  </button>
                </li>
              );
            })}
          </ul>
        </>
      )}

      {confirmRemove && (
        <ConfirmModal
          title={t.avatarRemoveTitle}
          message={t.avatarRemoveBody}
          confirmLabel={t.changeButton}
          cancelLabel={t.backButton}
          onConfirm={() => {
            setConfirmRemove(false);
            void change(() => callApi("/api/user/avatar", "DELETE"));
          }}
          onCancel={() => setConfirmRemove(false)}
        />
      )}
    </SubPage>
  );
}
