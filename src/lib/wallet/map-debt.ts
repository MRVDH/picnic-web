import type PicnicClient from "picnic-api";

import type { CountryCode } from "@/lib/core/types";
import type { DebtData } from "@/lib/core/wallet-types";

type DeliveryDebt = PicnicClient.Types.payment.RawDeliveryDebt;

const LOCALES: Record<CountryCode, string> = { NL: "nl-NL", DE: "de-DE", FR: "fr-FR" };

export function mapDebt(debt: DeliveryDebt, countryCode: CountryCode): DebtData {
  const [transaction, ...others] = debt.transactions_in_debt ?? [];
  return {
    deliveryId: debt.delivery_id,
    dateText: new Date(debt.delivery_date).toLocaleDateString(LOCALES[countryCode], {
      day: "numeric",
      month: "long",
      timeZone: "Europe/Amsterdam",
    }),
    amount: debt.amount_in_cents,
    isDirectDebit: others.length === 0 && transaction?.transaction_method === "DIRECT_DEBIT",
    isPending: (debt.pending_transactions ?? []).length > 0,
  };
}
