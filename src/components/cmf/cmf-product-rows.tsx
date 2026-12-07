"use client";

import { type RefObject, useLayoutEffect, useRef, useState } from "react";

import { CmfItemView, type CmfRowWidth } from "@/components/cmf/cmf-items";
import { useTranslations } from "@/contexts/country-context";
import type { CmfItem } from "@/lib/cmf/cmf-page-types";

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

/**
 * A row of products as one line of a grid, with a button that opens the rest
 * of the row downwards. The app shows the row as a carousel; on a wide screen
 * the grid shows more products and needs no sideways scrolling.
 */
export function CmfProductRows({
  items,
  tokens,
  row,
}: {
  items: CmfItem[];
  tokens: Record<string, string>;
  row: CmfRowWidth;
}) {
  const t = useTranslations();
  const gridRef = useRef<HTMLDivElement>(null);
  const columns = useGridColumns(gridRef);
  const [isOpen, setIsOpen] = useState(false);

  const canOpen = columns !== null && items.length > columns;
  const shown = canOpen && !isOpen ? items.slice(0, columns) : items;
  const productCount = items.filter((item) => item.type === "product").length;

  return (
    <div>
      <div ref={gridRef} className={CMF_PRODUCT_GRIDS[row]}>
        {shown.map((item, index) => (
          <CmfItemView key={`${item.type}-${index}`} item={item} tokens={tokens} />
        ))}
      </div>
      {canOpen && (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
          className="mt-3 text-sm font-medium text-red-600 hover:text-red-700"
        >
          {isOpen ? t.showLess : `${t.showAll} (${productCount})`}
        </button>
      )}
    </div>
  );
}

/**
 * The number of columns the grid has at its current width, from its computed
 * template; measured before paint, so a closed row never shows its other lines.
 */
function useGridColumns(ref: RefObject<HTMLDivElement | null>): number | null {
  const [columns, setColumns] = useState<number | null>(null);
  useLayoutEffect(() => {
    const grid = ref.current;
    if (!grid) return;
    const measure = () => setColumns(getComputedStyle(grid).gridTemplateColumns.split(" ").length);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(grid);
    return () => observer.disconnect();
  }, [ref]);
  return columns;
}
