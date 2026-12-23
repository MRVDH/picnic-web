// Maps picnic-api's ingredient editor to the web's IngredientEditData, which the edit modal uses.
import type PicnicClient from "picnic-api";

import type { IngredientEditData } from "@/lib/core/types";

type RecipeIngredientEditor = PicnicClient.Types.recipe.RecipeIngredientEditor;

export function mapIngredientEditor(editor: RecipeIngredientEditor): IngredientEditData {
  return {
    ingredientId: editor.ingredientId,
    subtitle: editor.neededText ?? "",
    groups: editor.groups.map((group) => ({
      title: group.title,
      isSuggestion: group.type === "SUGGESTED",
      alternatives: group.options.map((option) => ({
        id: option.sellingUnitId,
        name: option.name,
        brand: option.brand,
        imageId: option.imageId,
        displayPrice: option.price ?? 0,
        originalPrice: option.originalPrice,
        promotionLabel: option.promotionLabel,
        unitQuantity: option.unitQuantity ?? "",
        tags: option.tags,
        isUnavailable: !option.isAvailable,
        unavailableReason: option.unavailableReason,
      })),
    })),
    selected: editor.selected,
  };
}
