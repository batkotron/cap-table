# Cap Table

The free, open-source cap table tool for early-stage founders. Tracks founders, the option pool and priced rounds in one place.

**Live tool:** [batkotron.github.io/cap-table](https://batkotron.github.io/cap-table)

By [Michael Batko](https://batko.ai) - founder of [batko.ai](https://batko.ai), the platform helping founders raise smarter.

## What it does

- Track **founders, employees, advisors, and option pool**
- Model **priced rounds** with new investors and option pool top-up
- See your **dilution** across multiple rounds
- Export to CSV

## Why this exists

Most founders manage their cap table in a spreadsheet that breaks the moment a SAFE converts. Carta and Pulley are powerful but expensive ($300+/month) and overkill for pre-seed and seed companies.

This tool fills the gap: more structured than a spreadsheet, free, and open-source.

## Run it locally

```bash
git clone https://github.com/batkotron/cap-table
cd cap-table
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Build for production

```bash
npm run build
```

The static export is written to `out/`. The GitHub Actions workflow auto-deploys this to GitHub Pages on every push to `main`.

## How the maths works

- The new investor owns `investment / (pre-money + investment)`.
- The pool target covers the whole pool, including what you already have. The top-up dilutes existing holders, not the new investor.

## Corrections

**25 December 2026.** Two mistakes fixed:

- The option pool top-up diluted the new investor. $2m at $8m pre-money showed 18% instead of 20%.
- The pool target ignored the existing pool, so a 10% target gave a bigger pool than 10%.

In the example the page opens with, founders go from 65.45% to 70.00%. If you used an earlier result, run it again. `npm test` runs the worked examples.

## Disclaimer

This is not legal or financial advice. Real cap tables have complexity (different share classes, vesting schedules, anti-dilution provisions) this tool doesn't model. Always verify with your lawyer and accountant before making decisions based on this output.

## Companion tool

Looking to model SAFE conversions? Check out [SAFE Calculator](https://github.com/batkotron/safe-calculator) - the sister project that handles stacked SAFEs in detail.

## More resources

- [batko.ai/blog](https://batko.ai/blog) - Writing on fundraising and dilution math

## Licence

MIT. Use it however you want. Attribution appreciated but not required.
