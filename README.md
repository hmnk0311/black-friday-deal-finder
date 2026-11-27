# TruePrice Black Friday: 34 checked deals, 5 stores, 10 categories, 5 new lows and 1 not-a-deal, every verdict with its evidence

[![make.fun · black-friday-deal-finder-01](https://make.fun/badge/black-friday-deal-finder-01.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![rank](https://make.fun/badge/black-friday-deal-finder-01/hmnk0311/black-friday-deal-finder/rank.svg)](https://make.fun/bounty/black-friday-deal-finder-01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)
[![reward](https://make.fun/badge/black-friday-deal-finder-01/hmnk0311/black-friday-deal-finder/reward.svg)](https://make.fun/bounty/black-friday-deal-finder-01?utm_source=github&utm_medium=readme&utm_campaign=black-friday-deal-finder-01)

A Black Friday deal finder that grades its own board. Every one of the 34 deals was read in a named deals source (Yahoo Shopping's live blog, Best Buy's own Black Friday release, 9to5Toys, 9to5Google, Tom's Guide, a checked ranking) between Nov 6–26, 2026, with the sources consulted again on Nov 27 — and every card carries a verdict with the evidence under it: **NEW LOW** (5), **STRONG DEAL** (21), **ROUTINE SALE** (7) or **NOT A DEAL** (1: the Apple Store gift-card event, listed at full price so nobody mistakes it for a discount).

## What a shopper gets

- **The board** — 34 deals from Amazon, Best Buy, Walmart, Kate Spade Outlet and Apple across 10 categories, each with store, sale price, usual price, computed discount and dollar saving, the date its price was checked and the source it was read in, and a link to the product at the store.
- **Verdicts, not just percentages** — a deal score in verdict bands (a verified new low always outranks a strong deal, which always outranks a routine sale), with the evidence for each verdict printed on the card.
- **Cross-store proof** — the same MacBook Air M5 appears three times: $989 at Amazon (strong), $1,049 at Best Buy (routine — the board itself tells you to buy it at Amazon), and $1,299 at the Apple Store event (not a deal). The Ring doorbell shows its $45 Target/Best Buy price next to Amazon's $40.
- **Working filters** — live search plus category, store, discount and verdict filters, four sort orders, a reset button, and shareable filtered links (for example `#/?q=macbook` shows exactly the 3 MacBook offers, `#/?verdict=new-low` shows the 5 new lows).

## Run it

```sh
node serve.ts            # serves app/ at http://localhost:8080
```

Or open `app/index.html` through any static file server. To produce the hand-in (`/output/app`, `/output/screenshots`, `/output/dossier.json`):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Layout

- `main.ts` — the hand-in program (Node 22, standard library only)
- `serve.ts` — a tiny local static server for development
- `app/index.html` — the page shell, header and footer
- `app/main.js` — hash router, filter state and control wiring
- `app/views.js` — the board, deal cards, detail pages and the verdict/score maths
- `app/data.js` — all 34 deals with prices, check dates, sources, verdicts and evidence
- `app/style.css` — the newsprint look, phone layout included
- `vendor/makefun-frontend.ts` — the make.fun dossier library, copied from the kit unchanged
