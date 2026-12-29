import { describe, expect, it } from "vitest";

import { mapSubcategories } from "./map-categories";

const link = (
  name: string,
  target: Parameters<typeof mapSubcategories>[0]["links"][0]["target"]
) => ({
  name,
  imageId: "image-1",
  label: null,
  deeplink: "app.picnic://store/page",
  target,
});

describe("mapSubcategories", () => {
  it("links to the page each entry opens and leaves out other links", () => {
    const items = mapSubcategories({
      categoryId: "21724",
      title: "Fruit",
      links: [
        link("Acties", { type: "promotions", categoryId: "21724" }),
        link("Citrus", { type: "products", categoryId: "21746" }),
        link("Bakkerij", { type: "subcategories", categoryId: "21728" }),
        link("Recepten", { type: "page" }),
      ],
    });

    expect(items.map(({ name, href }) => [name, href])).toEqual([
      ["Acties", "/categories/21724/promotions-21724"],
      ["Citrus", "/categories/21724/21746"],
      ["Bakkerij", "/categories/21728"],
    ]);
  });
});
