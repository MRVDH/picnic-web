// Maps picnic-api's checkout responses to the web's checkout types.
import type PicnicClient from "picnic-api";

import type { CheckoutStartData, PaymentProfileData } from "@/lib/core/checkout-types";

type CheckoutStartResult = PicnicClient.Types.checkout.RawCheckoutStartResult;
type PaymentProfile = PicnicClient.Types.payment.RawPaymentProfile;

/** The methods that need no more than a click or an IBAN. Cards go through a separate card vault. */
const ADDABLE_PAYMENT_METHODS = new Set(["IDEAL", "WERO", "PAY_BY_BANK", "DIRECT_DEBIT"]);

export function mapCheckoutStart(result: CheckoutStartResult): CheckoutStartData {
  return {
    orderId: result.order_id,
    totalPrice: result.total_price,
    totalCount: result.total_count,
    totalDeposit: result.total_deposit,
    totalSavings: result.total_savings,
    transactionExpiry: result.transaction_expiry,
    coupon: result.coupon_code
      ? {
          code: result.coupon_code.code,
          valid: result.coupon_code.valid,
          savings: result.coupon_code.savings ?? 0,
        }
      : null,
  };
}

export function mapPaymentProfile(profile: PaymentProfile): PaymentProfileData {
  return {
    preferredPaymentOptionId: profile.preferred_payment_option_id,
    storedOptions: (profile.stored_payment_options ?? []).map((option) => ({
      id: option.id,
      displayName: option.display_name,
      account: option.account || null,
      paymentMethod: option.payment_method,
      iconUrl: option.icon_url,
    })),
    addableMethods: (profile.payment_methods ?? [])
      .filter(
        (method) =>
          method.visibility === "SHOWN" && ADDABLE_PAYMENT_METHODS.has(method.payment_method)
      )
      .map((method) => ({
        paymentMethod: method.payment_method,
        displayName: method.display_name,
        iconUrl: method.icon_url,
        // The app stores a method with its first brand.
        brand: method.brands[0]?.brand ?? null,
      })),
  };
}
