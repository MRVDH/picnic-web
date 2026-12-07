"use client";

import Image from "next/image";
import Link from "next/link";

import { ChevronRightIcon } from "@/components/layout/nav-icons";
import { resolveColor } from "@/components/rsc/rsc-render-context";
import { Badge } from "@/components/ui/badge";
import { LaurelText } from "@/components/ui/laurel-text";
import { useCountryCode } from "@/contexts/country-context";
import { buildImageUrl } from "@/lib/core/image-url";

export type LinkRowProps = {
  title: string;
  imageId: string | null;
  /** A colored label below the title, e.g. "1300+ producten"; colors are tokens or CSS colors. */
  label: { text: string; backgroundColor: string | null; textColor: string | null } | null;
  /** A word after the title between laurel leaves, e.g. "Versmarkt". */
  laurel: string | null;
  showChevron: boolean;
  /** The page's theme colors, to resolve the label and laurel colors. */
  tokens: Record<string, string>;
  /** Leave out the divider below the row. */
  isLast?: boolean;
  /** The page the row opens; it is a link when set. */
  href?: string | null;
  /** What a tap does when the row is no link; without it the row is disabled. */
  onClick?: (() => void) | null;
};

/**
 * A row with an image, a title, an optional label and an optional
 * laurel-decorated word, like the app's list items. A link when it has an
 * `href`, else a button (disabled without `onClick`).
 */
export function LinkRow({
  title,
  imageId,
  label,
  laurel,
  showChevron,
  tokens,
  isLast = false,
  href,
  onClick,
}: LinkRowProps) {
  const countryCode = useCountryCode();
  const fullTitle = [title, laurel].filter(Boolean).join(" ");
  const className = `flex w-full items-center gap-3 px-3 py-2 transition-colors hover:bg-gray-50 active:bg-gray-100 ${isLast ? "" : "border-b border-gray-100"}`;

  const content = (
    <>
      {imageId && (
        <div className="relative h-14 w-14 flex-shrink-0 overflow-hidden rounded-lg">
          <Image
            src={buildImageUrl(imageId, countryCode)}
            alt={fullTitle}
            fill
            unoptimized
            className="object-contain"
            sizes="56px"
          />
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
        <span className="text-foreground flex flex-wrap items-center gap-x-[3px] text-left text-[15px] leading-tight font-medium">
          {title && <span>{title}</span>}
          {laurel && <LaurelText text={laurel} tokens={tokens} />}
        </span>
        {label && (
          <Badge
            badge={{
              text: label.text,
              variant: "promo",
              backgroundColor: resolveColor(tokens, label.backgroundColor),
              textColor: resolveColor(tokens, label.textColor),
            }}
          />
        )}
      </div>

      {showChevron && (
        <ChevronRightIcon className="h-4 w-4 flex-shrink-0 text-gray-400" strokeWidth={2} />
      )}
    </>
  );

  if (href) {
    return (
      <Link href={href} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <button type="button" disabled={!onClick} onClick={onClick ?? undefined} className={className}>
      {content}
    </button>
  );
}
