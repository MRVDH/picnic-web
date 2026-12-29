"use client";

import { type FormEvent, useState } from "react";

import Image from "next/image";
import { useRouter } from "next/navigation";

import { ChevronRightIcon } from "@/components/layout/nav-icons";
import { ErrorView } from "@/components/ui/error-view";
import { FilledButton } from "@/components/ui/filled-button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { SubPage } from "@/components/ui/sub-page";
import { TextField } from "@/components/ui/text-field";
import { useCountryCode, useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { callApi } from "@/lib/core/call-api";
import type {
  ParcelCarrier,
  ParcelCarriersData,
  ParcelRegistrationResult,
} from "@/lib/core/delivery-types";
import { buildImageUrl } from "@/lib/core/image-url";

/**
 * Registering a parcel: choose the carrier, then type the barcode of its label. The app can also
 * scan the barcode; this is its "Handmatig invoeren".
 */
export default function RegisterParcelPage() {
  const t = useTranslations();
  const { state, retry } = useApiResource<ParcelCarriersData>("/api/parcels/carriers", t.loadError);
  const [carrier, setCarrier] = useState<ParcelCarrier | null>(null);

  if (carrier) {
    return (
      <SubPage
        title={t.parcelBarcodeTitle}
        subtitle={carrier.name}
        backHref="/parcels"
        onBack={() => setCarrier(null)}
      >
        <BarcodeForm carrier={carrier} />
      </SubPage>
    );
  }

  return (
    <SubPage
      title={state.status === "success" ? state.data.title : t.accountParcels}
      backHref="/parcels"
    >
      {state.status === "loading" && <LoadingSpinner />}
      {state.status === "error" && <ErrorView message={state.message} onRetry={retry} />}
      {state.status === "success" && (
        <ul className="space-y-3">
          {state.data.carriers.map((option) => (
            <li key={option.id}>
              <CarrierCard carrier={option} onClick={() => setCarrier(option)} />
            </li>
          ))}
        </ul>
      )}
    </SubPage>
  );
}

/** Page images are only served at this size. */
const CARRIER_IMAGE_SIZE = "1250x1250";

function CarrierCard({ carrier, onClick }: { carrier: ParcelCarrier; onClick: () => void }) {
  const countryCode = useCountryCode();
  return (
    <button
      type="button"
      onClick={onClick}
      className="text-text-dark flex w-full items-center gap-3 rounded-xl border border-[#f8f5f2] bg-[#fcfaf9] px-3 py-2.5 text-left transition-colors hover:border-gray-300"
    >
      {carrier.imageId && (
        <Image
          src={buildImageUrl(carrier.imageId, countryCode, CARRIER_IMAGE_SIZE)}
          alt=""
          width={64}
          height={64}
          unoptimized
          className="h-16 w-16 shrink-0 object-contain"
        />
      )}
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold">{carrier.name}</span>
        <span className="block text-sm">{carrier.subtitle}</span>
      </span>
      <ChevronRightIcon className="h-4 w-4 shrink-0 text-gray-400" />
    </button>
  );
}

function BarcodeForm({ carrier }: { carrier: ParcelCarrier }) {
  const t = useTranslations();
  const router = useRouter();
  const [barcode, setBarcode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!barcode.trim()) {
      setError(t.parcelBarcodeEmpty);
      return;
    }
    setSaving(true);
    try {
      const { result } = await callApi<ParcelRegistrationResult>("/api/parcels", "POST", {
        barcode,
        carrierId: carrier.id,
      });
      const problems = {
        rejected: `${t.parcelRejectedTitle} ${t.parcelRejectedBody}`,
        picked_up: `${t.parcelPickedUpTitle}. ${t.parcelPickedUpBody}`,
        invalid: `${t.parcelInvalidTitle} ${t.parcelInvalidBody}`,
      };
      if (result === "registered") router.replace("/parcels");
      else setError(problems[result]);
    } catch {
      setError(t.saveError);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="space-y-6">
      <TextField
        label={t.parcelBarcodeLabel}
        value={barcode}
        onChange={(event) => {
          setBarcode(event.target.value);
          setError(null);
        }}
        error={error}
        autoCapitalize="characters"
        autoComplete="off"
        spellCheck={false}
        autoFocus
      />
      <FilledButton type="submit" loading={saving}>
        {t.parcelBarcodeCheck}
      </FilledButton>
    </form>
  );
}
