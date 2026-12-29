import type { NextRequest } from "next/server";

import type { ParcelCarriersData } from "@/lib/core/delivery-types";
import { getFusionPage } from "@/lib/core/picnic-client";
import { handlePicnicRoute } from "@/lib/core/picnic-route";
import {
  CARRIERS_PAGE_ID,
  parseCarrierId,
  parseCarriersPage,
} from "@/lib/delivery/parse-parcels-page";

const OPTIONS = { route: "/api/parcels/carriers", error: "Failed to load the carriers." };

/** GET: the carriers a parcel can go with. Each carrier's id is on the page its card opens. */
export function GET(request: NextRequest) {
  return handlePicnicRoute(request, OPTIONS, async (client): Promise<ParcelCarriersData> => {
    const { title, carriers } = parseCarriersPage(await getFusionPage(client, CARRIERS_PAGE_ID));
    const withIds = await Promise.all(
      carriers.map(async ({ pageId, ...carrier }) => {
        const id = parseCarrierId(await getFusionPage(client, pageId));
        return id ? [{ ...carrier, id }] : [];
      })
    );
    return { title, carriers: withIds.flat() };
  });
}
