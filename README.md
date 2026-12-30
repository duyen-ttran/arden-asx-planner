# Arden v1.0 — ASX ETF & Long-Term Wealth Planner

A minimal, bilingual (English / Vietnamese) web app for planning long-term ASX ETF and stock investments with compound interest projections, historical return tracking, fund insights, and scenario comparison.

## Features

- **Compound Interest Planner** — Model regular contributions (weekly, fortnightly, monthly, quarterly, or annual) using either a selected ASX ETF's historical CAGR (1Y / 3Y / 5Y / 10Y / max) or a custom annual return rate.
- **Flexible Time Horizons** — Switch between a duration slider + numeric years input (1–45 years) and exact start-date to end-date planning.
- **Real vs. Nominal & Assumptions** — Toggle future dollars vs. today's dollars (inflation-adjusted), configure DRP reinvestment, MER fees, inflation, and annual contribution step-up.
- **ASX Tracker & Fund Insights** — Browse and sort 19 built-in ASX ETFs and stocks with sparklines, yields, MERs, and curated insights (investment focus, region/sector exposure, top holdings, benchmarks, and considerations).
- **Saved Plans & Comparison** — Save multiple wealth plans locally in the browser, compare trajectories side by side, and export annual projection schedules as CSV.
- **Accessible, Neutral UI** — Sidebar navigation (collapses to a mobile menu), light/dark themes, keyboard-accessible controls, ARIA live announcements, and English / Vietnamese language switching.

## Local Development

```bash
npm install
npm run dev
```

Other scripts:

```bash
npm run build     # Type-check and build production bundle to dist/
npm run lint      # Run oxlint
npm run preview   # Preview the production build locally
```

## Live Data vs. GitHub Pages

- **Local dev & preview (`npm run dev` / `npm run preview`)** include the built-in Vite middleware proxy at `/api/asx/*` backed by Yahoo Finance for live ASX ticker lookup and quote refreshes.
- **GitHub Pages (static hosting)** runs fully client-side using the bundled 19-asset ASX snapshot (`src/data/asxSnapshot.json`). Live quote lookups gracefully fall back when the `/api/asx/*` backend is unavailable.

The GitHub Actions workflow in `.github/workflows/deploy.yml` automatically sets `VITE_BASE_PATH` and deploys `dist/` to GitHub Pages on pushes to `main` or `v*` tags.

## Versioning & Releases

Releases are tracked using annotated Git tags (`v1.0.0`, `v1.1.0`, etc.) matching the version in `package.json`.
