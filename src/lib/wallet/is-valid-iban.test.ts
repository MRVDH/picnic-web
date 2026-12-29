import { describe, expect, it } from "vitest";

import { isValidIban } from "@/lib/wallet/is-valid-iban";

describe("isValidIban", () => {
  // The example IBANs of the IBAN registry.
  it.each(["NL91ABNA0417164300", "DE89 3704 0044 0532 0130 00", "fr1420041010050500013m02606"])(
    "accepts %s",
    (iban) => expect(isValidIban(iban)).toBe(true)
  );

  it.each(["", "NL91ABNA0417164301", "NL91", "hello world"])("rejects %j", (iban) =>
    expect(isValidIban(iban)).toBe(false)
  );
});
