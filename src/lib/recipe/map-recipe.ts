import type PicnicClient from "picnic-api";

import type { RecipeItem } from "@/lib/core/types";

/** A recipe tile from picnic-api: a recipe list's `RecipeSummary` or a search result's `SearchRecipe`. */
type RecipeTile = Omit<PicnicClient.Types.recipe.RecipeSummary, "imageType">;

/** Map a picnic-api recipe tile to the web's RecipeItem. Safe for client components. */
export function mapRecipe(recipe: RecipeTile): RecipeItem {
  return {
    id: recipe.id,
    name: recipe.name,
    imageId: recipe.imageId,
    cookingTimeMinutes: recipe.cookingTimeMinutes,
    subtitle: recipe.subtitle,
    tags: recipe.tags,
  };
}
