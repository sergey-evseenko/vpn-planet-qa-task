import { expect, type Locator, type Page } from "@playwright/test";
import { type Plan } from "../data/catalog";

export class HomePage {
  readonly form: Locator;
  readonly locationTrigger: Locator;
  readonly currencyTrigger: Locator;
  readonly emailInput: Locator;
  readonly payButton: Locator;

  constructor(private readonly page: Page) {
    this.form = page.locator("#PPG");
    this.locationTrigger = page.locator('.ppg__label.select[data-name="location"]');
    this.currencyTrigger = page.locator('.ppg__label.select[data-name="currency_code"]');
    this.emailInput = page.getByTestId("qa-input-email");
    this.payButton = page.getByTestId("qa-btn-submit-step1");
  }

  async open(): Promise<void> {
    await this.page.goto("/");
    await expect(this.form).toBeVisible();
    await expect(this.payButton).toBeVisible();
  }

  async expectEnglishStorefront(): Promise<void> {
    await expect(this.page.locator("html")).toHaveAttribute("lang", /en/i);
    await expect(this.page.getByTestId("qa-header-locale-en")).toHaveClass(/__current/);
    await expect(this.form.getByRole("heading", { name: "Choose your plan" })).toBeVisible();
  }

  async selectLocation(code: string): Promise<void> {
    await this.locationTrigger.click();
    await this.page.getByTestId(`qa-select-location-${code.toLowerCase()}`).click();
    await expect(this.form).toHaveAttribute("data-location", code);
  }

  async selectCurrency(code: string): Promise<void> {
    await this.currencyTrigger.click();
    await this.page.getByTestId(`qa-select-currency-${code.toLowerCase()}`).click();
    await expect(this.form).toHaveAttribute("data-currency_code", code);
  }

  async selectPlan(plan: Plan): Promise<void> {
    const option = this.form.locator("label.radio").filter({
      has: this.page.getByTestId(plan.qaId),
    });
    await option.scrollIntoViewIfNeeded();
    await option.click({ force: true });
    await expect(this.page.getByTestId(plan.qaId)).toBeChecked();
  }

  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  async continueToPaymentMethods(): Promise<void> {
    await this.payButton.click({ force: true });
    await this.page.waitForURL(/\/payment\/\?/);
  }

  async startCheckout(options: {
    plan: Plan;
    email: string;
    location?: string;
    currency?: string;
  }): Promise<void> {
    if (options.location) {
      await this.selectLocation(options.location);
    }
    if (options.currency) {
      await this.selectCurrency(options.currency);
    }
    await this.selectPlan(options.plan);
    await this.fillEmail(options.email);
    await this.continueToPaymentMethods();
  }

  planPrice(plan: Plan): Locator {
    return this.form.locator(`.currency_code_variable[data-offer_id="${plan.offerId}"]`);
  }
}
