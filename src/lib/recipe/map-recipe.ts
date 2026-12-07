import type PicnicClient from "picnic-api";

import type { RecipeItem } from "@/lib/core/types";

type RecipeSummary = PicnicClient.Types.recipe.RecipeSummary;

/** Map a picnic-api recipe tile to the web's RecipeItem. Safe for client components. */
export function mapRecipe(recipe: RecipeSummary): RecipeItem {
  return {
    id: recipe.id,
    name: recipe.name,
    imageId: recipe.imageId,
    cookingTimeMinutes: recipe.cookingTimeMinutes,
    subtitle: recipe.subtitle,
    tags: recipe.tags,
  };
}
