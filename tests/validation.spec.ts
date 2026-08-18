import { plans, uniqueTestEmail } from "../src/data/catalog";
import { expect, test } from "../src/fixtures/test";

test.describe("Checkout validation @validation", () => {
  test("step 1 rejects an empty email and stays on the storefront", async ({ homePage, page }) => {
    await homePage.open();
    await homePage.selectPlan(plans.monthly);
    await homePage.payButton.click();

    await expect(page).not.toHaveURL(/\/payment\//);
    await expect(homePage.emailInput).toHaveClass(/error/);
  });

  test("step 1 rejects an invalid email", async ({ homePage, page }) => {
    await homePage.open();
    await homePage.selectPlan(plans.yearly);
    await homePage.fillEmail("not-an-email");
    await homePage.payButton.click();

    await expect(page).not.toHaveURL(/\/payment\//);
    await expect(homePage.emailInput).toHaveClass(/error/);
  });

  test("step 2 does not leave the method picker without accepted terms", async ({
    homePage,
    paymentMethodPage,
    page,
  }) => {
    await homePage.open();
    await homePage.startCheckout({
      plan: plans.monthly,
      email: uniqueTestEmail(),
    });
    await paymentMethodPage.expectLoaded();
    await paymentMethodPage.submit();

    await expect(page).toHaveURL(/\/payment\//);
    await expect(paymentMethodPage.heading).toBeVisible();
    await expect(paymentMethodPage.termsCheckbox).toHaveJSProperty("validity.valueMissing", true);
  });
});
