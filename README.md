# WealthTrack India 🇮🇳

A browser-based personal finance and wealth projection calculator for Indian users. Built with plain HTML, CSS and JavaScript and deployable directly to GitHub Pages.

## Features

- Monthly income, expenses, cash savings and salary growth
- Mutual fund SIP and direct stock projections, including optional annual step-ups
- PPF, NPS and EPF corpus estimates
- Multiple loans with monthly amortization
- Property appreciation and home equity
- Other assets
- Monthly simulation with yearly summaries
- Nominal and inflation-adjusted net worth
- Asset allocation, net-worth and assets-vs-liabilities charts
- CSV export of yearly projections
- No login, backend, database, analytics or server-side storage

## Run locally

No build tools are required.

1. Clone or download this repository.
2. Open `index.html` in a modern browser.
3. Enter assumptions and select **Calculate my future wealth**.

Chart.js is loaded from jsDelivr, so charts require an internet connection. The calculation engine itself runs locally.

## Calculation assumptions and limitations

- All recurring monthly contributions are added at month-end.
- Annual percentage assumptions are converted to effective monthly rates.
- Salary, expenses and configured step-ups change at the start of each projection year.
- PPF contribution is modelled once per year at the start of each projection year, with monthly compounding as a simplified estimate. This is **not** an exact PPF interest calculator.
- EPF and NPS are simplified corpus projections. NPS annuity/withdrawal rules and EPF account-specific rules are not modelled.
- Loan balances use monthly reducing-balance interest and the EMI entered by the user. Variable interest rates, fees, prepayments and lender-specific rounding are not modelled.
- Property and other assets grow at a constant user-entered rate.
- Inflation adjustment uses the entered annual expense inflation rate as a general purchasing-power proxy.
- Taxes, capital gains, fund expenses, brokerage, insurance, transaction costs and market volatility are excluded.
- The calculator does not guarantee returns and is not financial, tax or investment advice.

## Privacy

The application does not send or persist the entered financial data. Calculations run in the browser. The optional CSV export is initiated by the user. The page loads fonts and Chart.js from third-party CDNs; those providers may receive ordinary network request metadata. For fully offline operation, download and self-host those assets.

## Project structure

```text
wealthtrack-india/
├── index.html
├── css/style.css
├── js/app.js
├── js/calculations.js
├── js/charts.js
└── README.md
```
