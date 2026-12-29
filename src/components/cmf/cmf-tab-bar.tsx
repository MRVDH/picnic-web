import Image from "next/image";

import { Chip } from "@/components/ui/chip";
import type { CmfPage } from "@/lib/cmf/cmf-page-types";
import { ICON_ASSETS } from "@/lib/core/icon-assets";

/** The icon size of the app's segmented control. */
const ICON_SIZE = 32;

/**
 * The tabs of a CMF page, e.g. "Supermarkt" and "Versmarkt" on the home page.
 * As in the app, a segmented bar gives each tab the same width, with its icon
 * above the title and a line under the open one; other pages show pills.
 */
export function CmfTabBar({
  page,
  openTabId,
  onOpen,
}: {
  page: CmfPage;
  openTabId: string | undefined;
  onOpen: (tabId: string) => void;
}) {
  if (page.tabStyle === "pill") {
    return (
      <div className="flex flex-wrap gap-2">
        {page.tabs.map((tab) => (
          <Chip
            key={tab.id}
            label={tab.title}
            selected={tab.id === openTabId}
            onClick={() => onOpen(tab.id)}
          />
        ))}
      </div>
    );
  }

  return (
    <div className="flex gap-2">
      {page.tabs.map((tab) => {
        const isOpen = tab.id === openTabId;
        const icon = tab.iconKey ? ICON_ASSETS[tab.iconKey] : undefined;
        return (
          <button
            key={tab.id}
            type="button"
            aria-pressed={isOpen}
            onClick={() => onOpen(tab.id)}
            className={`flex min-w-0 flex-1 flex-col items-center gap-1 border-b-2 pt-2 pb-3 text-base transition-opacity hover:opacity-70 ${
              isOpen
                ? "border-text-dark text-text-dark font-medium"
                : "text-text-muted border-transparent"
            }`}
          >
            {icon && <Image src={icon} alt="" width={ICON_SIZE} height={ICON_SIZE} unoptimized />}
            {tab.title}
          </button>
        );
      })}
    </div>
  );
}
