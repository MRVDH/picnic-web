import type { NextRequest } from "next/server";

import { getRscPageContent } from "@/lib/core/picnic-client";
import { handlePicnicRoute } from "@/lib/core/picnic-route";
import type { SearchLanding } from "@/lib/core/types";

/** What the search tab shows for accounts without a landing page. */
const CATEGORY_TREE_PAGE_ID = "category-tree-root";

const OPTIONS = { route: "/api/search/landing", error: "Failed to load the search page." };

/** GET: what the app's search tab shows before a search, else the category tree. */
export function GET(request: NextRequest) {
  return handlePicnicRoute(request, OPTIONS, async (client): Promise<SearchLanding> => {
    const cmfPage = await client.catalog.getSearchLanding();
    if (cmfPage) return { format: "cmf", page: cmfPage };
    return { format: "rsc", page: await getRscPageContent(client, CATEGORY_TREE_PAGE_ID) };
  });
}
