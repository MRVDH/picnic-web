import { ICON_ASSETS } from "@/lib/core/icon-assets";

/**
 * The laurel-decorated word ("Versmarkt") has no color in the payload: the
 * app draws it in the GOLD1 token (#95710F, the same color the Fusion version
 * of the pages uses).
 */
const LAUREL_COLOR_TOKEN = "GOLD1";
const LAUREL_FALLBACK_COLOR = "#95710F";

/** A word between laurel leaves in the app's gold, e.g. "Versmarkt" in "Onze Versmarkt". */
export function LaurelText({
  text,
  tokens,
  iconHeight = 16,
}: {
  text: string;
  tokens: Record<string, string>;
  /** The leaves' height in pixels; they are half as wide. */
  iconHeight?: number;
}) {
  const color = tokens[LAUREL_COLOR_TOKEN] ?? LAUREL_FALLBACK_COLOR;
  return (
    <span className="inline-flex items-center gap-x-[3px]">
      <TintedIcon iconKey="laurelLeafLeft" color={color} height={iconHeight} />
      <span style={{ color }}>{text}</span>
      <TintedIcon iconKey="laurelLeafRight" color={color} height={iconHeight} />
    </span>
  );
}

/** The app tints its icon bitmaps, so use the bitmap as a mask filled with the color. */
function TintedIcon({
  iconKey,
  color,
  height,
}: {
  iconKey: string;
  color: string;
  height: number;
}) {
  const source = ICON_ASSETS[iconKey];
  if (!source) return null;

  const mask = `url(${source}) center / contain no-repeat`;
  return (
    <span
      aria-hidden="true"
      className="inline-block flex-shrink-0"
      style={{ width: height / 2, height, backgroundColor: color, mask, WebkitMask: mask }}
    />
  );
}
