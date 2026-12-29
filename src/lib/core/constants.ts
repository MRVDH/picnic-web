/** Redirect URL used when a Picnic auth token has expired. */
export const TOKEN_EXPIRED_REDIRECT = "/login?expired=true";

/** Error message string used to signal a token-expired condition. */
export const TOKEN_EXPIRED_MESSAGE = "TOKEN_EXPIRED";

/** Application name displayed in browser tab titles. */
export const APP_NAME = "Picnic Web";

/** Separator between page context and app name in titles. */
export const TITLE_SEPARATOR = " - ";

/** Maximum character length for page context before truncation. */
export const MAX_TITLE_CONTEXT_LENGTH = 60;

/** sessionStorage key for checkout payment session (order + transaction ids). */
export const CHECKOUT_STORAGE_KEY = "picnic_checkout_session";

/** sessionStorage key for the checkout that was started but not paid yet, to resume it. */
export const STARTED_CHECKOUT_STORAGE_KEY = "picnic_started_checkout";

/** sessionStorage key for the transaction id of a debt's payment, while the user is paying. */
export const DEBT_PAYMENT_STORAGE_KEY = "picnic_debt_payment";

/**
 * Max recipes fetched per meal-plan search call. Keeps the lightweight
 * per-candidate page fetch fast and avoids hammering the Picnic API; the
 * combination search's exhaustive/greedy split handles pools this size fine.
 */
export const MEAL_PLAN_MAX_CANDIDATES = 40;

/** The day and people counts a meal plan can have (the cookbook's number inputs). */
export const MEAL_PLAN_MAX_DAYS = 30;
export const MEAL_PLAN_MAX_PEOPLE = 12;

/**
 * Upstream fan-out caps: recipes fetched at a time by the meal-plan search and
 * by the shopping list. A recipe can add a product page for each ingredient
 * whose tile has no name.
 */
export const RECIPE_PAGE_CONCURRENCY = 5;
export const MEAL_PLAN_RECIPE_CONCURRENCY = 3;
