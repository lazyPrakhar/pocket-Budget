# Pocket Budget

A responsive, CAD-first personal budgeting app built with Next.js, TypeScript, and Recharts.

## Features
- Dashboard for income, expenses, cash flow, and budget remaining
- Add and remove income and expense transactions
- Category budgets with progress indicators
- Spending breakdown and cash-flow charts
- Savings goals and contributions
- Search transactions and export to CSV
- Responsive desktop and mobile navigation
- Browser-local persistence with localStorage

## Run locally
Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Data handling
This MVP stores data in the current browser using localStorage. It does not connect to bank accounts or transmit financial data to a server. Demo transactions are included for the first launch.

## Deploy
Import this repository into Vercel and use the default Next.js build settings. No environment variables are required.

## Roadmap
Authentication and cloud sync, CSV import, recurring transactions, customizable categories, multi-currency support, and automated tests.

Pocket Budget is a budgeting tool, not a bank, tax service, investment platform, or financial adviser.
