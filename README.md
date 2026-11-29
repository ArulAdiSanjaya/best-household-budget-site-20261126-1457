# HearthLedger — the Rivera household budget

[![make.fun · best-household-budget-site-20261126-1457](https://make.fun/badge/best-household-budget-site-20261126-1457.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![rank](https://make.fun/badge/best-household-budget-site-20261126-1457/ArulAdiSanjaya/best-household-budget-site-20261126-1457/rank.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)
[![reward](https://make.fun/badge/best-household-budget-site-20261126-1457/ArulAdiSanjaya/best-household-budget-site-20261126-1457/reward.svg)](https://make.fun/bounty/best-household-budget-site-20261126-1457?utm_source=github&utm_medium=readme&utm_campaign=best-household-budget-site-20261126-1457)

An entry for the [make.fun household budget bounty](https://make.fun/bounty/best-household-budget-site-20261126-1457):
a working household budget site that runs offline in a desktop or phone browser, straight from its own files.

## What it is

HearthLedger keeps one household's money in one place — the Rivera family (Maya, Daniel, Sofia and Leo)
and their November 2026 month, with real figures throughout:

- **Dashboard** — income, spending, savings and what's still unspent, a donut of spending by category,
  the biggest budgets, bills still to pay, and the latest transactions.
- **Transactions** — all 31 November entries, searchable and filterable by category, with an add form
  and delete buttons. Every edit updates the dashboard, budgets and reports at once.
- **Budgets** — a monthly cap per category with a progress meter, an edit form, and a 50 / 30 / 20 check.
- **Bills** — every recurring bill with its due date; mark one paid and the dashboard's "still to pay" list moves.
- **Goals** — four savings goals (emergency fund, family holiday, new fridge, college fund) with
  one-tap contributions.
- **Reports** — a six-month income-vs-spending bar chart, a category breakdown, plain-text insights
  computed from the live figures, and a CSV download of the whole month.

Everything is stored only in the browser's localStorage — nothing leaves the device, and
"Reset to the sample month" in the footer restores the original November figures.

## Run it

```sh
node serve.ts
# then open http://localhost:8080
```

No build step, no network requests, no framework. Static files under `app/`:

| File | Job |
| --- | --- |
| `app/index.html` | Page shell, navigation, footer |
| `app/style.css` | The whole look — cream paper, deep green, terracotta |
| `app/data.js` | The Rivera household's November 2026 seed figures |
| `app/store.js` | State, localStorage, and every "how much?" calculation |
| `app/charts.js` | Hand-drawn SVG donut and bar charts |
| `app/views.js` | One renderer per page |
| `app/main.js` | Hash routing and all buttons and forms |

## Hand in

`main.ts` (Node 22, standard library only) copies `app/` and `screenshots/` to the
output directory and writes `dossier.json` with the kit's `buildDossier`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## License

MIT — see [LICENSE](LICENSE).
