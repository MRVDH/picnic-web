import type { NextRequest } from "next/server";

import { isPicnicApiError } from "@/lib/core/picnic-client";
import { handlePicnicRoute, readJsonBody, requireText } from "@/lib/core/picnic-route";

const ROUTE = "/api/user/email";

/** GET: the email address of the account. */
export function GET(request: NextRequest) {
  const options = { route: ROUTE, error: "Failed to load the email address." };
  return handlePicnicRoute(request, options, async (client) => ({
    email: (await client.user.getUser()).contact_email,
  }));
}

/** PUT: changes the email address; the user confirms it with their password. */
export function PUT(request: NextRequest) {
  const options = { route: ROUTE, error: "Failed to change the email address." };
  return handlePicnicRoute(request, options, async (client) => {
    const body = await readJsonBody(request);
    const newEmail = requireText(body, "newEmail");
    requireText(body, "password");
    const { contact_email: email } = await client.user.getUser();
    try {
      await client.auth.changeEmail({ email, newEmail, password: String(body.password) });
      return { wrongPassword: false };
    } catch (error) {
      // The token just worked for getUser, so a 401 here is about the password.
      if (isPicnicApiError(error) && error.status === 401) return { wrongPassword: true };
      throw error;
    }
  });
}
