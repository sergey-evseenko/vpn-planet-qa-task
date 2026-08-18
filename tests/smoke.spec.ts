import { plans } from "../src/data/catalog";
import { expect, test } from "../src/fixtures/test";

test.describe("Storefront smoke @smoke", () => {
  test("English homepage renders the purchase widget", async ({ homePage, page }) => {
    await homePage.open();
    await homePage.expectEnglishStorefront();
    await expect(page).toHaveTitle(/personal vpn/i);
    await expect(homePage.payButton).toBeEnabled();
  });

  test("currency switch updates plan prices", async ({ homePage }) => {
    await homePage.open();
    await expect(homePage.planPrice(plans.monthly)).toContainText("$");

    await homePage.selectCurrency("EUR");
    await expect(homePage.planPrice(plans.monthly)).toContainText("€");

    await homePage.selectCurrency("RUB");
    await expect(homePage.planPrice(plans.monthly)).toContainText("₽");
  });
});
