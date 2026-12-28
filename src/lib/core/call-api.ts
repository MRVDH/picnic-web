import { TOKEN_EXPIRED_REDIRECT } from "@/lib/core/constants";
import type { ApiErrorResponse } from "@/lib/core/types";

/**
 * Calls a same-origin `/api/*` route from an event handler and returns its answer. An expired
 * token sends the user to the login page; any other error is thrown. `body` is sent as JSON,
 * unless it is a FormData.
 */
export async function callApi<T = unknown>(
  url: string,
  method: "GET" | "POST" | "PUT" | "DELETE" = "GET",
  body?: object
): Promise<T> {
  const isForm = body instanceof FormData;
  const res = await fetch(url, {
    method,
    ...(body && !isForm && { headers: { "Content-Type": "application/json" } }),
    ...(body && { body: isForm ? body : JSON.stringify(body) }),
  });
  const data = (await res.json()) as T & Partial<ApiErrorResponse>;
  if (data.code === "TOKEN_EXPIRED") window.location.href = TOKEN_EXPIRED_REDIRECT;
  if (!res.ok || data.error) throw new Error(data.error ?? `Request failed: ${res.status}`);
  return data;
}
