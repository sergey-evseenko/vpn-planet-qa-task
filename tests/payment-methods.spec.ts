import { englishUsdMethods, plans, uniqueTestEmail } from "../src/data/catalog";
import { expect, test } from "../src/fixtures/test";

test.describe("Payment method catalog @methods", () => {
  test("monthly USD checkout exposes Credit Card and Cryptocurrency", async ({
    homePage,
    paymentMethodPage,
  }) => {
    await homePage.open();
    await homePage.startCheckout({
      plan: plans.monthly,
      email: uniqueTestEmail(),
    });
    await paymentMethodPage.expectLoaded();

    const gateways = await paymentMethodPage.listVisibleGateways();
    const enabled = gateways.filter((item) => item.enabled).map((item) => item.gateway);

    expect(enabled.sort()).toEqual(["crypto", "stripe"].sort());

    for (const method of englishUsdMethods) {
      await expect(paymentMethodPage.gatewayRadio(method)).toBeAttached();
      await expect(paymentMethodPage.gatewayLabel(method)).toBeVisible();
      await expect(paymentMethodPage.gatewayLabel(method)).toContainText(method.label);
    }
  });

  test("yearly USD checkout exposes the same enabled methods as monthly", async ({
    homePage,
    paymentMethodPage,
  }) => {
    await homePage.open();
    await homePage.startCheckout({
      plan: plans.yearly,
      email: uniqueTestEmail(),
    });
    await paymentMethodPage.expectLoaded();

    const enabled = (await paymentMethodPage.listVisibleGateways())
      .filter((item) => item.enabled)
      .map((item) => item.gateway);

    expect(enabled.sort()).toEqual(["crypto", "stripe"].sort());
  });

  test("2-day plan keeps crypto unavailable", async ({ homePage, paymentMethodPage, page }) => {
    await homePage.open();
    await homePage.startCheckout({
      plan: plans.twoDays,
      email: uniqueTestEmail(),
    });
    await paymentMethodPage.expectLoaded();

    const crypto = (await paymentMethodPage.listVisibleGateways()).find(
      (item) => item.gateway === "crypto",
    );

    expect(crypto, "Cryptocurrency option should still be rendered").toBeTruthy();
    expect(crypto?.enabled, "Cryptocurrency must stay disabled on the 2-day plan").toBe(false);

    const disabledCrypto = page.locator(".order-payment__methods--disabled .ppg__modal-label--disabled");
    await disabledCrypto.click({ force: true });
    await expect(page.getByText(/only available for tariff plans/i)).toBeVisible();
  });
});
