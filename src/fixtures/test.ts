import { test as base } from "@playwright/test";
import { HomePage } from "../pages/HomePage";
import { PaymentMethodPage } from "../pages/PaymentMethodPage";

type Pages = {
  homePage: HomePage;
  paymentMethodPage: PaymentMethodPage;
};

export const test = base.extend<Pages>({
  page: async ({ page }, use) => {
    await page.route("**/*", async (route) => {
      const url = route.request().url();
      const blocked = [
        "googletagmanager.com",
        "google-analytics.com",
        "doubleclick.net",
        "facebook.net",
        "hotjar.com",
        "mc.yandex.ru",
      ];
      if (blocked.some((host) => url.includes(host))) {
        await route.abort();
        return;
      }
      await route.continue();
    });
    await use(page);
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  paymentMethodPage: async ({ page }, use) => {
    await use(new PaymentMethodPage(page));
  },
});

export { expect } from "@playwright/test";
