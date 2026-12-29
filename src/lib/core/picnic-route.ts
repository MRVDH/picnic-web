import { type NextRequest, NextResponse } from "next/server";

import { isApiAuthError } from "@/lib/core/api-error";
import { readAuthToken, readCountryCode } from "@/lib/core/auth";
import { type PicnicClientInstance, buildPicnicClient } from "@/lib/core/picnic-client";
import type { ApiErrorResponse, CountryCode } from "@/lib/core/types";

/** Thrown by a route's handler when the request itself is wrong; answered with a 400. */
export class BadRequestError extends Error {}

type PicnicRouteOptions = {
  /** The route's path, for the log. */
  route: string;
  /** What the client gets when Picnic fails. */
  error: string;
};

/**
 * Runs an API route that needs a signed-in user, following the API route contract: 401 with
 * TOKEN_EXPIRED without a valid token, 400 for a BadRequestError and 502 for any other failure.
 * A handler that returns nothing answers `{ success: true }`.
 */
export async function handlePicnicRoute<T extends object | void>(
  request: NextRequest,
  { route, error: errorMessage }: PicnicRouteOptions,
  handler: (client: PicnicClientInstance, countryCode: CountryCode) => Promise<T>
): Promise<NextResponse<T | { success: true } | ApiErrorResponse>> {
  const token = readAuthToken(request);
  if (!token) return tokenExpired();

  try {
    const countryCode = readCountryCode(request);
    const result = await handler(buildPicnicClient(token, countryCode), countryCode);
    return NextResponse.json(result ?? { success: true as const });
  } catch (error) {
    if (error instanceof BadRequestError) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    if (isApiAuthError(error)) return tokenExpired();

    console.error(`[${route}] Failed:`, error instanceof Error ? error.message : "Unknown error");
    return NextResponse.json({ error: errorMessage }, { status: 502 });
  }
}

function tokenExpired() {
  return NextResponse.json(
    { error: "Your token has expired", code: "TOKEN_EXPIRED" as const },
    { status: 401 }
  );
}

/** Reads a JSON body that must be an object. */
export async function readJsonBody(request: NextRequest): Promise<Record<string, unknown>> {
  const body: unknown = await request.json().catch(() => null);
  if (typeof body !== "object" || body === null) throw new BadRequestError("Invalid request body");
  return body as Record<string, unknown>;
}

/** Reads a required, non-empty text from a body. */
export function requireText(body: Record<string, unknown>, key: string): string {
  const value = body[key];
  if (typeof value !== "string" || value.trim() === "") {
    throw new BadRequestError(`${key} is required`);
  }
  return value.trim();
}
