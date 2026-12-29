// Application-level type definitions for the Picnic web client.
// These are our own domain types, decoupled from the upstream picnic-api types.
import type PicnicClient from "picnic-api";

import type { CmfPage } from "@/lib/cmf/cmf-page-types";
import type { SelectedSlotData } from "@/lib/core/delivery-slot-types";
import type { RscPageModel } from "@/lib/rsc/rsc-page-types";

export type { SelectedSlotData } from "@/lib/core/delivery-slot-types";

// ─── Constants ───────────────────────────────────────────────────────────────

export const CENTS_DIVISOR = 100;

export const SUPPORTED_COUNTRY_CODES = ["NL", "DE", "FR"] as const;
export type CountryCode = (typeof SUPPORTED_COUNTRY_CODES)[number];
export const DEFAULT_COUNTRY_CODE: CountryCode = "NL";

/** Cookie name for the selected Picnic country. */
export const COUNTRY_COOKIE_NAME = "picnic_country";

/** Build the Picnic image CDN base URL for a given country. */
export function getImageCdnBase(countryCode: CountryCode): string {
  return `https://storefront-prod.${countryCode.toLowerCase()}.picnicinternational.com/static/images`;
}

/** Validate a raw string value as a CountryCode, falling back to the default. */
export function parseCountryCode(value: string | undefined): CountryCode {
  const upper = value?.toUpperCase();
  if (upper && (SUPPORTED_COUNTRY_CODES as readonly string[]).includes(upper)) {
    return upper as CountryCode;
  }
  return DEFAULT_COUNTRY_CODE;
}
export const DEFAULT_IMAGE_SIZE = "medium";
export const DEBOUNCE_DELAY_MS = 300;
export const MIN_SUGGESTION_LENGTH = 2;
export const SECTION_ID_PREFIX = "section";

/** Build a stable DOM id for a search result section by its index. */
export function buildSectionId(index: number): string {
  return `${SECTION_ID_PREFIX}-${index}`;
}

// ─── Badge / Label ───────────────────────────────────────────────────────────

export type BadgeVariant =
  | "promo"
  | "discount"
  | "size"
  | "freshness"
  | "availability"
  | "info"
  | "unit-price"
  | "bundle";

export type Badge = {
  text: string;
  variant: BadgeVariant;
  /** Hex background color from the API decorator, when provided. */
  backgroundColor?: string;
  /** Hex text color from the API decorator, when provided. */
  textColor?: string;
};

// ─── Highlight (colored subtext) ─────────────────────────────────────────────

export type Highlight = {
  /** The text to display (e.g. "Prijskampioen"). */
  text: string;
  /** Hex color for the text (e.g. "#B40117" for red). */
  color: string;
};

/**
 * Where the app renders a promotion pill:
 * - "inline": next to the price (member/"Family" discounts)
 * - "image": overlaid on the product photo (e.g. "20% korting" promos)
 */
export type PromoPlacement = "inline" | "image";

/** A decorative icon flanking the subtitle (e.g. a laurel leaf). */
export type SubtitleIcon = {
  /** Fallback CDN image ID for the icon (gated — load via the /api/image proxy). */
  imageId: string;
  /** Hex color the app tints the icon with (e.g. "#95710F"), or null. */
  color: string | null;
};

// ─── Product ─────────────────────────────────────────────────────────────────

/** The base unit of a comparison price: per kilogram, per litre or per piece. */
export type ComparisonUnit = "kg" | "l" | "piece";

/** The price per kilogram, litre or piece, to compare products of different package sizes. */
export type ComparisonPrice = {
  unit: ComparisonUnit;
  /** Cents per unit, e.g. 299 for €2.99/kg. */
  price: number;
  /** Cents per unit at the cheapest price tier, when buying more costs less per package. */
  lowestPrice: { price: number; fromQuantity: number } | null;
};

export type Product = {
  id: string;
  name: string;
  /** Prefix shown before the name in a distinct style (e.g. "Bio" in green). */
  namePrefix: string | null;
  /** Small subtitle above the product name (e.g. "D.O.P. Sarnese-Nocerino"). */
  subtitle: string | null;
  /** API-driven color for the subtitle text (e.g. "#95710F"), or null for default. */
  subtitleColor: string | null;
  /** Decorative icon shown before the subtitle text (e.g. a laurel leaf), or null. */
  subtitleLeadingIcon: SubtitleIcon | null;
  /** Decorative icon shown after the subtitle text (e.g. a laurel leaf), or null. */
  subtitleTrailingIcon: SubtitleIcon | null;
  /** Brand name shown below the product name (e.g. "Mutti"). */
  brand: string | null;
  /** Colored subtext like "Prijskampioen" shown in the brand/subtext row. */
  highlight: Highlight | null;
  /** Icon key for a flag shown next to the brand (e.g. "flagGermany"). */
  flagIconKey: string | null;
  /** Fallback image ID for the flag icon, from the CDN. */
  flagFallbackImageId: string | null;
  imageId: string;
  /** Current display price in cents. */
  displayPrice: number;
  /** Original price in cents when discounted, or null. */
  originalPrice: number | null;
  /**
   * API-driven color for the current price (e.g. green for a member/family
   * discount, red for a clearance markdown), or null to use the default
   * styling. Mirrors the color the mobile app renders the price in.
   */
  displayPriceColor: string | null;
  /** Human-readable unit/quantity string (e.g. "500 g", "6 x 300 ml"). */
  unitQuantity: string;
  /** The price per kg, litre or piece from picnic-api, or null when the package size has none. */
  comparisonPrice: ComparisonPrice | null;
  /** Maximum number of units a user can order. */
  maxCount: number;
  /** Bundle price ranges from the API, or null if no bundle. */
  priceRanges: BundleThreshold[] | null;
  /** Non-promotion labels/badges (size, freshness, info, …). */
  badges: Badge[];
  /** The discount/promotion pill, or null when not on promotion. */
  promoBadge: Badge | null;
  /** Where to render {@link promoBadge}: inline by the price, or on the image. */
  promoPlacement: PromoPlacement | null;
  /** Whether the product is currently unavailable. */
  isUnavailable: boolean;
  /** Reason for unavailability, if applicable. */
  unavailableReason: string | null;
};

// ─── Search ──────────────────────────────────────────────────────────────────

export type SearchSection = {
  /** Display text for the section header (e.g., "Cherrytomaten"); empty when the section has no header. */
  title: string;
  /** Products in this section, in API order. Always non-empty. */
  products: Product[];
};

export type SearchResult = {
  products: Product[];
  sections: SearchSection[];
  query: string;
};

export type SearchSuggestion = {
  id: string;
  suggestion: string;
};

// ─── API Response Shapes ─────────────────────────────────────────────────────

export type SearchApiResponse = {
  products: Product[];
  sections: SearchSection[];
  query: string;
};

export type SuggestionsApiResponse = {
  suggestions: SearchSuggestion[];
  query: string;
};

export type CategoryProductsApiResponse = {
  title: string | null;
  products: Product[];
  sections: SearchSection[];
  /**
   * Set when Picnic serves the page as React Server Components instead of a
   * Fusion page; render it with RscPageView. `products` and `sections` are empty then.
   */
  rscPage?: RscPageModel;
  /**
   * Set instead of `rscPage` when the RSC page is a CMF page (most theme
   * pages); render it with CmfPageView.
   */
  cmfPage?: CmfPage;
};

/**
 * What the search page shows before a search (GET /api/search/landing): a CMF page with
 * shortcuts and stores, or the category tree for accounts without that page.
 */
export type SearchLanding =
  | { format: "cmf"; page: CmfPage }
  | { format: "rsc"; page: RscPageModel };

/** A promotion on several products, shown as a card on the promotions page. */
export type PromotionGroupCard = {
  /** The promotion group id, for `/promotions/<id>`. */
  id: string;
  /** The name, e.g. "Alpro vers". */
  name: string;
  /** The line below the name, usually an example product, or null. */
  example: string | null;
  /** The promotion, e.g. "2 voor €3.99", or null. */
  label: string | null;
};

/** A section of the promotions page. It has products, promotion group cards, or both. */
export type PromotionsSection = {
  title: string;
  products: Product[];
  groups: PromotionGroupCard[];
};

export type PromotionsApiResponse = {
  sections: PromotionsSection[];
};

export type PromotionGroupApiResponse = {
  name: string;
  products: Product[];
};

/** An aisle of the favorites page. */
export type FavoritesAisle = {
  /** The aisle id, e.g. "DAIRY", for `/api/favorites/<id>`. */
  id: string;
  title: string;
  products: Product[];
  /** False when the page showed part of the aisle (or none of it); `/api/favorites/<id>` returns all of it. */
  complete: boolean;
};

export type FavoritesApiResponse = {
  aisles: FavoritesAisle[];
};

export type FavoritesAisleApiResponse = {
  products: Product[];
};

export type ApiErrorResponse = {
  error: string;
  code?: AuthErrorCode;
};

// ─── Product Detail ──────────────────────────────────────────────────────

/** A single allergen badge with its display color. */
export type AllergenBadge = {
  /** Allergen name (e.g. "Selderij", "Ei"). */
  text: string;
  /** Background hex color for the badge (e.g. "#1a9d63"). */
  backgroundColor: string;
  /** Text hex color for the badge (e.g. "#ffffff"). */
  textColor: string;
};

/** Categorized allergen data for a product. */
export type AllergenInfo = {
  /** Confirmed allergens (under "Bevat" heading). */
  confirmed: AllergenBadge[];
  /** "May contain" allergens (under "Bevat mogelijk" heading). */
  mayContain: AllergenBadge[];
};

/** A collapsible info section from the product detail accordion. */
export type ProductInfoSection = {
  /** Section header (e.g. "Ingrediënten", "Voedingswaarde"). */
  title: string;
  /** Section body as raw text (may contain markdown table syntax). */
  content: string;
};

/** An active promotion on a product. */
export type ProductPromotion = {
  /** Promotion identifier. */
  id: string;
  /** Human-readable promotion label (e.g. "1+1 gratis"). */
  label: string;
};

/** A bundle pricing option (buy-more-pay-less). */
export type BundleOption = {
  /** Selling unit ID for this bundle option. */
  id: string;
  /** Number of items in this bundle (1-indexed). */
  quantity: number;
  /** Price per unit in euro cents. */
  pricePerUnit: number;
  /** Product image ID for this bundle option. */
  imageId: string;
  /** Maximum cart quantity for this bundle. */
  maxCount: number;
};

/** A condensed product reference for slider displays. */
export type SliderProduct = {
  /** Selling unit ID. */
  id: string;
  /** Product name. */
  name: string;
  /** Product image ID. */
  imageId: string;
  /** Price in euro cents. */
  displayPrice: number;
  /** Unit quantity description (e.g. "6 x 330 ml"). */
  unitQuantity: string;
  /** The price per kg, litre or piece from picnic-api, or null when the package size has none. */
  comparisonPrice: ComparisonPrice | null;
  /** Maximum cart quantity. */
  maxCount: number;
  /** Deposit amount in cents, if applicable. */
  deposit?: number;
};

/** A label/badge displayed on the product detail page (e.g. "Biologisch", "50% korting"). */
export type ProductLabel = {
  /** Label text. */
  text: string;
  /** Text hex color (e.g. "#4B8505"). */
  textColor: string;
  /** Background hex color (e.g. "#fbd92b"). */
  backgroundColor: string;
};

/** A highlight item with optional icon and link. */
export type ProductHighlightItem = {
  /** Display text (may contain **bold** markdown). */
  text: string;
  /** PML icon key (e.g. "starsOutlined", "pin"). Null if no icon. */
  iconKey: string | null;
  /** Deep-link target for TOUCHABLE highlights. Null if not a link. */
  linkTarget: string | null;
};

/** A row in a structured nutrition table. */
export type NutritionRow = {
  /** Left label (e.g. "Energie", "Vet"). */
  label: string;
  /** Right value (e.g. "557 kJ /", "5,7g"). Null for header-only rows. */
  value: string | null;
  /** Whether this is a main category (HEADLINE2) vs sub-item (BODY2). */
  isCategory: boolean;
  /** Background color for zebra striping, or null. */
  backgroundColor: string | null;
  /** The number in `value` (e.g. 4.8 for "4,8g"), from picnic-api, or null. */
  amount: number | null;
  /** Whether less or more of the nutrient is the healthier choice, from picnic-api, or null. */
  preference: "lower" | "higher" | null;
};

/** Comprehensive product detail displayed on the product detail page. */
export type ProductDetail = {
  /** Selling unit ID (e.g. "s1001524"). */
  id: string;
  /** Product name. */
  name: string;
  /** Brand/producer name. Empty string if unavailable. */
  brand: string;
  /** Badges before the unit quantity, e.g. a size badge "XL". */
  quantityBadges: ProductLabel[];
  /** Unit quantity description (e.g. "6 x 300 ml"). */
  unitQuantity: string;
  /** Unit price description (e.g. "€4.81/l"). Null if not available. */
  unitPrice: string | null;
  /** The price per kg, litre or piece from picnic-api, or null when the package size has none. */
  comparisonPrice: ComparisonPrice | null;
  /** Tags after the unit price (e.g. "Diepvries"), with their color or null for the default. */
  tags: { text: string; color: string | null }[];
  /** Selling price in euro cents. */
  displayPrice: number;
  /** Original price in cents before discount, or null. */
  originalPrice: number | null;
  /**
   * API-driven color for the current price (e.g. green for a member/family
   * discount, red for a clearance markdown), or null to use the default
   * styling. Mirrors the color the mobile app renders the price in.
   */
  displayPriceColor: string | null;
  /** Maximum items that can be added to cart. */
  maxCount: number;
  /** Gallery image IDs. May be empty. */
  imageIds: string[];
  /** Product labels/badges (e.g. "Biologisch", "50% korting"). */
  labels: ProductLabel[];
  /** Product description text. Null if not available. */
  description: string | null;
  /** Highlight items with icons and optional links. May be empty. */
  highlights: ProductHighlightItem[];
  /** Categorized allergen data. */
  allergens: AllergenInfo;
  /** Collapsible accordion sections. May be empty. */
  infoSections: ProductInfoSection[];
  /** Active promotion, if any. */
  promotion: ProductPromotion | null;
  /** Bundle pricing options. May be empty. */
  bundles: BundleOption[];
  /** Alternative/similar products. May be empty. */
  similarProducts: SliderProduct[];
  /** Structured nutrition rows (extracted from Voedingswaarde). May be empty. */
  nutritionRows: NutritionRow[];
};

// ─── Cart ────────────────────────────────────────────────────────────────────

/** A recipe group extracted from the cart's basket_sections. */
export type CartRecipeGroup = {
  /** Recipe / selling-group ID. */
  id: string;
  /** Recipe name as returned by the Picnic API. */
  title: string;
  /** Recipe image ID for the CDN (path starting with "recipes/…"), or null. */
  imageId: string | null;
};

/** A single line item in the cart, derived from raw order line + article objects. */
export type CartItem = {
  /** Order line identifier. */
  id: string;
  /** Product/article identifier (used for product detail link). */
  productId: string;
  /** Product name. */
  name: string;
  /** Unit quantity string (e.g. "500 g"). */
  unitQuantity: string;
  /** Primary image ID (first in array, or empty string). */
  imageId: string;
  /** Current price in cents for the whole line, i.e. all of `quantity` (display_price from order line). */
  displayPrice: number;
  /** Original line price in cents when discounted, or null. */
  originalPrice: number | null;
  /** Quantity in cart (from QUANTITY decorator, default 1). */
  quantity: number;
  /** Maximum allowed quantity for this product (from API max_count). */
  maxCount: number;
  /** Decorator-derived badges (discount labels, freshness, base price, bundle). */
  badges: Badge[];
  /** Whether the item is currently unavailable. */
  isUnavailable: boolean;
  /** Short unavailability reason, or null. */
  unavailableExplanation: string | null;
  /** ID of the recipe group (selling group) this item belongs to, or null. */
  basketGroupId: string | null;
  /** The price of one package per kg, litre or piece, or null when the size has none. */
  comparisonPrice: ComparisonPrice | null;
};

/** A similar product that costs less per kg, litre or piece than a cart line. */
export type CheaperAlternative = {
  id: string;
  name: string;
  imageId: string;
  /** The price of one package in cents. */
  displayPrice: number;
  unitQuantity: string;
  maxCount: number;
  comparisonPrice: ComparisonPrice;
  /** How much less it costs per unit than the cart line, in cents. */
  savingPerUnit: number;
};

/** GET /api/product/[id]/alternatives. */
export type CheaperAlternativesResponse = {
  comparisonPrice: ComparisonPrice | null;
  alternatives: CheaperAlternative[];
};

/** A single deposit category entry in the deposit breakdown. */
export type DepositEntry = {
  /** Deposit category (e.g. "BAG", "DEFAULT"). */
  type: string;
  /** Price per unit in cents. */
  value: number;
  /** Number of deposit units. */
  count: number;
  /** Total deposit for this category in cents (value × count). */
  total: number;
};

/** A fee or credit line from the cart API (e.g. Picnic credit settlement). */
export type FeeEntry = {
  /** Fee type identifier from the API (e.g. "SALDO"). */
  type: string;
  /** Display label from the API (e.g. "Verrekening Picnic-tegoed"). */
  name: string;
  /** Amount in cents. Negative values represent deductions/credits. */
  amount: number;
};

/** Top-level display model returned by the /api/cart route. */
export type CartData = {
  /** All cart line items with decorator badges merged. */
  items: CartItem[];
  /** Total order price in cents (checkout_total_price, includes fees and deposits). */
  totalPrice: number;
  /** Total number of items in cart. */
  totalCount: number;
  /** Sum of per-line (price − display_price) savings in cents. */
  totalDiscount: number;
  /** Sum of all deposit entries in cents. */
  depositTotal: number;
  /** Per-type deposit breakdown. */
  depositBreakdown: DepositEntry[];
  /** Membership savings in cents (0 if none). */
  membershipSavings: number;
  /** Promotion savings in cents (total_savings, without the membership discount). */
  promoSavings: number;
  /** Fee/credit lines from the API (e.g. Picnic credit settlement). */
  fees: FeeEntry[];
  /** Minimum order value in cents for the selected delivery slot, or null. */
  minimumOrderValue: number | null;
  /** Selected delivery slot summary for the banner. Null when no slot data. */
  selectedSlot: SelectedSlotData | null;
  /** Pre-formatted banner text: prompt or formatted time window. */
  deliveryBannerText: string;
  /** Recipe groups from basket_sections; empty when no recipes are in the cart. */
  recipeGroups: CartRecipeGroup[];
};

/** A text from the basket footer page, with Picnic's color for it. */
export type CartFooterText = PicnicClient.Types.cart.CartFooterText;

/** A product tile in the basket's "Niets vergeten?" row. */
export type CartRecommendationTile = PicnicClient.Types.cart.CartRecommendationTile;

/** The app's basket footer (basket-footer-section-root): loyalty points and recommendations. */
export type CartFooterData = PicnicClient.Types.cart.CartFooter;

export type CartFooterApiResponse = CartFooterData;

/** Alias: the /api/cart route returns CartData directly. */
export type CartApiResponse = CartData;

// ─── Cart Mutations (PLP Cart Actions) ──────────────────────────────────────

/** Request body for adding or removing products from the cart via POST /api/cart. */
export type CartMutationRequest = {
  /** Selling unit ID (e.g. "s1013635"). */
  productId: string;
  /** Whether to add or remove units. */
  action: "add" | "remove";
  /** Number of units to add or remove (typically 1). */
  count: number;
};

// ─── Bundle Progress (PLP Cart Actions) ─────────────────────────────────────

/** A single tier in a bundle pricing scheme. */
export type BundleThreshold = {
  /** Number of units needed to unlock this tier. */
  quantity: number;
  /** Price per unit in cents at this tier. */
  pricePerUnit: number;
};

/** Bundle discount progress for a single product. */
export type BundleProgress = {
  /** The product this bundle applies to. */
  productId: string;
  /** Ordered list of bundle tiers (ascending by quantity). */
  thresholds: BundleThreshold[];
  /** Current quantity in cart. */
  currentQuantity: number;
};

// ─── Cookbook / Recipes ──────────────────────────────────────────────────────

export type RecipeItem = {
  id: string;
  name: string;
  imageId: string | null;
  cookingTimeMinutes: number | null;
  /** The line below the name, e.g. "met paratha". */
  subtitle?: string | null;
  /** The tags below the name, e.g. "20 min" and "Vegan"; shown instead of the cooking time. */
  tags?: string[];
};

export type RecipeCategory = {
  id: string;
  name: string;
  count?: number;
};

export type CookbookApiResponse = {
  categories: RecipeCategory[];
  recipes: RecipeItem[];
};

export type RecipeIngredient = {
  /** selling_unit_id — used for cart mutations */
  id: string;
  /** selling_group_component_id — identifies the ingredient slot, not the product */
  ingredientId: string | null;
  name: string;
  imageId: string | null;
  /** Price in cents */
  displayPrice: number;
  /** Package size description, e.g. "500 g" */
  unitQuantity: string;
  maxCount: number;
  /** Number of packages the recipe needs (for default portion count) */
  quantity: number;
  /** True for staples the user likely already has (salt, oil, spices) */
  isCondiment: boolean;
  /** The amount the recipe needs as the ingredient tile shows it, e.g. "(100 g nodig)" */
  recipeQuantityText: string | null;
  /** Original (crossed-out) price in cents for regular sale products, or null */
  originalPrice: number | null;
  /** Buy-more-pay-less tiers, or null if no bundle deal */
  priceRanges: BundleThreshold[] | null;
  isUnavailable: boolean;
  /** Reason text shown instead of a price, e.g. "Morgen niet op voorraad" */
  unavailableReason: string | null;
};

export type RecipeDetail = {
  id: string;
  name: string;
  imageId: string | null;
  cookingTimeMinutes: number | null;
  /** Default serving size this recipe is written for */
  portions: number;
  ingredients: RecipeIngredient[];
  /** Step-by-step instructions; empty when not available in the API response */
  steps: string[];
  /** Warning shown by Picnic when portions exceed what the recipe steps cover, e.g. "Achtung: ..." */
  stepsPortionWarning: string | null;
  /** Per-serving nutrition extracted from the recipe page; empty when unavailable */
  recipeNutritionRows: NutritionRow[];
  /** Allergen names aggregated across all ingredients, extracted from the recipe page */
  allergens: AllergenInfo;
};

export type RecipeDetailApiResponse = RecipeDetail;

export type IngredientAlternative = {
  /** selling_unit_id */
  id: string;
  name: string;
  brand: string | null;
  imageId: string | null;
  /** Price in cents; 0 when the product is unavailable and shows no price */
  displayPrice: number;
  /** Strikethrough price in cents, or null when not discounted */
  originalPrice: number | null;
  /** Promotion badge text, e.g. "jetzt 2.29€" */
  promotionLabel: string | null;
  /** Package size as shown on the tile, e.g. "500g" */
  unitQuantity: string;
  /** Trailing tile labels such as "Vegan" or "Tiefkühl" */
  tags: string[];
  isUnavailable: boolean;
  /** Reason text shown instead of a price, e.g. "Produkt nicht mehr lieferbar" */
  unavailableReason: string | null;
};

export type IngredientAlternativeGroup = {
  title: string;
  /** Suggestions rather than the ingredient's own variants */
  isSuggestion: boolean;
  alternatives: IngredientAlternative[];
};

export type IngredientEditData = {
  ingredientId: string;
  /** e.g. "125 g nach dem Originalrezept"; empty when the page omits it */
  subtitle: string;
  groups: IngredientAlternativeGroup[];
  /** selling_unit_id -> quantity, as currently saved on the account */
  selected: Record<string, number>;
};

export type IngredientEditApiResponse = IngredientEditData;

/** Recipe IDs the user has saved on their Picnic account. */
export type SavedRecipesApiResponse = {
  recipeIds: string[];
};

// ─── Meal Plan ───────────────────────────────────────────────────────────────

/**
 * One recipe combination returned by the waste-minimizing search, scored by
 * how many packages buying the combination together saves versus buying for
 * each recipe separately.
 */
export type MealPlanCombination = {
  recipeIds: string[];
  /** Packages saved by consolidating shared ingredients across this combination. */
  packagesSaved: number;
  /** Best-effort total price in cents (owner-assigned unit prices; not a checkout total). */
  totalPriceCents: number;
};

/** One consolidated shopping-list line, after merging an ingredient across all plan recipes. */
export type MealPlanShoppingItem = {
  /**
   * The owner recipe's selling_group_component_id, sent as the
   * selling_group_component_id when adding to cart. Falls back to the
   * selling_unit_id when the recipe page exposes no slot id.
   */
  ingredientId: string;
  /** Grouping key and cart product id: the selling_unit_id the owner recipe uses. */
  ownerSellingUnitId: string;
  name: string;
  imageId: string | null;
  /**
   * Packages to actually buy: each recipe's fractional need (derived from the
   * ingredient tile's "(125 g benötigt)" against its "500g" package) summed
   * first, then rounded up once.
   */
  packagesNeeded: number;
  /** Price per package in cents, from the owner recipe's ingredient entry. */
  unitPriceCents: number;
  /** Recipe id whose cart line carries this item; other recipes sharing it omit it. */
  ownerRecipeId: string;
  /** Every recipe id in the plan that uses this ingredient; length 1 = not shared. */
  usedInRecipeIds: string[];
};

/** An ingredient of the plan that can't be ordered; it isn't bought and doesn't count in the total. */
export type MealPlanUnavailableItem = {
  /** The selling_unit_id of the unavailable product. */
  id: string;
  name: string;
  imageId: string | null;
  /** Picnic's reason, e.g. "Morgen niet op voorraad" */
  unavailableReason: string | null;
  /** Every recipe id in the plan that uses this ingredient; the first one lists it. */
  usedInRecipeIds: string[];
};

export type MealPlanSearchRequest = {
  /** Recipe ids to search within, already capped client-side (see MEAL_PLAN_MAX_CANDIDATES). */
  candidateIds: string[];
  /** Already-confirmed recipe ids to keep; scored against, never replaced. */
  fixedIds: string[];
  /** How many new recipes to pick (days − fixedIds.length). */
  slots: number;
  people: number;
};

export type MealPlanSearchResponse = {
  combinations: MealPlanCombination[];
};

export type MealPlanShoppingListRequest = {
  recipeIds: string[];
  people: number;
};

export type MealPlanShoppingListResponse = {
  recipes: { id: string; name: string; imageId: string | null }[];
  items: MealPlanShoppingItem[];
  unavailableItems: MealPlanUnavailableItem[];
  totalPriceCents: number;
  packagesSaved: number;
};

// ─── Auth ────────────────────────────────────────────────────────────────────

/** Error codes returned by API routes for auth-related failures. */
export type AuthErrorCode =
  | "TOKEN_EXPIRED"
  | "TOKEN_INVALID"
  | "API_UNREACHABLE"
  /** Blocked by the edge in front of the API after too many requests; clears on its own. */
  | "RATE_LIMITED";

/** Response shape from the /api/auth/login route. */
export type AuthApiResponse =
  | { success: true }
  | { success: false; error: string }
  | { success: false; error: "2FA_REQUIRED"; partialToken: string };
