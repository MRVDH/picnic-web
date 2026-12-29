"use client";

import Image from "next/image";

import { ProductCard } from "@/components/product/product-card";
import { PromotionGroupCard } from "@/components/product/promotion-group-card";
import { RecipeCard } from "@/components/recipe/recipe-card";
import { resolveColor } from "@/components/rsc/rsc-render-context";
import { LaurelText } from "@/components/ui/laurel-text";
import { LinkRow } from "@/components/ui/link-row";
import { MaybeLink } from "@/components/ui/maybe-link";
import { useCountryCode, useTranslations } from "@/contexts/country-context";
import type { CmfCard, CmfItem, CmfLink, CmfMoreTile } from "@/lib/cmf/cmf-page-types";
import { resolveDeepLinkRoute } from "@/lib/core/deep-link-route";
import { buildImageUrl } from "@/lib/core/image-url";
import { mapProductTile } from "@/lib/product/map-product-tile";
import { mapRecipe } from "@/lib/recipe/map-recipe";

/** The background of the app's light tiles and card captions. */
const CAPTION_BACKGROUND_TOKEN = "GREY1";

/**
 * The width of an item in a carousel, relative to the visible row, so a row
 * shows as many items as fit: about 4 recipes or cards, or 3 large ("featured")
 * cards on a wide screen. Rows of only products or only recipes are grids that
 * open downwards (`CmfGridRow`); they get a width here for rows that mix them
 * with other items.
 */
export function cmfItemWidth(item: CmfItem, density: string | null): string {
  switch (item.type) {
    case "product":
    case "more":
      return "w-[42%] sm:w-[30%] md:w-[calc((100%-3rem)/4)] lg:w-[calc((100%-5rem)/6)] xl:w-[calc((100%-6rem)/7)]";
    case "card":
      return density === "featured"
        ? "w-[85%] sm:w-[60%] md:w-[calc((100%-1rem)/2)] lg:w-[calc((100%-2rem)/3)]"
        : QUARTER_ROW_WIDTH;
    case "recipe":
      return QUARTER_ROW_WIDTH;
    case "promotionGroup":
    case "link":
      return "w-72";
  }
}

/** A quarter of the row on a wide screen: cards and recipes. */
const QUARTER_ROW_WIDTH =
  "w-[70%] sm:w-[45%] md:w-[calc((100%-2rem)/3)] lg:w-[calc((100%-3rem)/4)]";

/** One item of a CMF carousel or list. */
export function CmfItemView({ item, tokens }: { item: CmfItem; tokens: Record<string, string> }) {
  switch (item.type) {
    case "product": {
      const product = mapProductTile(item.product, tokens);
      return product ? <ProductCard product={product} href={`/product/${product.id}`} /> : null;
    }
    case "recipe":
      return <RecipeCard recipe={mapRecipe(item.recipe)} />;
    case "card":
      return <CmfCardView card={item.card} tokens={tokens} />;
    case "link":
      return <CmfLinkRow link={item.link} tokens={tokens} />;
    case "promotionGroup":
      return <PromotionGroupCard group={item.group} />;
    case "more":
      return <CmfMoreTileView more={item.more} tokens={tokens} />;
  }
}

/** A row that opens a page, e.g. "Alle acties" under "Snel naar"; it stands alone, without a divider. */
export function CmfLinkRow({ link, tokens }: { link: CmfLink; tokens: Record<string, string> }) {
  const title = [link.title, link.laurel].filter(Boolean).join(" ");
  const href = link.deeplink ? resolveDeepLinkRoute(link.deeplink, title) : null;
  if (link.isCard) return <CmfLinkCard link={link} href={href} tokens={tokens} />;
  return (
    <LinkRow
      title={link.title}
      imageId={link.imageId}
      label={link.label}
      laurel={link.laurel}
      showChevron={href !== null}
      tokens={tokens}
      isLast
      href={href}
    />
  );
}

/** The app's compact version of a link: an image with the title, or the label in its place. */
function CmfLinkCard({
  link,
  href,
  tokens,
}: {
  link: CmfLink;
  href: string | null;
  tokens: Record<string, string>;
}) {
  const countryCode = useCountryCode();
  return (
    <MaybeLink
      href={href}
      className="flex min-w-0 items-center gap-2 rounded-xl"
      hoverClassName="transition-opacity hover:opacity-80"
    >
      {link.imageId && (
        <Image
          src={buildImageUrl(link.imageId, countryCode)}
          alt=""
          width={64}
          height={64}
          unoptimized
          className="h-16 w-16 shrink-0 rounded-xl bg-[#f8f5f2] object-contain"
        />
      )}
      <span className="text-foreground line-clamp-3 min-w-0 text-[15px] leading-tight">
        {link.label ? (
          <span
            className="inline-block rounded px-1.5 py-1"
            style={{
              backgroundColor: resolveColor(tokens, link.label.backgroundColor),
              color: resolveColor(tokens, link.label.textColor),
            }}
          >
            {link.label.text}
          </span>
        ) : (
          link.title
        )}
        {link.laurel && <LaurelText text={link.laurel} tokens={tokens} />}
      </span>
    </MaybeLink>
  );
}

/**
 * An image card, e.g. a campaign: its texts either on the top of the image (a
 * small line above a large title, as on the home page's hero cards) or below it.
 */
function CmfCardView({ card, tokens }: { card: CmfCard; tokens: Record<string, string> }) {
  const countryCode = useCountryCode();
  const name = card.title ?? card.subtitle ?? "";
  const href = card.deeplink ? resolveDeepLinkRoute(card.deeplink, name) : null;
  const textColor = resolveColor(tokens, card.textColor);
  const hasText = card.title !== null || card.subtitle !== null;

  const content = (
    <>
      <div className="relative w-full bg-gray-50" style={{ aspectRatio: card.aspectRatio ?? 1 }}>
        <Image
          src={buildImageUrl(card.imageId, countryCode, "large")}
          alt={name}
          fill
          unoptimized
          className="object-cover"
          sizes="(max-width: 768px) 85vw, 33vw"
        />
        {hasText && card.textPosition === "top" && (
          <div className="absolute inset-x-0 top-0 p-5" style={{ color: textColor }}>
            {card.subtitle && <p className="mb-1 text-base">{card.subtitle}</p>}
            {card.title && (
              <p className="text-2xl leading-tight font-bold whitespace-pre-line">{card.title}</p>
            )}
          </div>
        )}
      </div>
      {hasText && card.textPosition === "bottom" && (
        <div
          className="flex-1 px-4 py-3"
          style={{
            backgroundColor: resolveColor(tokens, CAPTION_BACKGROUND_TOKEN),
            color: textColor,
          }}
        >
          {card.title && (
            <p className="text-base font-semibold whitespace-pre-line">{card.title}</p>
          )}
          {card.subtitle && <p className="text-foreground text-base">{card.subtitle}</p>}
        </div>
      )}
    </>
  );

  return (
    <MaybeLink
      href={href}
      className="flex h-full flex-col overflow-hidden rounded-2xl"
      hoverClassName="transition-opacity hover:opacity-90"
    >
      {content}
    </MaybeLink>
  );
}

/** The tile at the end of a row that opens the full list, with a few of its products. */
function CmfMoreTileView({ more, tokens }: { more: CmfMoreTile; tokens: Record<string, string> }) {
  const t = useTranslations();
  const countryCode = useCountryCode();
  const text = more.text ?? t.seeAll;
  const href = more.deeplink ? resolveDeepLinkRoute(more.deeplink, text) : null;

  const content = (
    <>
      <div className="grid grid-cols-2 gap-1">
        {more.imageIds.slice(0, 4).map((imageId) => (
          <div key={imageId} className="relative h-14 w-14 overflow-hidden rounded-lg bg-white">
            <Image
              src={buildImageUrl(imageId, countryCode)}
              alt=""
              fill
              unoptimized
              className="object-contain p-1"
              sizes="56px"
            />
          </div>
        ))}
      </div>
      <span className="text-foreground text-sm font-semibold">{text} ›</span>
    </>
  );

  return (
    <MaybeLink
      href={href}
      className="flex h-full min-h-48 flex-col items-center justify-center gap-3 rounded-xl p-4"
      hoverClassName="transition-opacity hover:opacity-90"
      style={{ backgroundColor: resolveColor(tokens, CAPTION_BACKGROUND_TOKEN) }}
    >
      {content}
    </MaybeLink>
  );
}
