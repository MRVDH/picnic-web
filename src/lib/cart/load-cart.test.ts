import { afterEach, describe, expect, it, vi } from "vitest";

import { loadCart } from "@/lib/cart/load-cart";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("loadCart", () => {
  it("shares a load in flight and sends a new request once it has settled", async () => {
    const fetchMock = vi.fn(async () => Response.json({ totalPrice: 250, totalCount: 1 }));
    vi.stubGlobal("fetch", fetchMock);

    const [first, second] = await Promise.all([loadCart(), loadCart()]);
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(second).toBe(first);

    await loadCart();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("lets the next call retry after a failed load", async () => {
    const fetchMock = vi
      .fn()
      .mockRejectedValueOnce(new TypeError("Failed to fetch"))
      .mockResolvedValueOnce(Response.json({ totalPrice: 0, totalCount: 0 }));
    vi.stubGlobal("fetch", fetchMock);

    await expect(loadCart()).rejects.toThrow("Failed to fetch");
    await expect(loadCart()).resolves.toEqual({ totalPrice: 0, totalCount: 0 });
  });
});
