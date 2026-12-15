# MoneyWise — Pocket Money & Savings Tracker

MoneyWise is a browser-based personal finance tracker built for students who want a simple, honest picture of where their pocket money goes. It runs entirely in the browser, stores everything locally, and needs no backend, account server, or internet connection to work. Log what comes in and what goes out, watch your balance and spending breakdown update instantly, set a savings goal, and get plain-language coaching on your habits — all in rupees (₹), all on your own device.

## What it does

At its core, MoneyWise is a transaction ledger with a live dashboard on top. Every entry records a **date**, a **direction** (money received or money spent), a **category**, an **amount in ₹**, and an optional **note**. Income categories cover Pocket Money, Part-Time Work, and Other; spending categories cover Food, Travel, Stationery, Entertainment, and Other. The moment you add, edit, or delete an entry, every number on screen recalculates — no refresh, no save button for the dashboard.

## Key features

**Transaction logging with real validation.** The add-entry form rejects blank required fields, zero or negative amounts, and impossible calendar dates (for example, 30 February is caught and refused rather than silently rolled into March). Dates are entered with a calendar picker, and the category list adapts to whether you're logging money in or money out.

**Persistent history, newest first.** All records are saved to the browser's `localStorage` and survive a page refresh or a full browser restart. The history list is always ordered newest-first, with a stable secondary sort so same-day entries keep a predictable order. Because storage is local, nothing ever leaves your device.

**Edit and delete with live updates.** Any record can be edited in a modal or deleted outright. Deletes come with a six-second undo toast in case you change your mind. Edits and deletes immediately flow through to the balance, the category chart, the savings-goal progress, the budget, the streak, and the smart alerts — everything stays in sync.

**Filtering and search.** The transactions view lets you narrow records by category, by type (all / money in / money out), and by a from–to date range, plus a free-text search that matches both notes and category names. Filters combine, and a reset button clears them in one click.

**Savings goal and dashboard.** Set a target amount and a target date, and the overview gives you current balance, total received, and total spent as headline figures. A donut chart plus ranked bars show spending by category, and a progress bar tracks how close you are to your goal — including the daily savings pace needed to reach it on time.

**Smart alerts.** The app surfaces dynamic, data-driven messages that update as your numbers change: your biggest category as a share of spending ("Food is 45% of your spending"), the daily amount needed to hit your dated goal ("Save ₹55 a day to reach your goal in 20 days"), an inactivity nudge if you haven't logged anything in a few days, and outcomes of any daily spending promises you've made. When data is sparse, helpful getting-started prompts stand in so the panel is never empty.

**Calendar view.** A month grid marks each day that has activity, coloured by its dominant category, and lets you drill into any day to see that day's received/spent totals, its category breakdown, and its individual entries. Future days can carry a "keep-up promise" — a planned spending cap you set in advance, which the app later scores as kept or broken.

**Money coach.** A dedicated coach view generates personalised, rule-based tips from your actual ledger: your biggest spending drain and what trimming it would save, weekday-versus-weekend habits, the daily gap toward your goal, and your average daily burn expressed in everyday terms.

## Bonus features

Beyond the essentials, MoneyWise includes a **monthly spending budget** with on-track / watch-it / over-budget states and a progress bar; a **no-spend streak** that counts consecutive days without spending; and **milestone badges** you unlock as you build good habits. The keep-up promises on the calendar add a light, goal-oriented game layer to everyday tracking.

## How it's built

MoneyWise is a single-page application written in **React 18** and **TypeScript**, bundled with **Vite**, and styled with **Tailwind CSS** against a custom design-token theme. The codebase is strictly typed throughout, with domain types for transactions, goals, budgets, and derived statistics kept in one place.

State is organised around two custom hooks. `useFinanceData` owns everything that persists — transactions, goal, budget, and promises — and writes changes straight to `localStorage` on every update. `useFinanceStats` is the single source of derived numbers: it recomputes totals, category breakdowns, goal progress, budget status, streaks, alerts, badges, and coach tips through one memoised calculation keyed on the underlying data. This design is what makes every add, edit, and delete reflect everywhere at once. Pure utility modules handle formatting (en-IN rupee and date formatting), validation, filtering, and all the statistics maths, keeping the UI components thin and testable.

The layout is fully responsive: a sidebar navigation on laptop screens collapses to a fixed bottom navigation bar on phones, with fluid grids that reflow so no control is clipped on narrow viewports. There are no hardcoded secrets or API keys anywhere in the source — the app is a self-contained client that talks to nothing but the browser.

## Running it

MoneyWise uses a standard Vite workflow:

```
npm install
npm run dev        # start the dev server
npm run build      # type-check and build for production
npm run preview    # serve the production build locally
```

Open the local URL the dev server prints and you're tracking immediately — no sign-up required to start, and your data stays with you.

## Deployment

Deployment is done via Vercel.

The Deployed app link ---> https://moneywise-tracker-seven.vercel.app/ 
(works until Jan 1st 2027)

## Tools required to build this

For frontend development, claude code is used.

For Debugging, Antigravity IDE is used.

API Keys from nvidia nim are used.

## Privacy

Everything you enter lives in your browser's local storage and never travels over the network. There is no analytics, no telemetry, and no third-party data collection. Clearing your browser storage removes your data; the app itself keeps no copy anywhere else.
