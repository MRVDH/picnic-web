"use client";

import type { ReactNode } from "react";

import { BackArrowIcon } from "@/components/ui/back-arrow-icon";
import { BackLink } from "@/components/ui/back-link";
import { useTranslations } from "@/contexts/country-context";
import { usePageTitle } from "@/hooks/use-page-title";

type SubPageProps = {
  title: string;
  subtitle?: string;
  /** Where the back link goes when there is no previous page. */
  backHref: string;
  /** What the back link does instead of going back, e.g. to an earlier step of the page. */
  onBack?: (() => void) | null;
  children: ReactNode;
};

/** A page below another one: a back link, the title and the content. */
export function SubPage({ title, subtitle, backHref, onBack, children }: SubPageProps) {
  const t = useTranslations();
  usePageTitle(title);

  return (
    <div className="flex min-h-full flex-1 flex-col">
      <main className="mx-auto w-full max-w-xl flex-1 px-6 py-8">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-700"
          >
            <BackArrowIcon />
            {t.backButton}
          </button>
        ) : (
          <BackLink fallbackHref={backHref}>{t.backButton}</BackLink>
        )}
        <h1 className="text-foreground text-2xl font-bold">{title}</h1>
        {subtitle && <p className="text-text-muted mt-1">{subtitle}</p>}
        <div className="mt-6">{children}</div>
      </main>
    </div>
  );
}
