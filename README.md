# Personal VPN — Playwright E2E

Automated coverage for the English [Planet VPN Personal](https://personal.freevpnplanet.com/) purchase funnel: plan selection → payment method → redirect to a third-party checkout.

Tests **never complete a payment**. They stop as soon as the browser reaches Stripe or the crypto processor.

## Stack

- Playwright + TypeScript
- Page Object Model + fixtures
- HTML report, GitHub Actions, ESLint

## Setup

```bash
npm ci
npx playwright install chromium
```

Node.js 20+ is required (see `.nvmrc`).

## Run

```bash
npm test              # headless
npm run test:headed   # headed Chromium
npm run test:ui       # Playwright UI mode
npm run report        # last HTML report
npm run typecheck
npm run lint
```

Optional override:

```bash
BASE_URL=https://personal.freevpnplanet.com npm test
```

## What is covered

| Area | Spec |
| --- | --- |
| Storefront smoke, EN locale, currency switch | `tests/smoke.spec.ts` |
| Monthly and yearly × Credit Card and Cryptocurrency, provider redirect | `tests/purchase.spec.ts` |
| Enabled method catalog; crypto locked on the 2-day plan | `tests/payment-methods.spec.ts` |
| Email and Terms validation | `tests/validation.spec.ts` |

Default checkout data: Netherlands / USD. The English storefront currently exposes two enabled methods for 1-month and 1-year plans: **Credit Card (Stripe)** and **Cryptocurrency**.

## Findings

Product defects and UX notes are in [`docs/FINDINGS.md`](docs/FINDINGS.md).

## Notes for reviewers

- Locators prefer the site’s existing `qa-*` ids (`testIdAttribute: "id"`).
- Analytics requests are aborted in the test fixture to keep the funnel stable.
- CI workflow: `.github/workflows/e2e.yml`.
