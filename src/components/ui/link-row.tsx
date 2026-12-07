"use client";

import Image from "next/image";
import Link from "next/link";

import { resolveColor } from "@/components/rsc/rsc-render-context";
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
} & ({ href: string; onClick?: never } | { href?: never; onClick: (() => void) | null });

/**
 * A row with an image, a title, an optional label and an optional
 * laurel-decorated word, like the app's list items. A link when it has an
 * `href`, else a button (disabled without `onClick`).
 */
export function LinkRow(props: LinkRowProps) {
  const { title, imageId, label, laurel, showChevron, tokens, isLast = false } = props;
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
          <span
            className="rounded bg-[#fbd92b] px-1.5 py-0.5 text-xs font-medium text-black"
            style={{
              backgroundColor: resolveColor(tokens, label.backgroundColor),
              color: resolveColor(tokens, label.textColor),
            }}
          >
            {label.text}
          </span>
        )}
      </div>

      {showChevron && <ChevronRightIcon />}
    </>
  );

  if (props.href !== undefined) {
    return (
      <Link href={props.href} className={className}>
        {content}
      </Link>
    );
  }
  return (
    <button
      type="button"
      disabled={!props.onClick}
      onClick={props.onClick ?? undefined}
      className={className}
    >
      {content}
    </button>
  );
}

function ChevronRightIcon() {
  return (
    <svg
      className="h-4 w-4 flex-shrink-0 text-gray-400"
      fill="none"
      viewBox="0 0 24 24"
      strokeWidth={2}
      stroke="currentColor"
      aria-hidden="true"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m8.25 4.5 7.5 7.5-7.5 7.5" />
    </svg>
  );
}
