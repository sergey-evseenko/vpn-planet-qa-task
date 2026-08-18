import type { Page } from "@playwright/test";
import { PaymentMethodPage } from "../pages/PaymentMethodPage";
import { isExternalPaymentProvider, isFailedPaymentUrl } from "./paymentProvider";

export type PaymentDestination = {
  url: string;
  reachedProvider: boolean;
  failedOnSite: boolean;
};

export async function submitAndCapturePaymentDestination(
  page: Page,
  paymentMethodPage: PaymentMethodPage,
): Promise<PaymentDestination> {
  const isTerminal = (url: URL | string) => {
    const value = url.toString();
    return isExternalPaymentProvider(value) || isFailedPaymentUrl(value);
  };

  const popupPromise = page.waitForEvent("popup", { timeout: 40_000 }).catch(() => null);
  const sameTabPromise = page.waitForURL(isTerminal, { timeout: 40_000 }).then(() => page);

  await paymentMethodPage.submit();

  const winner = await Promise.race([
    popupPromise.then((popup) => popup),
    sameTabPromise,
  ]);

  const target = winner ?? page;
  if (!isTerminal(target.url())) {
    await target.waitForURL(isTerminal, { timeout: 20_000 });
  }

  const url = target.url();
  return {
    url,
    reachedProvider: isExternalPaymentProvider(url),
    failedOnSite: isFailedPaymentUrl(url),
  };
}
