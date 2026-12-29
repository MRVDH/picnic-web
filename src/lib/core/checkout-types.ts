export type CheckoutStartData = {
  orderId: string;
  totalPrice: number;
  totalCount: number;
  totalDeposit: number;
  totalSavings: number;
  transactionExpiry: string;
  /** The coupon code on the order; `savings` is in cents. */
  coupon: { code: string; valid: boolean; savings: number } | null;
};

export type CheckoutIssueData = {
  code: string;
  title: string;
  message: string;
  resolveKey: string;
  blocking: boolean;
  issueType: string;
  requiresAgeVerification: boolean;
};

export type CheckoutPaymentData = {
  paymentId: string;
  transactionId: string;
  redirectUrl: string;
};

export type CheckoutStatusData = {
  checkoutStatus: string;
};

export type PaymentProfileData = {
  preferredPaymentOptionId: string;
  storedOptions: {
    id: string;
    displayName: string;
    account: string | null;
    paymentMethod: string;
    iconUrl: string;
  }[];
  /** The payment methods the user can add on the web. */
  addableMethods: PaymentMethodData[];
};

export type PaymentMethodData = {
  paymentMethod: string;
  displayName: string;
  iconUrl: string;
  /** Picnic's id of the bank or scheme to store it with, for methods that have them. */
  brand: string | null;
};

export type CheckoutStartApiResponse = CheckoutStartData;
export type CheckoutIssueApiResponse = { issue: CheckoutIssueData };
export type CheckoutPaymentApiResponse = CheckoutPaymentData;
export type CheckoutStatusApiResponse = CheckoutStatusData;
export type PaymentProfileApiResponse = PaymentProfileData;
