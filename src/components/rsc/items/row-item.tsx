"use client";

import { useRscRenderContext } from "@/components/rsc/rsc-render-context";
import type { RscItemProps } from "@/components/rsc/sections/vertical-list";
import { LinkRow } from "@/components/ui/link-row";
import { readSlotActions } from "@/lib/rsc/rsc-actions";
import type { RscAction } from "@/lib/rsc/rsc-page-types";

type RowLabel = { title?: string; backgroundColor?: string; textColor?: string };

/**
 * A tappable row with an image, a title, an optional label (e.g.
 * "1300+ producten") and an optional laurel-decorated word.
 */
export function RowItem({ item, isLast }: RscItemProps) {
  const { tokens, dispatch } = useRscRenderContext();

  const title = typeof item.title === "string" ? item.title : "";
  const deepLink = typeof item.deeplink === "string" ? item.deeplink : null;
  const imageId = typeof item.image === "string" ? item.image : null;
  const laurelText = readString((item.laurelLeaf as Record<string, unknown> | undefined)?.text);
  const label = item.label as RowLabel | undefined;
  const showChevron = (item.displayConfig as { chevron?: boolean } | undefined)?.chevron !== false;

  const fullTitle = [title, laurelText].filter(Boolean).join(" ");
  // Prefer the row's own press actions; older payloads only have the deep link.
  const slotActions = readSlotActions(item.interaction, "rowPress");
  const actions: RscAction[] =
    slotActions.length > 0
      ? slotActions
      : deepLink
        ? [{ type: "open-deeplink", payload: { deeplink: deepLink } }]
        : [];

  return (
    <LinkRow
      title={title}
      imageId={imageId}
      label={
        label?.title
          ? {
              text: label.title,
              backgroundColor: label.backgroundColor ?? null,
              textColor: label.textColor ?? null,
            }
          : null
      }
      laurel={laurelText}
      showChevron={showChevron}
      tokens={tokens}
      isLast={isLast}
      onClick={actions.length > 0 ? () => dispatch(actions, fullTitle) : null}
    />
  );
}

function readString(value: unknown): string | null {
  return typeof value === "string" && value !== "" ? value : null;
}
