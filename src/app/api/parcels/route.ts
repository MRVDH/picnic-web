import { NextRequest, NextResponse } from "next/server";

import { isApiAuthError } from "@/lib/core/api-error";
import { readAuthToken, readCountryCode } from "@/lib/core/auth";
import type { ParcelRegistrationResult, ParcelsApiResponse } from "@/lib/core/delivery-types";
import { buildPicnicClient, getFusionPage, isPicnicApiError } from "@/lib/core/picnic-client";
import { handlePicnicRoute, readJsonBody, requireText } from "@/lib/core/picnic-route";
import type { ApiErrorResponse } from "@/lib/core/types";
import { parseParcelsPage } from "@/lib/delivery/parse-parcels-page";

/** The app's Pakketservice page. */
const PARCELS_PAGE_ID = "parcels-overview-page-root";

/**
 * GET /api/parcels
 *
 * Returns the Pakketservice page (parcels-overview-page-root): its title,
 * subtitle, parcel sections and bottom action, with Picnic's localized texts.
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<ParcelsApiResponse | ApiErrorResponse>> {
  const token = readAuthToken(request);

  if (!token) {
    return NextResponse.json(
      { error: "Your token has expired", code: "TOKEN_EXPIRED" as const },
      { status: 401 }
    );
  }

  try {
    const client = buildPicnicClient(token, readCountryCode(request));
    const rawPage = await getFusionPage(client, PARCELS_PAGE_ID);

    return NextResponse.json(parseParcelsPage(rawPage));
  } catch (error) {
    if (isApiAuthError(error)) {
      return NextResponse.json(
        { error: "Your token has expired", code: "TOKEN_EXPIRED" as const },
        { status: 401 }
      );
    }

    const message = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("[/api/parcels] Failed:", message);

    return NextResponse.json(
      { error: "Failed to load parcels. Please try again later." },
      { status: 502 }
    );
  }
}

/** Picnic's error codes for a barcode it doesn't accept. */
const REJECTIONS: Record<string, ParcelRegistrationResult["result"]> = {
  PARCEL_BARCODE_REJECTED: "rejected",
  PARCEL_ALREADY_PICKED_UP: "picked_up",
  INVALID_BARCODE_SCANNED: "invalid",
};

/** POST /api/parcels: registers a parcel for the driver to take along. */
export function POST(request: NextRequest) {
  const options = { route: "/api/parcels", error: "Failed to register the parcel." };
  return handlePicnicRoute(request, options, async (client): Promise<ParcelRegistrationResult> => {
    const body = await readJsonBody(request);
    const barcode = requireText(body, "barcode").replace(/\s/g, "");
    const carrierId = requireText(body, "carrierId");
    try {
      await client.delivery.registerParcel(barcode, carrierId);
      return { result: "registered" };
    } catch (error) {
      const rejection = isPicnicApiError(error) && error.code ? REJECTIONS[error.code] : undefined;
      if (!rejection) throw error;
      return { result: rejection };
    }
  });
}
