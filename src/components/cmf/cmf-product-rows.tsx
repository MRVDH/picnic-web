"use client";

import { type ReactNode, type RefObject, useCallback, useRef, useState } from "react";

import { CmfItemView } from "@/components/cmf/cmf-items";
import { CmfSectionHeader } from "@/components/cmf/cmf-section-header";
import { ChevronDownIcon } from "@/components/layout/nav-icons";
import { useTranslations } from "@/contexts/country-context";
import { useResizeObserver } from "@/hooks/use-resize-observer";
import type { CmfItem, CmfSectionTitle } from "@/lib/cmf/cmf-page-types";

/** Whether a row is the full page width, or half of it (two boxes side by side). */
export type CmfRowWidth = "full" | "half";

/**
 * The product grid per row width: about 7 products on a wide screen, 3 in a
 * box that shares its row with another one.
 */
export const CMF_PRODUCT_GRIDS: Record<CmfRowWidth, string> = {
  full: "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-7",
  half: "grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-3",
};

/** Whether a row holds products (and the tile that opens the full list), which open downwards. */
export const isProductRow = (items: CmfItem[]): boolean =>
  items.some((item) => item.type === "product") &&
  items.every((item) => item.type === "product" || item.type === "more");

/** The room around the grid inside its clipping box, so the cards' shadows show. */
const SHADOW_ROOM_PX = 4;

/**
 * A row of products as one line of a grid. A button at the right of the title
 * slides the rest of the row open downwards, and closed again. The app shows
 * the row as a carousel; on a wide screen the grid shows more products and
 * needs no sideways scrolling.
 */
export function CmfProductRows({
  items,
  tokens,
  row,
  title,
  intro,
}: {
  items: CmfItem[];
  tokens: Record<string, string>;
  row: CmfRowWidth;
  /** The section title, which gets the button at its right. */
  title?: CmfSectionTitle | null;
  /** A line between the title and the grid, e.g. the personal promotions left to pick. */
  intro?: ReactNode;
}) {
  const t = useTranslations();
  const gridRef = useRef<HTMLDivElement>(null);
  const layout = useGridLayout(gridRef);
  const [isOpen, setIsOpen] = useState(false);

  const canOpen = layout !== null && items.length > layout.columns;
  const productCount = items.filter((item) => item.type === "product").length;
  const height = canOpen ? (isOpen ? layout.height : layout.firstLineHeight) : null;

  const toggle = canOpen && (
    <button
      type="button"
      aria-expanded={isOpen}
      onClick={() => setIsOpen((open) => !open)}
      className="flex shrink-0 items-center gap-1 text-sm font-medium whitespace-nowrap text-red-600 hover:text-red-700"
    >
      {isOpen ? t.showLess : `${t.showAll} (${productCount})`}
      <ChevronDownIcon
        className={`h-4 w-4 transition-transform duration-300 motion-reduce:transition-none ${isOpen ? "rotate-180" : ""}`}
        strokeWidth={2.5}
      />
    </button>
  );

  return (
    <div>
      {title ? (
        <CmfSectionHeader title={title} tokens={tokens} action={toggle} />
      ) : (
        toggle && <div className="mb-3 flex justify-end">{toggle}</div>
      )}
      {intro}
      <div
        className="-m-1 overflow-hidden p-1 transition-[height] duration-300 ease-in-out motion-reduce:transition-none"
        style={height === null ? undefined : { height: height + 2 * SHADOW_ROOM_PX }}
      >
        <div ref={gridRef} className={CMF_PRODUCT_GRIDS[row]}>
          {items.map((item, index) => (
            // The lines a closed row hides can't be reached with the keyboard.
            <div
              key={`${item.type}-${index}`}
              className="grid"
              inert={canOpen && !isOpen && index >= layout.columns}
            >
              <CmfItemView item={item} tokens={tokens} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

type GridLayout = { columns: number; firstLineHeight: number; height: number };

/**
 * The grid's columns, the height of its first line and its full height, at its
 * current width. Measured before paint, so a closed row never shows its other
 * lines, and again when the grid resizes.
 */
function useGridLayout(ref: RefObject<HTMLDivElement | null>): GridLayout | null {
  const [layout, setLayout] = useState<GridLayout | null>(null);
  const measure = useCallback(() => {
    const grid = ref.current;
    if (!grid) return;
    const next = {
      columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
      firstLineHeight: (grid.firstElementChild as HTMLElement | null)?.offsetHeight ?? 0,
      height: grid.offsetHeight,
    };
    // The observer also reports the size it starts with; keep the state when nothing changed.
    setLayout((current) =>
      current?.columns === next.columns &&
      current.firstLineHeight === next.firstLineHeight &&
      current.height === next.height
        ? current
        : next
    );
  }, [ref]);
  useResizeObserver(ref, measure);
  return layout;
}
