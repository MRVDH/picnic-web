"use client";

import { useParams, useRouter } from "next/navigation";

import { ErrorView } from "@/components/ui/error-view";
import { FilledButton } from "@/components/ui/filled-button";
import { LoadingSpinner } from "@/components/ui/loading-spinner";
import { useTranslations } from "@/contexts/country-context";
import { useApiResource } from "@/hooks/use-api-resource";
import { usePageTitle } from "@/hooks/use-page-title";
import type { TipConfigData } from "@/lib/core/delivery-types";

/** Where the payment page of a tip returns to: says whether the tip is paid. */
export default function TipReturnPage() {
  const t = useTranslations();
  const router = useRouter();
  const { deliveryId, tipId } = useParams<{ deliveryId: string; tipId: string }>();
  const tip = useApiResource<{ paid: boolean }>(`/api/tips/${tipId}`, t.loadError);
  const config = useApiResource<TipConfigData>(`/api/deliveries/${deliveryId}/tip`, t.loadError);

  const name = config.state.status === "success" ? (config.state.data.runnerName ?? "") : "";
  const title = t.tipTitle.replace("{name}", name);
  usePageTitle(name ? title : t.deliveriesDetailTitle);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <main className="mx-auto w-full max-w-xl flex-1 space-y-6 px-6 py-8 text-center">
        {(tip.state.status === "loading" || config.state.status === "loading") && (
          <LoadingSpinner />
        )}
        {tip.state.status === "error" && (
          <ErrorView message={tip.state.message} onRetry={tip.retry} />
        )}
        {tip.state.status === "success" && config.state.status !== "loading" && (
          <>
            {tip.state.data.paid ? (
              <p className="text-foreground text-xl font-semibold">
                {t.tipThanks.replace("{name}", name)}
              </p>
            ) : (
              <ErrorView message={t.tipOpen} onRetry={tip.retry} />
            )}
            <FilledButton onClick={() => router.replace(`/deliveries/${deliveryId}`)}>
              {t.tipDone}
            </FilledButton>
          </>
        )}
      </main>
    </div>
  );
}
