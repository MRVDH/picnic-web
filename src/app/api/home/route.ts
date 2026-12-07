import { NextRequest, NextResponse } from "next/server";

import type { HomeApiResponse } from "@/lib/cmf/cmf-page-types";
import { isApiAuthError } from "@/lib/core/api-error";
import { readAuthToken, readCountryCode } from "@/lib/core/auth";
import { buildPicnicClient } from "@/lib/core/picnic-client";
import type { ApiErrorResponse } from "@/lib/core/types";

/**
 * GET /api/home
 *
 * The home page as the app's "Ontdek" tab shows it (picnic-api's
 * app.getHomePage): the sections Picnic picks for the customer.
 */
export async function GET(
  request: NextRequest
): Promise<NextResponse<HomeApiResponse | ApiErrorResponse>> {
  const token = readAuthToken(request);

  if (!token) {
    return NextResponse.json(
      { error: "Authentication required", code: "TOKEN_EXPIRED" as const },
      { status: 401 }
    );
  }

  const countryCode = readCountryCode(request);

  try {
    const client = buildPicnicClient(token, countryCode);
    return NextResponse.json(await client.app.getHomePage());
  } catch (error) {
    if (isApiAuthError(error)) {
      return NextResponse.json(
        { error: "Your token has expired", code: "TOKEN_EXPIRED" as const },
        { status: 401 }
      );
    }

    const message = error instanceof Error ? error.message : "Unknown error occurred";
    console.error("[/api/home] Failed to load the home page:", message);

    return NextResponse.json(
      { error: "Failed to load the home page. Please try again later." },
      { status: 502 }
    );
  }
}
