import { type NextRequest, NextResponse } from "next/server";

import { buildPicnicClientAnonymous } from "@/lib/core/picnic-client";
import { BadRequestError, readJsonBody, requireText } from "@/lib/core/picnic-route";
import { parseCountryCode } from "@/lib/core/types";

/** POST: has Picnic email a link to set a new password. */
export async function POST(request: NextRequest) {
  try {
    const body = await readJsonBody(request);
    const client = buildPicnicClientAnonymous(parseCountryCode(String(body.countryCode)));
    await client.auth.requestPasswordReset(requireText(body, "email"));
    return NextResponse.json({ success: true });
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    console.error(
      "[/api/auth/forgot-password] Failed:",
      error instanceof Error ? error.message : "Unknown error"
    );
    return NextResponse.json({ error: "Failed to request a new password." }, { status: 502 });
  }
}
