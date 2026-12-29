// Maps picnic-api's category lists to the web's category pages.
import type PicnicClient from "picnic-api";

import type { CategoryItem } from "@/lib/category/category-types";

type Subcategories = PicnicClient.Types.catalog.Subcategories;
type CategoryLinkTarget = Subcategories["links"][number]["target"];

/** The id prefix of the promotions entry ("Acties") on a category page. */
export const PROMOTIONS_PREFIX = "promotions-";

/** The links of a category page, in the order of the page. Links to other pages are left out. */
export function mapSubcategories(subcategories: Subcategories): CategoryItem[] {
  return subcategories.links.flatMap((link): CategoryItem[] => {
    const href = categoryHref(subcategories.categoryId, link.target);
    return href ? [{ href, name: link.name, imageId: link.imageId ?? "" }] : [];
  });
}

function categoryHref(parentId: string, target: CategoryLinkTarget): string | null {
  const parentPath = `/categories/${encodeURIComponent(parentId)}`;
  switch (target.type) {
    case "subcategories":
      // A store such as "Supermarkt" lists whole categories.
      return `/categories/${encodeURIComponent(target.categoryId)}`;
    case "products":
      return `${parentPath}/${encodeURIComponent(target.categoryId)}`;
    case "promotions":
      return `${parentPath}/${encodeURIComponent(PROMOTIONS_PREFIX + target.categoryId)}`;
    case "page":
      return null;
  }
}
