"use client";

import { useState } from "react";

import { useRouter } from "next/navigation";

import { CartToast } from "@/components/cart/cart-toast";
import { AddressDetailsForm } from "@/components/profile/address-details-form";
import { ErrorView } from "@/components/ui/error-view";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { SubPage } from "@/components/ui/sub-page";
import { useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { callApi } from "@/lib/core/call-api";
import type { AddressDetails, AddressDetailsData } from "@/lib/core/user-types";

/** "Adresgegevens": what helps the driver find the front door. */
export default function AddressDetailsPage() {
  const t = useTranslations();
  const router = useRouter();
  const { state, retry } = useApiResource<AddressDetailsData>(
    "/api/user/address-details",
    t.loadError
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(details: AddressDetails) {
    setSaving(true);
    try {
      await callApi("/api/user/address-details", "PUT", details);
      router.replace("/profile");
    } catch {
      setError(t.saveError);
      setSaving(false);
    }
  }

  return (
    <SubPage title={t.addressDetailsTitle} subtitle={t.addressDetailsSubtitle} backHref="/profile">
      <CartToast message={error} onDismiss={() => setError(null)} variant="error" />
      {state.status === "loading" && <LoadingSpinner />}
      {state.status === "error" && <ErrorView message={state.message} onRetry={retry} />}
      {state.status === "success" && (
        <AddressDetailsForm
          {...state.data}
          saving={saving}
          onSave={(details) => void save(details)}
        />
      )}
    </SubPage>
  );
}
