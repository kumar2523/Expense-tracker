# Expense Tracker & Personal Finance Dashboard

Angular (standalone components) + TypeScript. Fully self-contained — no
backend server required. Data is persisted in the browser's `localStorage`.

## Features
- Add / edit / delete income and expense transactions
- Categorize transactions (Food, Travel, Shopping, Bills, Salary, etc.)
- Search transactions by category or description
- Filter by category, type, and date range
- Dashboard: total income, total expenses, balance, category breakdown, monthly spending, recent transactions
- Data survives page refreshes (stored in `localStorage`), seeded with sample data on first load

## Angular concepts demonstrated
Standalone components, component communication (via a shared service + RxJS
`BehaviorSubject`), data binding, `*ngFor` / `*ngIf`, services, dependency
injection, routing, reactive forms, built-in + custom validation, custom
pipes (`inrCurrency`, `shortDate`), search/filtering, full CRUD.

> Note: this version doesn't call a real HTTP API — `TransactionService`
> talks to `localStorage` instead of `json-server`, but every method still
> returns an `Observable` (with a small artificial delay), so components,
> loading states, and error handling all work exactly as they would against
> a real REST backend. If you ever want to swap in a real API later, only
> `transaction.service.ts` needs to change — no component code does.

## Project structure
```
src/app/
  components/
    dashboard/            # summary cards, category breakdown, recent list
    transaction-list/      # search, filter, edit/delete
    transaction-form/      # reactive form, add/edit
  models/transaction.model.ts
  services/transaction.service.ts   # localStorage-backed CRUD + shared state
  pipes/inr-currency.pipe.ts
  pipes/short-date.pipe.ts
  validators/transaction.validators.ts
  app.routes.ts
  app.config.ts
```

## Run locally

You need Node.js 18+ installed.

```bash
npm install
npm start
# -> runs on http://localhost:4200
```

That's it — no second terminal, no separate API server.

## Deploying it live

Since everything runs client-side, you only need a single static host —
Vercel, Netlify, GitHub Pages, or similar. No Render/Railway needed.

### Vercel
1. Push this project to a GitHub repo.
2. Import the repo on [vercel.com](https://vercel.com).
3. `vercel.json` in this repo already sets:
   - Build command: `npm run build:prod`
   - Output directory: `dist/expense-tracker/browser`
   - SPA rewrite so client-side routes don't 404 on refresh.
4. Deploy — Vercel gives you a live URL. Done.

### Netlify
A `netlify.toml` is included with the equivalent build/publish/redirect
settings — just import the repo on [netlify.com](https://netlify.com) and
deploy.

## A note on data
Because storage is `localStorage`, transactions are:
- **Per-browser** — data added on your phone won't show up on your laptop.
- **Not shared between users** — each visitor gets their own local copy,
  seeded with the same sample data on first visit.
- **Cleared if the user clears site data/cookies** for your domain.

This is intentional for a zero-backend deployment. If you later want shared,
multi-device data, you'd reintroduce a real backend (e.g. `json-server` on
Render, or a proper database) and only need to update
`transaction.service.ts`.
