import { expect, type Locator, type Page } from "@playwright/test";
import type { PaymentMethod } from "../data/catalog";

export type VisibleGateway = {
  gateway: string;
  label: string;
  enabled: boolean;
};

export class PaymentMethodPage {
  readonly form: Locator;
  readonly heading: Locator;
  readonly termsCheckbox: Locator;
  readonly payButton: Locator;
  readonly termsLink: Locator;
  readonly refundLink: Locator;

  constructor(private readonly page: Page) {
    this.form = page.locator("#PPG");
    this.heading = page.getByRole("heading", { name: "Choose payment method" });
    this.termsCheckbox = page.getByTestId("qa-checkbox-terms");
    this.payButton = page.getByTestId("qa-btn-submit-step2");
    this.termsLink = page.getByTestId("qa-link-terms");
    this.refundLink = page.getByTestId("qa-link-refund");
  }

  async expectLoaded(): Promise<void> {
    await expect(this.form).toHaveAttribute("data-step", "2");
    await expect(this.heading).toBeVisible();
    await expect(this.payButton).toBeVisible();
  }

  gatewayRadio(method: PaymentMethod): Locator {
    return this.page.getByTestId(method.qaId);
  }

  gatewayLabel(method: PaymentMethod): Locator {
    return this.form.locator("label.ppg__modal-label").filter({
      has: this.gatewayRadio(method),
    });
  }

  async selectPaymentMethod(method: PaymentMethod): Promise<void> {
    await this.gatewayLabel(method).click({ force: true });
    await expect(this.gatewayRadio(method)).toBeChecked();
  }

  async acceptTerms(): Promise<void> {
    const termsLabel = this.form.locator("label.checkbox");
    await termsLabel.click({ force: true, position: { x: 12, y: 12 } });
    await expect(this.termsCheckbox).toBeChecked();
  }

  async submit(): Promise<void> {
    await this.payButton.click({ force: true });
  }

  async listVisibleGateways(): Promise<VisibleGateway[]> {
    const labels = this.form.locator("label.ppg__modal-label");
    const count = await labels.count();
    const result: VisibleGateway[] = [];

    for (let i = 0; i < count; i += 1) {
      const label = labels.nth(i);
      const radio = label.locator('input[name="gateway"]');
      const gateway = (await radio.getAttribute("value")) ?? "";
      const title = ((await label.locator("u").textContent()) ?? "").trim();
      const enabled = await label.evaluate((el) => {
        const input = el.querySelector('input[name="gateway"]');
        if (!(input instanceof HTMLInputElement) || !input.value) {
          return false;
        }
        return (
          !el.classList.contains("ppg__modal-label--disabled") &&
          !el.closest(".order-payment__methods--disabled") &&
          !input.disabled
        );
      });

      result.push({
        gateway,
        label: title,
        enabled,
      });
    }

    return result.filter((item) => item.gateway.length > 0);
  }
}
