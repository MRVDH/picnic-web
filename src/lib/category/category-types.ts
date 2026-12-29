/** An entry of a category page: a subcategory, its promotions ("Acties"), or a category of a store. */
export type CategoryItem = {
  /** The web page it opens. */
  href: string;
  name: string;
  imageId: string;
};

/** Response shape for GET /api/categories/[categoryId]/subcategories. */
export type SubcategoriesApiResponse = {
  title: string;
  subcategories: CategoryItem[];
};
