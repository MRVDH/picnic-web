"use client";

import { Fragment } from "react";

import { CmfLoyaltyCard, CmfPersonalPromotionsBox } from "@/components/cmf/cmf-boxes";
import { CmfCarousel } from "@/components/cmf/cmf-carousel";
import {
  CmfItemView,
  CmfLinkRow,
  type CmfRowWidth,
  cmfItemWidth,
} from "@/components/cmf/cmf-items";
import { CMF_PRODUCT_GRIDS, CmfProductRows, isProductRow } from "@/components/cmf/cmf-product-rows";
import { CmfSectionHeader } from "@/components/cmf/cmf-section-header";
import type {
  CmfBlock,
  CmfItem,
  CmfPage,
  CmfSection,
  CmfSectionTitle,
} from "@/lib/cmf/cmf-page-types";
import { resolveDeepLinkRoute } from "@/lib/core/deep-link-route";

/**
 * A page of Picnic's content engine (CMF), such as the home page or a theme
 * page, in the app's section order. The loyalty card and the personal
 * promotions are boxes: on wide screens two boxes share a row, at the place
 * of the first.
 */
export function CmfPageView({ page }: { page: CmfPage }) {
  const rows = pairBoxes(page.sections);
  return (
    <div className="flex flex-col gap-10">
      {rows.map((row, index) =>
        row.length === 2 ? (
          <div key={`${row[0].id}-${index}`} className="grid gap-10 lg:grid-cols-2">
            {row.map((section, column) => (
              <CmfSectionView
                key={`${section.id}-${column}`}
                section={section}
                tokens={page.tokens}
                row="half"
              />
            ))}
          </div>
        ) : (
          <CmfSectionView
            key={`${row[0].id}-${index}`}
            section={row[0]}
            tokens={page.tokens}
            row="full"
          />
        )
      )}
    </div>
  );
}

const isBox = (section: CmfSection): boolean =>
  section.blocks.length === 1 &&
  (section.blocks[0].type === "loyaltyTracker" || section.blocks[0].type === "personalPromotions");

/** Rows of one section, or of two boxes: a box takes the next box up to its row. */
function pairBoxes(sections: CmfSection[]): CmfSection[][] {
  const rows: CmfSection[][] = [];
  const paired = new Set<CmfSection>();
  sections.forEach((section, index) => {
    if (paired.has(section)) return;
    const partner = isBox(section) ? sections.slice(index + 1).find(isBox) : undefined;
    if (partner) paired.add(partner);
    rows.push(partner ? [section, partner] : [section]);
  });
  return rows;
}

function CmfSectionView({
  section,
  tokens,
  row,
}: {
  section: CmfSection;
  tokens: Record<string, string>;
  row: CmfRowWidth;
}) {
  const titleHref = section.title?.deeplink
    ? resolveDeepLinkRoute(section.title.deeplink, section.title.text)
    : null;
  // A row of products right under the title shows the title itself, with its button at the right.
  const [first] = section.blocks;
  const titleInRow = first?.type === "carousel" && isProductRow(first.items);
  return (
    // min-w-0: in the grid of two boxes, the carousel inside must not widen its column.
    <section className="min-w-0">
      {section.title && !titleInRow && <CmfSectionHeader title={section.title} tokens={tokens} />}
      <div className="flex flex-col gap-4">
        {section.blocks.map((block, index) => (
          <Fragment key={"id" in block && block.id ? block.id : `${block.type}-${index}`}>
            <CmfBlockView
              block={block}
              tokens={tokens}
              row={row}
              title={titleInRow && index === 0 ? section.title : null}
              titleHref={titleHref}
            />
          </Fragment>
        ))}
      </div>
    </section>
  );
}

function CmfBlockView({
  block,
  tokens,
  row,
  title,
  titleHref,
}: {
  block: CmfBlock;
  tokens: Record<string, string>;
  row: CmfRowWidth;
  /** The section title, for a row of products that shows it. */
  title: CmfSectionTitle | null;
  titleHref: string | null;
}) {
  switch (block.type) {
    case "carousel":
      if (isProductRow(block.items)) {
        return <CmfProductRows items={block.items} tokens={tokens} row={row} title={title} />;
      }
      return (
        <CmfCarousel>
          {block.items.map((item, index) => (
            // A one-column grid stretches the card to the row's height, so the cards line up.
            <div
              key={itemKey(item, index)}
              className={`grid flex-none snap-start grid-cols-1 ${cmfItemWidth(item, block.density, row)}`}
            >
              <CmfItemView item={item} tokens={tokens} />
            </div>
          ))}
        </CmfCarousel>
      );
    case "list":
      return <CmfList items={block.items} tokens={tokens} />;
    case "text":
      return (
        <p
          className="text-foreground whitespace-pre-line"
          style={
            block.fontSize
              ? { fontSize: `${block.fontSize}px`, fontWeight: block.fontSize >= 20 ? 700 : 400 }
              : undefined
          }
        >
          {block.text}
        </p>
      );
    case "divider":
      return <hr className="border-gray-200" />;
    case "personalPromotions":
      return <CmfPersonalPromotionsBox box={block} row={row} tokens={tokens} />;
    case "loyaltyTracker":
      return <CmfLoyaltyCard tracker={block} href={titleHref} tokens={tokens} />;
  }
}

/** The grid each kind of item gets in a list. */
const LIST_GRIDS: Record<CmfItem["type"], string> = {
  product: CMF_PRODUCT_GRIDS.full,
  more: CMF_PRODUCT_GRIDS.full,
  recipe: "grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4",
  card: "grid gap-4 lg:grid-cols-2",
  link: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
  promotionGroup: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
};

/**
 * A list, in a grid per kind of item: link rows ("Snel naar") and promotion
 * groups as tiles, cards side by side, products and recipes as on their pages.
 * A single card (a banner) keeps a readable width.
 */
function CmfList({ items, tokens }: { items: CmfItem[]; tokens: Record<string, string> }) {
  const runs: CmfItem[][] = [];
  for (const item of items) {
    const last = runs.at(-1);
    if (last && last[0].type === item.type) last.push(item);
    else runs.push([item]);
  }

  return (
    <>
      {runs.map((run, runIndex) => {
        const kind = run[0].type;
        const grid = kind === "card" && run.length === 1 ? "max-w-4xl" : LIST_GRIDS[kind];
        return (
          <div key={`${kind}-${runIndex}`} className={grid}>
            {run.map((item, index) =>
              item.type === "link" ? (
                <div
                  key={itemKey(item, index)}
                  className="overflow-hidden rounded-xl bg-white shadow-sm"
                >
                  <CmfLinkRow link={item.link} tokens={tokens} isLast />
                </div>
              ) : (
                <CmfItemView key={itemKey(item, index)} item={item} tokens={tokens} />
              )
            )}
          </div>
        );
      })}
    </>
  );
}

function itemKey(item: CmfItem, index: number): string {
  switch (item.type) {
    case "product":
      return `product-${item.product.id}-${index}`;
    case "recipe":
      return `recipe-${item.recipe.id}-${index}`;
    case "card":
      return `card-${item.card.id}-${index}`;
    case "link":
      return `link-${item.link.id}-${index}`;
    case "promotionGroup":
      return `group-${item.group.id}-${index}`;
    case "more":
      return `more-${item.more.id}-${index}`;
  }
}
