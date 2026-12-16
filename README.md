# Pocket Budget

A responsive, CAD-first personal budgeting app built with Next.js, TypeScript, and Recharts.

## Features
- Dashboard for income, expenses, cash flow, and budget remaining
- Add, edit, and remove income and expense transactions
- Category budgets with progress indicators
- Spending breakdown and cash-flow charts
- Savings goals and contributions
- Search transactions and export to CSV
- Responsive desktop and mobile navigation
- Installable Progressive Web App (PWA) with an offline fallback
- IndexedDB local persistence with a non-destructive localStorage migration
- Privacy-conscious client diagnostics

## Run locally
Requires Node.js 20.9+.

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Data handling
Pocket Budget is local-first. Phase 1 uses IndexedDB for preferred browser-local persistence and migrates the existing localStorage record without deleting it. If IndexedDB is unavailable, the app falls back to localStorage. No account, bank connection, or cloud sync is active yet. Demo transactions are included for the first launch.

## Install as an app
Open Pocket Budget in a supported browser and use its Install app / Add to Home Screen option. On iPhone and iPad, open the site in Safari, tap Share, then Add to Home Screen. The PWA shell includes an offline fallback; previously saved financial data is stored locally on the device.

## Engineering documentation
See [docs/README.md](docs/README.md) for the architecture, development-cycle log, error catalog, operational runbook, migration plan, architecture decisions, and scale strategy.

## Deploy
Import this repository into Vercel and use the default Next.js build settings. No environment variables are required.

## Roadmap
Email/password authentication, secure cloud sync, CSV import, recurring transactions, customizable categories, multi-currency support, automated tests, and centralized observability.

Pocket Budget is a budgeting tool, not a bank, tax service, investment platform, or financial adviser.
