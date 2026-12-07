import type { CSSProperties, ReactNode } from "react";

import Link from "next/link";

/**
 * A link when there is an `href`, else a box with the same look, for cards
 * that open a page only when Picnic gives them one. `hoverClassName` applies
 * to the link only.
 */
export function MaybeLink({
  href,
  className,
  hoverClassName,
  style,
  children,
}: {
  href: string | null;
  className: string;
  hoverClassName: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  return href ? (
    <Link href={href} className={`${className} ${hoverClassName}`} style={style}>
      {children}
    </Link>
  ) : (
    <div className={className} style={style}>
      {children}
    </div>
  );
}
