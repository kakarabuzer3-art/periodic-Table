# Periodic Table Explorer

One standalone periodic table. React 19, Vite 8, TypeScript (strict), Tailwind CSS v4, Zod. No account, no backend, no paid API: everything runs from local data.

**Status: Phase 2 of 4 (interface, navigation, confidence labels) is complete. Phases 3 and 4 are not started.** The product is a periodic table only: no Start Learning, Learn Chemistry, Practice or quiz pages, no calculator, no comparison tool, no chemistry-lab features.

## Runtime

- **Node.js 22.12 or newer in the 22 line** (`engines`: `^22.12.0`; `.nvmrc`: `22`). Vite 8 needs at least 22.12. Everything here was built and tested on Node 22.23.5. Node 24 is not tested.
- `npm ci`, then the commands below. No environment variables are needed to build or run the unit tests.

## What works today

| Area | State |
|---|---|
| One toolbar (search, Table/List, colour mode, Period, Group, Block, State, Reset) and one status line. Controls appear nowhere else | Working, tested in a real browser |
| Clean 118-element table (18 columns, f-block rows below) and a list view; list is the default below 768 px | Working |
| Element inspector: docked panel from 1280 px, modal sheet below. **Back to table** button, Escape, browser Back/Forward | Working |
| Selection is real browser history (`pushState`, `popstate`, `hashchange`); focus returns to the element that opened the inspector; Backspace is never intercepted | Working |
| Scientific confidence labels: Critically evaluated, Compiled from a secondary source, Predicted, Estimated, Unverified, Unknown (and Derived by this app) | Working. Separate from licensing |
| Filters: family, period, group, block, physical state. Unknown states are never treated as Solid | Working |
| Atomic weights from CIAAW 2024 (14 intervals), isotopes (3,557), definitions inside the inspector | Working |
| Prominent CIAAW/IUPAC acknowledgement on the main screen and next to every atomic weight | Working |
| Pure atom model (nucleus, electrons, shells, subshells) for a future 3D viewer | Built and unit-tested; **no 3D, no React Three Fiber or three.js installed** |

## Not built yet

Phase 3: advanced inspector content and the 3D atom viewer (React Three Fiber v9, lazy-loaded). Phase 4: broader accessibility review, performance, SEO files (`robots.txt`, sitemap, canonical URL, structured data). Atomic radius (no reliable, consistently defined data) is deliberately excluded.

## Commands

```
npm run dev | build | preview | test | typecheck | lint
npm run data:build                       # rebuild src/data/*.json from data/raw/
python3 scripts/extract_mendeleev.py     # refresh data/raw/mendeleev-extract.json (pip install mendeleev==1.3.0 periodictable)
npx playwright install chromium && npx playwright test        # real-browser tests at 320, 390, 768, 1024 and 1440 px
PW_CHROMIUM_PATH=/path/to/chrome npx playwright test          # use an existing Chromium instead of the download
```

## Navigation model

- Opening an element **pushes** a history entry (`#element=Fe`); the browser's Back and Forward buttons walk through the elements opened.
- **Back to table**, **Escape** and the browser Back button are the same action. If the element was opened from a pasted link (no earlier entry of this app), Back replaces the URL with the clean one instead of leaving the site.
- Escape closes a term explanation first, then the inspector. In the search box Escape clears the text first.
- **Enter** on a focused tile (a native button) opens it. Arrow keys move between tiles.
- Filters, search text and colour mode are kept while an element is open and after it is closed.
- Nothing handles **Backspace**, so it keeps its native meaning in text fields.

## Data, sources and provenance

`src/data/elements.json` carries `meta.sources` (each with a licence status), `meta.fieldStatus` (dataset-wide summary) and, on every element, `provenance`: 21 properties, each with `sourceId`, `status` (critically-evaluated, compiled-secondary, predicted, derived, unknown, ...) and an optional note.

| Property | Source | Notes |
|---|---|---|
| Atomic weight | **CIAAW 2024** table, transcribed in `data/raw/ciaaw-2024.json` | 70 values with uncertainty; 14 intervals (H, Li, B, C, N, O, Mg, Si, S, Cl, Ar, Br, Tl, Pb) with CIAAW's conventional value stored beside them; Zr, Gd and Lu carry the 2024 revisions |
| Mass number (no standard weight, 34 elements) | CIAAW radioactive-elements page (NUBASE2020) | Mt 276 became 278 and Rg 281 became 282 |
| Melting, boiling, density, molar heat, electronegativity, electron affinity, abundances | CRC Handbook values via `mendeleev` 1.3.0 | Fixed rule for allotropes; community fallback where there is no value |
| First ionization energy | NIST Atomic Spectra Database via `mendeleev` | |
| Isotope data | IUPAC/AME and NUBASE2020 via `mendeleev` | |
| Oxidation states | Wikipedia-derived table via `mendeleev` | CC BY-SA |
| Uses, occurrence, name origin, discovery, thermal conductivity | Text in `mendeleev`, original source not stated | |
| Physical state, appearance, electron configuration, namer | Community dataset | |

Phase 1 changes to values: 20 atomic weights changed against the previous table (see `meta.crossChecks.atomicWeightPreviousVsCiaaw2024`); melting and boiling points, densities, molar heats and some electronegativities now come from CRC-cited values (disagreements with the old community values are listed in `meta.crossChecks.communityVsCrc`); gas densities are now for about 295 K (they were for 0 C); melting points that the handbook gives in whole degrees Celsius are shown as whole kelvin rather than with a spurious .15.

Verification that was actually run: the transcribed CIAAW table differs from the previous 2016 table in exactly 20 elements and nowhere else (a typo guard); the abundance-weighted mean of the isotope masses falls inside the CIAAW value or interval for all 84 elements that have one (this also settles lithium); isotopes cross-checked against NIST values in `periodictable` (288 compared, 0 mass differences, 10 abundance differences of at most 0.13 percentage points). **Nothing has been verified element by element against IUPAC or NIST originals.**

## Value status labels

Every property of every element carries one of these (see `element.provenance` and the inspector's "Data sources" list):

| Status | Meaning |
|---|---|
| Critically evaluated | CIAAW atomic weights and NIST/NUBASE evaluations |
| Compiled from a secondary source | CRC-cited values via `mendeleev` and similar |
| **Predicted** | Theoretical, not measured. Every physical value from element 100 (fermium) onward, and unconfirmed electron configurations (Db to Og) |
| **Estimated** | Judged from indirect data, not a direct measurement: francium and astatine (never isolated in weighable amounts), density estimates, negative electron affinities |
| **Unverified** | Taken from the community dataset, which cites no source and has no licence, and not checked against an original |
| Unknown | No value in any source used |

The State filter and the State colour mode treat predicted and estimated states differently from established ones: the inspector badges them "Predicted" or "Estimated", the colour mode marks them with an asterisk, and the filter status line says how many matching elements have such a state. Note that "established" is weaker than it sounds for the state of ordinary elements: that value is community-sourced and therefore **unverified** (the test suite checks it against the melting and boiling points).

## Licensing (findings, not legal advice)

- **CIAAW** (atomic weights and radioactive-element mass numbers). Its Impressum (https://ciaaw.org/impressum.htm, read 2026-11-23) says the content is jointly copyrighted by CIAAW and IUPAC and **can be freely used for educational purposes**; reproduction and electronic dissemination are permitted without formal permission **on condition that an acknowledgement with full reference to the source, the copyright symbol, the name IUPAC or CIAAW and the year of publication are prominently visible**; a **translation needs prior approval** from the relevant IUPAC National Adhering Organization; **for commercial use, contact the CIAAW Secretariat.** The acknowledgement is shown on the main screen and beside each atomic weight. (An earlier note in this project said the page did not use the word "educational". That was wrong: it was based on a search excerpt, and the Impressum does say it.)
- **No other source has a verified reuse licence.** `meta.sources[].licence.status`: `unverified` for the CRC-derived values, NIST and NUBASE; `unlicensed` for the community file; `share-alike` for the Wikipedia-derived items. The `mendeleev` package code is MIT; that does not cover the third-party data inside it.
- The community file has **no LICENSE**. Its Wikipedia-derived summary text and Wikipedia page links are **no longer shipped**. Values still taken from it are counted in `meta.licensing.communityOnlyValues` and labelled **unverified**: physical state 118, electron configuration 118, appearance 86, electron affinity 38, boiling point 19, electronegativity 15, melting point 10, namer 9, molar heat 5. Replacing them needs new, properly licensed sources.
- Attribution alone is not treated as resolving CC BY-SA: whether tables of numbers taken from Wikipedia are derivative works is undecided. Resolve before a public release.

## Verification status

See the Phase 2 report for the exact numbers. In short: TypeScript, lint, 191 unit tests (Vitest with jsdom), the production build and a reproducible data build all pass, and the Playwright suite (navigation, filters, responsive layout at 320, 390, 768, 1024 and 1440 px) and axe-core ran in a real Chromium. **Limits that remain:** Chromium only (no Firefox or Safari), headless, on Linux, with Chromium 153 from the `@sparticuz/chromium` npm package because the Playwright download is blocked in the build sandbox; axe covers only the rules that can be checked automatically and reported colour contrast on coloured tiles as "incomplete", which a separate computed-contrast test covers; **no manual screen-reader, keyboard-only or zoom review has been done, so no WCAG conformance is claimed**; no performance measurement; no element-by-element comparison with IUPAC/NIST originals.

## Architecture

`src/domain` (identity rules, schemas, isotopes, atomic-weight and electron-configuration parsing) / `scripts` (data build) / `data/raw` (inputs with checksums) / `src/data` (generated JSON, loaders) / `src/lib` (pure logic: filters, colour modes, provenance labels) / `src/features/*` (UI) / `src/features/atom` (pure atom model for the future 3D viewer; it imports nothing from React or three.js). The isotope file loads on demand. Scientific facts are not hard-coded in components; glossary text is checked against the data in tests.
