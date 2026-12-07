import type { ReactNode } from "react";

import Link from "next/link";

import { resolveColor } from "@/components/rsc/rsc-render-context";
import { LaurelText } from "@/components/ui/laurel-text";
import type { CmfSectionTitle } from "@/lib/cmf/cmf-page-types";
import { resolveDeepLinkRoute } from "@/lib/core/deep-link-route";

/** The promo label's colors in the app's theme ("Acties" in "Acties van de week"). */
const PROMO_BACKGROUND_TOKEN = "Background/Brand/bg-promo-primary";
const PROMO_TEXT_TOKEN = "Foreground/Brand/fg-promo";

/**
 * A section title like the app's: the text, an optional promo label before it
 * and laurel word after it, and a chevron when it opens a page. An action, such
 * as the button that opens a row of products, sits at the right.
 */
export function CmfSectionHeader({
  title,
  tokens,
  action,
}: {
  title: CmfSectionTitle;
  tokens: Record<string, string>;
  action?: ReactNode;
}) {
  const href = title.deeplink ? resolveDeepLinkRoute(title.deeplink, title.text) : null;
  const content = (
    <h2
      className={`text-foreground flex flex-wrap items-center gap-x-2 gap-y-1 ${title.large ? "text-2xl font-bold" : "text-xl font-semibold"}`}
    >
      {title.label && (
        <span
          className="rounded-lg bg-[#FBD92B] px-2 py-0.5 text-[#0D0B09]"
          style={{
            backgroundColor: resolveColor(tokens, PROMO_BACKGROUND_TOKEN),
            color: resolveColor(tokens, PROMO_TEXT_TOKEN),
          }}
        >
          {title.label}
        </span>
      )}
      <span>{title.text}</span>
      {title.laurel && <LaurelText text={title.laurel} tokens={tokens} iconHeight={24} />}
      {href && <ChevronIcon />}
    </h2>
  );

  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      {href ? (
        <Link href={href} className="min-w-0 hover:opacity-80">
          {content}
        </Link>
      ) : (
        <div className="min-w-0">{content}</div>
      )}
      {action}
    </div>
  );
}

function ChevronIcon() {
  return (
    <svg
      className="h-5 w-5 flex-shrink-0"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2.5}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
  );
}
