"use client";

import Image from "next/image";
import Link from "next/link";

import { CmfCarousel } from "@/components/cmf/cmf-carousel";
import { CmfItemView, type CmfRowWidth, cmfItemWidth } from "@/components/cmf/cmf-items";
import { CmfSectionHeader } from "@/components/cmf/cmf-section-header";
import { resolveColor } from "@/components/rsc/rsc-render-context";
import { useCountryCode, useTranslations } from "@/contexts/country-context";
import type { CmfLoyaltyTracker, CmfPersonalPromotions } from "@/lib/cmf/cmf-page-types";
import { buildImageUrl } from "@/lib/core/image-url";

/**
 * Colors of the app's loyalty card. Its background image can't be loaded from
 * the image CDN, so the card shows the light blue it sits on.
 */
const LOYALTY_BACKGROUND_TOKEN = "BLUE6";
const LOYALTY_HIGHLIGHT_TOKEN = "ORANGE4";
const LOYALTY_FOOTER_TOKEN = "GREY1";
/** The circle around the number of personal promotions left to pick. */
const PROMOTIONS_COUNTER_TOKEN = "GREEN8";

/** The loyalty points card ("Spaaractie"); the section title above it has its name. */
export function CmfLoyaltyCard({
  tracker,
  href,
  tokens,
}: {
  tracker: CmfLoyaltyTracker;
  href: string | null;
  tokens: Record<string, string>;
}) {
  const countryCode = useCountryCode();
  const content = (
    <>
      <div
        className="flex-1 px-6 py-5"
        style={{ backgroundColor: resolveColor(tokens, LOYALTY_BACKGROUND_TOKEN) }}
      >
        <p className="text-foreground text-2xl font-semibold">
          {tracker.headline.prefix}{" "}
          <span style={{ color: resolveColor(tokens, LOYALTY_HIGHLIGHT_TOKEN) }}>
            {tracker.headline.highlight}
          </span>
        </p>
        {tracker.points !== null && (
          <p className="text-foreground mt-3 flex items-center gap-2 text-lg">
            {tracker.pointsLabel.prefix}
            <span
              className="rounded-full px-2.5 py-0.5 font-bold text-white"
              style={{ backgroundColor: resolveColor(tokens, LOYALTY_HIGHLIGHT_TOKEN) }}
            >
              {tracker.points}
            </span>
            {tracker.pointsLabel.suffix}
          </p>
        )}
      </div>
      {tracker.footer && (
        <div
          className="text-foreground flex items-center gap-2 px-6 py-3 text-base"
          style={{ backgroundColor: resolveColor(tokens, LOYALTY_FOOTER_TOKEN) }}
        >
          {tracker.footer.iconImageId && (
            <Image
              src={buildImageUrl(tracker.footer.iconImageId, countryCode)}
              alt=""
              width={20}
              height={20}
              unoptimized
            />
          )}
          {tracker.footer.message}
        </div>
      )}
    </>
  );

  const className = "flex h-full flex-col overflow-hidden rounded-2xl";
  return href ? (
    <Link href={href} className={`${className} transition-opacity hover:opacity-90`}>
      {content}
    </Link>
  ) : (
    <div className={className}>{content}</div>
  );
}

/**
 * The personal promotions to pick from ("Keuzekorting"): the title, how many
 * are left to pick and a row of the promoted products. Picking one is left to
 * the app.
 */
export function CmfPersonalPromotionsBox({
  box,
  row,
  tokens,
}: {
  box: CmfPersonalPromotions;
  row: CmfRowWidth;
  tokens: Record<string, string>;
}) {
  const t = useTranslations();
  const [before, after = ""] = t.personalPromotionsRemaining.split("{count}");
  const title = {
    text: box.title,
    deeplink: box.deeplink,
    label: null,
    laurel: null,
    large: false,
  };

  return (
    <div>
      <CmfSectionHeader title={title} tokens={tokens} />
      {box.remaining !== null && (
        <p className="text-foreground -mt-2 mb-3 flex items-center gap-1.5 text-lg">
          {before.trim()}
          <span
            className="inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 font-bold text-white"
            style={{ backgroundColor: resolveColor(tokens, PROMOTIONS_COUNTER_TOKEN) }}
          >
            {box.remaining}
          </span>
          {after.trim()}
        </p>
      )}
      <CmfCarousel>
        {box.items.map((item, index) => (
          <div
            key={`${item.type}-${index}`}
            className={`grid flex-none snap-start grid-cols-1 ${cmfItemWidth(item, null, row)}`}
          >
            <CmfItemView item={item} tokens={tokens} />
          </div>
        ))}
      </CmfCarousel>
    </div>
  );
}
