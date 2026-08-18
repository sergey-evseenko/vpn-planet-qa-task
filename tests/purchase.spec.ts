import {
  englishUsdMethods,
  requiredPlans,
  uniqueTestEmail,
} from "../src/data/catalog";
import { expect, test } from "../src/fixtures/test";
import { submitAndCapturePaymentDestination } from "../src/utils/submitPayment";

for (const plan of requiredPlans) {
  for (const method of englishUsdMethods) {
    test(`EN/USD ${plan.label}: ${method.label} redirects to the payment provider @purchase`, async ({
      homePage,
      paymentMethodPage,
      page,
    }) => {
      await homePage.open();
      await homePage.expectEnglishStorefront();
      await homePage.startCheckout({
        plan,
        email: uniqueTestEmail(),
      });

      await paymentMethodPage.expectLoaded();
      await paymentMethodPage.selectPaymentMethod(method);
      await paymentMethodPage.acceptTerms();

      const destination = await submitAndCapturePaymentDestination(page, paymentMethodPage);

      expect(
        destination.failedOnSite,
        `Checkout failed on-site instead of opening ${method.label}: ${destination.url}`,
      ).toBe(false);
      expect(
        destination.reachedProvider,
        `Expected an external ${method.label} payment page, got ${destination.url}`,
      ).toBe(true);
      expect(destination.url).toMatch(method.providerUrlPattern);
    });
  }
}
