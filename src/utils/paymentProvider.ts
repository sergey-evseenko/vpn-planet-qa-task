/**
 * Payment providers used by Personal VPN. Tests stop on these origins
 * and never complete a charge.
 */
const PROVIDER_HOST_SNIPPETS = [
  "stripe.com",
  "checkout.stripe.com",
  "cryptomus.com",
  "pay.cryptomus.com",
  "heleket.com",
  "nowpayments.io",
  "coinpayments.net",
  "oxapay.com",
  "plisio.net",
  "freekassa",
  "fk.life",
  "payselection",
  "yookassa",
  "1payment",
];

export function isExternalPaymentProvider(url: string): boolean {
  let hostname = "";
  try {
    hostname = new URL(url).hostname.toLowerCase();
  } catch {
    return false;
  }

  if (hostname.endsWith("freevpnplanet.com") || hostname.endsWith("planetvpnarab.com")) {
    return false;
  }

  return PROVIDER_HOST_SNIPPETS.some((snippet) => hostname.includes(snippet));
}

export function isFailedPaymentUrl(url: string): boolean {
  return /\/payment\/failed\/?/i.test(url);
}
