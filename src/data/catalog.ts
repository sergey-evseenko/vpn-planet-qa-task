export const plans = {
  twoDays: { offerId: "2_days", label: "2 days", qaId: "qa-radio-offer-2-days" },
  monthly: { offerId: "1_month", label: "1 month", qaId: "qa-radio-offer-1-month" },
  yearly: { offerId: "1_year", label: "1 year", qaId: "qa-radio-offer-1-year" },
} as const;

export type Plan = (typeof plans)[keyof typeof plans];
export type SubscriptionPlan = typeof plans.monthly | typeof plans.yearly;

export const requiredPlans: SubscriptionPlan[] = [plans.monthly, plans.yearly];

export const paymentMethods = {
  stripe: {
    gateway: "stripe",
    qaId: "qa-radio-gateway-stripe",
    label: "Credit Card",
    providerUrlPattern: /stripe\.com/i,
  },
  crypto: {
    gateway: "crypto",
    qaId: "qa-radio-gateway-crypto",
    label: "Cryptocurrency",
    providerUrlPattern: /crypto|cryptomus|heleket|nowpayments|coinpayments|oxapay/i,
  },
} as const;

export type PaymentMethod = (typeof paymentMethods)[keyof typeof paymentMethods];

export const englishUsdMethods: PaymentMethod[] = [
  paymentMethods.stripe,
  paymentMethods.crypto,
];

export function uniqueTestEmail(): string {
  return `sdet.purchase.${Date.now()}.${Math.random().toString(36).slice(2, 8)}@gmail.com`;
}
