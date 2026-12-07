"use client";

import { type ReactNode, useCallback, useEffect, useRef, useState } from "react";

import { useTranslations } from "@/contexts/country-context";

/**
 * One horizontal row of items, like the app's carousels. Swipe or scroll on
 * touch; on wider screens arrow buttons page through it. Items set their own
 * width (see `cmfItemWidth`) relative to the visible row.
 */
export function CmfCarousel({ children }: { children: ReactNode }) {
  const t = useTranslations();
  const rowRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState({ back: false, forward: false });

  const update = useCallback(() => {
    const row = rowRef.current;
    if (!row) return;
    setCanScroll({
      back: row.scrollLeft > 4,
      forward: row.scrollLeft + row.clientWidth < row.scrollWidth - 4,
    });
  }, []);

  useEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    update();
    const observer = new ResizeObserver(update);
    observer.observe(row);
    return () => observer.disconnect();
  }, [update]);

  const page = (direction: 1 | -1) => {
    const row = rowRef.current;
    row?.scrollBy({ left: direction * row.clientWidth * 0.9, behavior: "smooth" });
  };

  return (
    <div className="relative">
      <div
        ref={rowRef}
        onScroll={update}
        className="-mx-6 flex snap-x snap-mandatory scroll-px-6 gap-4 overflow-x-auto px-6 pb-2 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {children}
      </div>
      {canScroll.back && (
        <ArrowButton label={t.carouselPrevious} side="left" onClick={() => page(-1)} />
      )}
      {canScroll.forward && (
        <ArrowButton label={t.carouselNext} side="right" onClick={() => page(1)} />
      )}
    </div>
  );
}

function ArrowButton({
  label,
  side,
  onClick,
}: {
  label: string;
  side: "left" | "right";
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={`absolute top-1/3 z-10 hidden h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white text-gray-700 shadow-md transition-colors hover:bg-gray-50 md:flex ${side === "left" ? "-left-4" : "-right-4"}`}
    >
      <svg
        className="h-5 w-5"
        fill="none"
        viewBox="0 0 24 24"
        strokeWidth={2}
        stroke="currentColor"
        aria-hidden="true"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d={side === "left" ? "M15.75 19.5 8.25 12l7.5-7.5" : "m8.25 4.5 7.5 7.5-7.5 7.5"}
        />
      </svg>
    </button>
  );
}
