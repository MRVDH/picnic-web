import type { ReactNode } from "react";

import { ChevronRightIcon } from "@/components/layout/nav-icons";
import { resolveColor } from "@/components/rsc/rsc-render-context";
import { LaurelText } from "@/components/ui/laurel-text";
import { MaybeLink } from "@/components/ui/maybe-link";
import type { CmfSectionTitle } from "@/lib/cmf/cmf-page-types";
import { resolveDeepLinkRoute } from "@/lib/core/deep-link-route";

/** The promo label's colors in the app's theme ("Acties" in "Acties van de week"). */
const PROMO_BACKGROUND_TOKEN = "Background/Brand/bg-promo-primary";
const PROMO_TEXT_TOKEN = "Foreground/Brand/fg-promo";

/**
 * A section title like the app's: the text, an optional label before it and
 * laurel word after it, and a chevron when it opens a page. An action, such as
 * the button that opens a row of products, sits at the right.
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
  const isPromoLabel = title.label?.colorScheme === "promo";

  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <MaybeLink href={href} className="min-w-0" hoverClassName="hover:opacity-80">
        <h2
          className={`text-foreground flex flex-wrap items-center gap-x-2 gap-y-1 ${title.large ? "text-2xl font-bold" : "text-xl font-semibold"}`}
        >
          {title.label && (
            <span
              className={`rounded-lg px-2 py-0.5 ${isPromoLabel ? "bg-[#FBD92B] text-[#0D0B09]" : "bg-gray-100"}`}
              style={
                isPromoLabel
                  ? {
                      backgroundColor: resolveColor(tokens, PROMO_BACKGROUND_TOKEN),
                      color: resolveColor(tokens, PROMO_TEXT_TOKEN),
                    }
                  : undefined
              }
            >
              {title.label.text}
            </span>
          )}
          <span>{title.text}</span>
          {title.laurel && <LaurelText text={title.laurel} tokens={tokens} iconHeight={24} />}
          {href && <ChevronRightIcon className="h-5 w-5 flex-shrink-0" strokeWidth={2.5} />}
        </h2>
      </MaybeLink>
      {action}
    </div>
  );
}
