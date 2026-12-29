"use client";

import { useState } from "react";

import { CmfLoyaltyCard, CmfPersonalPromotionsBox } from "@/components/cmf/cmf-boxes";
import { CmfCarousel } from "@/components/cmf/cmf-carousel";
import {
  CMF_GRIDS,
  CmfGridRow,
  type CmfRowWidth,
  gridRowKind,
} from "@/components/cmf/cmf-grid-row";
import { CmfItemView, CmfLinkRow, cmfItemWidth } from "@/components/cmf/cmf-items";
import { CmfSectionHeader } from "@/components/cmf/cmf-section-header";
import { CmfTabBar } from "@/components/cmf/cmf-tab-bar";
import type {
  CmfBlock,
  CmfItem,
  CmfPage,
  CmfSection,
  CmfSectionTitle,
} from "@/lib/cmf/cmf-page-types";

/**
 * A page of Picnic's content engine (CMF), such as the home page or a theme
 * page, in the app's section order. A page with tabs shows the sections outside
 * them, the tabs, and the sections of the open tab. The loyalty card and the personal
 * promotions are boxes: on wide screens two boxes share a row, at the place
 * of the first.
 */
export function CmfPageView({ page }: { page: CmfPage }) {
  const [openTabId, setOpenTabId] = useState(page.tabs[0]?.id);
  const sectionsOf = (tabId: string | null) =>
    page.sections.filter((section) => section.tabId === tabId);

  return (
    <div className="flex flex-col gap-10">
      <CmfSections sections={sectionsOf(null)} tokens={page.tokens} />
      {page.tabs.length > 0 && (
        <CmfTabBar page={page} openTabId={openTabId} onOpen={setOpenTabId} />
      )}
      {openTabId !== undefined && (
        // The key gives each tab its own carousels, so one doesn't keep the other's scroll position.
        <CmfSections key={openTabId} sections={sectionsOf(openTabId)} tokens={page.tokens} />
      )}
    </div>
  );
}

function CmfSections({
  sections,
  tokens,
}: {
  sections: CmfSection[];
  tokens: Record<string, string>;
}) {
  return (
    <>
      {pairBoxes(sections).map((row, index) => (
        <div
          key={`${row[0].id}-${index}`}
          className={row.length === 2 ? "grid gap-10 lg:grid-cols-2" : undefined}
        >
          {row.map((section, column) => (
            <CmfSectionView
              key={`${section.id}-${column}`}
              section={section}
              tokens={tokens}
              row={row.length === 2 ? "half" : "full"}
            />
          ))}
        </div>
      ))}
    </>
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
  // A row of products or recipes right under the title shows the title itself, with its button at the right.
  const [first] = section.blocks;
  const titleInRow = first?.type === "carousel" && gridRowKind(first.items) !== null;
  return (
    // min-w-0: in the grid of two boxes, the carousel inside must not widen its column.
    <section className="min-w-0">
      {section.title && !titleInRow && <CmfSectionHeader title={section.title} tokens={tokens} />}
      <div className="flex flex-col gap-4">
        {section.blocks.map((block, index) => (
          <CmfBlockView
            key={`${block.type}-${index}`}
            block={block}
            tokens={tokens}
            row={row}
            title={section.title}
            showsTitle={titleInRow && index === 0}
          />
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
  showsTitle,
}: {
  block: CmfBlock;
  tokens: Record<string, string>;
  row: CmfRowWidth;
  /** The section's title, which the loyalty card links to. */
  title: CmfSectionTitle | null;
  /** Whether this block shows the section's title, as a row of products or recipes does. */
  showsTitle: boolean;
}) {
  switch (block.type) {
    case "carousel":
      if (gridRowKind(block.items)) {
        return (
          <CmfGridRow
            items={block.items}
            tokens={tokens}
            row={row}
            title={showsTitle ? title : null}
          />
        );
      }
      return (
        <CmfCarousel>
          {block.items.map((item, index) => (
            // A one-column grid stretches the card to the row's height, so the cards line up.
            <div
              key={`${item.type}-${index}`}
              className={`grid flex-none snap-start grid-cols-1 ${cmfItemWidth(item, block.density)}`}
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
          className={`text-foreground whitespace-pre-line ${block.bold ? "font-bold" : ""}`}
          style={block.fontSize ? { fontSize: `${block.fontSize}px` } : undefined}
        >
          {block.text}
        </p>
      );
    case "divider":
      return <hr className="border-gray-200" />;
    case "personalPromotions":
      return <CmfPersonalPromotionsBox box={block} row={row} tokens={tokens} />;
    case "loyaltyTracker":
      return <CmfLoyaltyCard tracker={block} title={title} tokens={tokens} />;
  }
}

/** The grid each kind of item gets in a list. */
const LIST_GRIDS: Record<CmfItem["type"], string> = {
  product: CMF_GRIDS.product.full,
  more: CMF_GRIDS.product.full,
  recipe: CMF_GRIDS.recipe.full,
  card: "grid gap-4 lg:grid-cols-2",
  link: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
  promotionGroup: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
};

/** Compact link cards sit two next to each other in the app, also on a phone. */
const LINK_CARD_GRID = "grid grid-cols-2 gap-3 lg:grid-cols-3";

function listGrid(run: CmfItem[]): string {
  const [first] = run;
  if (first.type === "card" && run.length === 1) return "max-w-4xl";
  if (first.type === "link" && first.link.isCard) return LINK_CARD_GRID;
  return LIST_GRIDS[first.type];
}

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
        const grid = listGrid(run);
        return (
          <div key={`${kind}-${runIndex}`} className={grid}>
            {run.map((item, index) =>
              item.type === "link" && !item.link.isCard ? (
                <div
                  key={`${item.type}-${index}`}
                  className="overflow-hidden rounded-xl bg-white shadow-sm"
                >
                  <CmfLinkRow link={item.link} tokens={tokens} />
                </div>
              ) : (
                <CmfItemView key={`${item.type}-${index}`} item={item} tokens={tokens} />
              )
            )}
          </div>
        );
      })}
    </>
  );
}
