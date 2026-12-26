# Periodic Table Explorer

One standalone periodic table. React 19, Vite 8, TypeScript (strict), Tailwind CSS v4, Zod, Three.js and React Three Fiber v9. No account, no backend, no paid API: everything runs locally from bundled scientific datasets.

**Status: v7.57.3.** Scientific Method section in Acids/Bases/Chemicals (Observation → Question → Hypothesis → Prediction → Experiment → Analysis → Conclusion, interactive steps, real panel → tray → beaker example with pH predictions 1.00/7.00/13.00/vinegar 2.88) plus Observation/Theory/Experiment tabs on every compound detail (Observation open by default, missing photo/pH/lab data labelled honestly). (v7.57.2: Chemicals detail legend/buttons compact (small legend text, 36px controls, fullscreen note removed, taller 380/480px 3D canvas) so the 3D view gets the space.) (v7.57.1: Ten small mistakes fixed: balancer plain-charge superscript (Ba2+ not Ba₂+), CSV negative numbers stay numbers, canonical + og:url, skip link, no duplicate h1/main in modals, price benchmark labelled indicative (not live spot) with FX source, Compare predicted values labelled, tile text floor 0.5rem, pre-paint saved theme (no dark flash), 32px reaction count buttons, service worker precaches static chunks only and prunes old hashed assets, stoichiometry invents no catalyst mass. (v7.57.0: Teacher-audit structure fixes: fatty-chain valence exact (biodiesel is methyl oleate C19H36O2 with a -COOCH3 ester head, not soap COONa), polymer-specific fragments (PTFE C6F12 with no H, PP methyls CH3, polystyrene ipso C valence 4), exact sugars (glucose 6-ring vs fructose 5-ring, ribose/deoxyribose 5-rings, polysaccharide/uronic/glucosamine units with exact counts), true graphene honeycomb (degree ≤3), Study mini-table columns fixed (O/S/Se/Te in group 16, halogens 17, noble gases 18), curated connectivity (sodium benzoate closed ring, methyl orange Na+ sulfonate with N=N, methylene blue Cl-, MgCO3 carbon bonded to all 3 O, bleach Cl-O single), representative fragments for graphite/diamond/sulfur/phosphorus/fullerene C60 (60 C, degree 3, 90 bonds)/silica network, structured pH markers (caffeine no coffee-pH marker, amino acids no invented 6–8, boric/H2S/HCN 'about' values parse), silicone PDMS with methyls, haemoglobin FeN4 heme, polycarbonate bisphenol A C15H16O2 + carbonate link, and Study pH wording (strength ≠ concentration, 0–14 not hard limits, neutral ~7 at 25 °C only). (v7.56.1: Mixture detail order fixed (Abuzer screenshot): 3D view, then Show electrons + Rotate buttons directly under it, then component chips, then "Why these parts?" as short labelled bullets (What is it? / Why these pieces? / each piece role / real example / Remember) instead of a paragraph wall — petrol, diesel, LPG, CNG specific, all other mixture scenes structured the same way. (v7.56.0: Chemicals detail/mixture/photo zoom buttons removed (scroll/pinch/double-tap zoom with a small hint, Abuzer: buttons only took space); mixture 3D gained a Show electrons toggle drawing a yellow shared pair at every bond midpoint with an exact shared-pair count, plus a simple-English "Why these parts?" explanation (petrol: 100+ hydrocarbons, octane rating is a comparison scale, not pure octane; diesel cetane, LPG propane+butane, CNG mostly methane); search is now global across Acids+Bases+Chemicals with section badges on cards and clearing returns to your section (petrol is findable from Acids). Every Acids/Bases/Chemicals entry now has a 3D structure: the 86 mixtures/polymers/classes/materials (petrol, diesel, CNG, LPG, hydrocarbons, plastics, alloys, everyday mixtures) show representative multi-molecule scenes with typical parts and shares labelled honestly (a mixture has no single molecule), and 20 formerly atom-count-only complex compounds (caffeine, aspirin, paracetamol, ibuprofen, TNT, picric acid, DDT, RDX, nicotine, pyridine, glyphosate, triflic acid, fluorometallate acids, peroxide acids, nitroglycerin, thiosulfate) now draw their curated exact bond connectivity; plaster of Paris keeps the honest atom-count model because its water is fractional. The Acids/Bases/Chemicals header collapses while scrolling down — title description and group chips hide, a slim section-tabs + search bar stays so cards get the screen; scrolling up or back to the top brings the full header back (v7.54.0 separate sections below). Acids, Bases and Chemicals are now separate sections: the list shows only the chosen section (Acids first), scrolling auto-loads more cards inside it until the section finishes (no Load more button), and at the end switch cards offer both other sections (Acids end → Bases/Chemicals, Chemicals end → Acids/Bases), with shown/total progress for the section; search works across all three sections and Learn stays separate. Phases 1–4 are complete (data provenance, Periodic Table UI, interactive 3D atom viewer, production engineering/release audit), and the app has since grown a Reaction Lab, an Acids, Bases & Chemicals beginner section (399 real chemicals in three honest groups, including 122 major known acids, 79 major known bases and 198 major known chemicals from every subject; mixtures like petrol labelled as mixtures, pH only as approximate ranges, real-world Wikimedia Commons photos with author/licence credit on 308 of 399 detail pages (honest photo audit v7.37.0 removed wrong/diagram/unverifiable photos) and an honest no-photo box for the rest, plus a Learn area with 4 rich sections on acids, bases and chemicals in daily life (acids/bases/pH, reactions you will actually meet, chemicals in real life, safety and honest limits) in simple words with real examples, and a clean ball-and-stick 3D bond view (v7.39.0: spaced labelled atoms, single/double/triple sticks, plain-word bond sentences that highlight in 3D, electron pairs only on Show electrons)), a footer **Chemistry Study** section (v7.52.0, teacher-audit fixes v7.52.1, organic basics v7.53.0 — acid/base identification by formula plus Chapter 5 Organic Basics: methane CH₄ tetrahedron, methyl –CH₃, alkyl groups and the alkane series A to Z, each with its own 3D visual — group/outer-electron wording corrected (halogens 7 outer in group 17, noble gases full shell in group 18), Book Chapter 5/6/7 labels visible in the UI, shared-pair dots on every covalent bond: no class-level wording, just Study; Chapter 1 Chemistry Basics — matter/states, element/compound/mixture, changes and separation — then the three chemistry chapters of the Federal Board (FBISE) General Science book published by the National Book Foundation in book order: book Chapter 5 Periodic Table (groups/periods, atomic number and electron arrangement of the first 18, reading an element box, the 10-family explorer, metals/non-metals/metalloids and uses), book Chapter 6 Chemical Reactions and Bonding (ionic, covalent, reactions, equations, formulas), book Chapter 7 Acids, Bases and Salts (indicators, identifying acids/bases by formula, pH, neutralisation, salts and uses), then Chapter 5 Organic Basics (methane, methyl, alkyl, alkanes). 22 lessons in simple English written in our own words, not copied from the book; every lesson has a definition, detail points, a real example, its own different topic-matched canvas 3D visual with Play/rotate/zoom (the solid/liquid/gas example appears only in the basics lesson), and a remember/common-mistake limit; search and saved progress, no quiz), and a Quantum Periodic Table with heat-driven phases and a Lab Measure section (below).

## Runtime & Cross-Platform Setup

- **Node.js 22.12 or newer in the 22 line** (`engines`: `>=22.0.0`; `.nvmrc`: `22`). Built and verified on Node 22.23.5.
- **Package manager**: The repository tracks `bun.lock` (`bun install`, verified with Bun 1.4.4). Standard Node npm scripts (`npm run dev`, `npm run build`, `npm test`, `npm run typecheck`, `npm run lint`) work identically on **Windows (Command Prompt / PowerShell), macOS, and Linux** without POSIX-only shell syntax.
- `npm run build` runs `tsc -b && vite build`, with `vite.config.ts` ensuring production React optimization even when an outer container shell sets `NODE_ENV=development` (no extra dependencies, single `bun.lock` preserved).
- In development (`vite.config.ts`), `server.allowedHosts` uses an explicit allowlist (`localhost`, `127.0.0.1`, and the exact configured preview host, optionally extended via `PREVIEW_ALLOWED_HOST`).
- **SEO & canonical URL safety**: Leave `VITE_SITE_URL` unset for local/preview builds (`robots` defaults to `noindex, nofollow`, `dist/robots.txt` sets `Disallow: /`, and no canonical URL or `sitemap.xml` is emitted so preview hostnames cannot be indexed). Set `VITE_SITE_URL=https://your-real-domain` at build time for a public deployment to emit `index, follow`, `<link rel="canonical">`, `og:url`, absolute social image URLs, `dist/robots.txt` (`Allow: /` + `Sitemap:`), and `dist/sitemap.xml`.

## What works today

| Area | State |
|---|---|
| One toolbar (search with `Ctrl+K` / `Cmd+K`, Table/List, colour mode, Period, Group, Block, State, Reset) and one status line | Implemented & verified |
| 118-element periodic table (18 columns, f-block rows below) and list view (list default below 768 px) | Implemented & verified |
| Element inspector: docked panel from 1280 px, modal sheet below. **Back to table**, Escape, browser Back/Forward (`#element=Fe`) | Implemented & verified |
| Responsive state persistence: selected element, isotope, Shell/Orbital mode, selected orbital, Electron Motion toggle, and 3D camera angle persist across breakpoint changes | Implemented & verified |
| Interactive 3D Atom Viewer for all 118 elements: Shell Model (static default + optional **Electron Motion: OFF / ON** with inclined shell planes and `prefers-reduced-motion` support) and Orbital Model (real spherical harmonics `s`, `p`, `d`, `f` with phase lobes and Hund occupancy) | Implemented & verified |
| Lazy-loaded & split bundle architecture: initial load ships only `index`, `vendor-react`, `vendor-zod`, `elements-data`, and `App` (0 B of 3D or isotope data); opening an element lazy-loads `isotopes`, `AtomCanvas`, `vendor-r3f`, and `vendor-three` in parallel; Orbital geometry (`OrbitalViewer3D`) loads only on switching to Orbital Model; graceful accessible 2D schematic fallback when WebGL 2 is unavailable | Implemented & verified |
| Scientific confidence labels: Critically evaluated, Compiled from a secondary source, Predicted, Estimated, Unverified, Unknown, and Derived by this app | Implemented & verified |
| CIAAW 2024 atomic weights (70 standard, 14 intervals, 34 bracketed mass numbers), 3,557 isotopes, glossary definitions, and prominent CIAAW/IUPAC attribution | Implemented & verified |
| Quantum Periodic Table: 0–6,000 K log-scale heat bar, per-tile phase letter (S/L/G/?), specimen photos, market pricing | Implemented & verified |
| Lab Measure: phase-aware measurement at the selected heat and pressure — solid by balance (mg/g/kg/tonne), liquid by cylinder (mL/L), gas by volume at temperature + pressure (ideal gas, diatomic particles such as O₂ handled), same sample mass kept across melting/boiling, safety notes and shareable URL state | Implemented & verified |
| Reaction Lab with 3D bonding views | Implemented & verified |
| Acids, Bases & Chemicals: three option sections (Acids 122, Bases 80, Chemicals 198) with subgroup chips, simple pH scale, search, expandable beginner cards; mixtures have no single formula, pH is approximate with its condition | Implemented & verified |

## Commands

```bash
bun install                               # install from bun.lock (Windows / macOS / Linux)
npm run dev | build | preview | test | typecheck | lint
npm run data:build                        # rebuild src/data/*.json from data/raw/
python3 scripts/extract_mendeleev.py      # refresh data/raw/mendeleev-extract.json (pip install mendeleev==1.3.0 periodictable)
npx playwright install chromium && npx playwright test        # real-browser E2E + axe-core tests at 320, 390, 768, 1024 and 1440 px
PW_CHROMIUM_PATH=/path/to/chrome npx playwright test          # use an existing Chromium binary
```

## Navigation model

- Opening an element **pushes** a history entry (`#element=Fe`); browser Back and Forward walk through previously opened elements.
- **Back to table**, **Escape**, and browser Back perform the same close/back action. If an element was opened from a pasted URL with no prior app entry, Back replaces the URL with the clean root path instead of leaving the site.
- **Ctrl+K** / **Cmd+K** focuses and selects the search input. **Escape** closes an open glossary definition first, clears search text when focused in search, or closes the inspector.
- **Enter** on a focused tile opens it; **Arrow keys** move between tiles in the periodic table grid; **Backspace** is never intercepted.

## Data, sources and provenance

`src/data/elements.json` carries `meta.sources` (each with a licence status), `meta.fieldStatus` (dataset-wide summary), and on every element `provenance`: 21 properties (`2,478` entries total), each with `sourceId`, `status`, and an optional note.

| Property | Source | Notes |
|---|---|---|
| Atomic weight | **CIAAW 2024** table (`data/raw/ciaaw-2024.json`) | 70 standard values with uncertainty; 14 intervals (`H, Li, B, C, N, O, Mg, Si, S, Cl, Ar, Br, Tl, Pb`) with conventional values stored alongside; Zr, Gd, and Lu reflect 2024 revisions |
| Mass number (34 radioactive elements) | CIAAW radioactive-elements page (NUBASE2020) | Bracketed mass number of longest-lived isotope (`Mt 278`, `Rg 282`) |
| Melting, boiling, density, molar heat, electronegativity, electron affinity, abundances | CRC Handbook values via `mendeleev` 1.3.0 | Fixed rule for allotropes; community fallback where CRC has no value |
| First ionization energy | NIST Atomic Spectra Database via `mendeleev` | Critically evaluated |
| Isotope data | IUPAC/AME and NUBASE2020 via `mendeleev` | 3,557 isotopes, loaded on demand |
| Oxidation states | Wikipedia-derived table via `mendeleev` | CC BY-SA (`share-alike`) |
| Uses, occurrence, name origin, discovery, thermal conductivity | Text in `mendeleev` (`mendeleev-text`, 590 entries) | Original upstream source not stated (`unverified`) |
| Physical state, appearance, electron configuration, namer | Community dataset (`418` non-null values: `334` unverified, `61` predicted, `23` estimated; plus `141` unknown) | No upstream LICENSE; Wikipedia summaries/links removed |

## Licensing (factual findings, not legal advice)

- **Educational / non-commercial use**: CIAAW's Impressum (`https://ciaaw.org/impressum.htm`) permits free educational reproduction and electronic dissemination of CIAAW/IUPAC atomic-weight data provided prominent acknowledgement (source reference, copyright symbol, IUPAC/CIAAW name, and publication year) is displayed. This acknowledgement appears on the main screen and beside every atomic weight. Translations require prior approval from the relevant IUPAC National Adhering Organization.
- **Commercial release**: **Not cleared.** CIAAW requires contacting the CIAAW Secretariat for commercial use. In addition, `mendeleev-text` (590 entries), CRC/NIST/NUBASE values via `mendeleev` (`unverified`), Wikipedia-derived oxidation states/estimates (`share-alike` CC BY-SA), and the unlicensed community dataset (`418` non-null values) require licensing review or replacement with clearly licensed primary sources prior to any commercial distribution.

## Production Security Headers (Deployment Reference)

Because this application compiles to static assets (`dist/`), configure these HTTP headers on your static host or CDN before public deployment:

```http
Strict-Transport-Security: max-age=31536000; includeSubDomains
X-Content-Type-Options: nosniff
Referrer-Policy: strict-origin-when-cross-origin
X-Frame-Options: DENY
Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()
Content-Security-Policy: default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob: https://upload.wikimedia.org https://thumb.wikimedia.org https://cdn.ncbi.nlm.nih.gov; font-src 'self'; connect-src 'self'; worker-src 'self' blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'
```

Cache recommendations: serve `/assets/*` (content-hashed JS/CSS) with `Cache-Control: public, max-age=31536000, immutable`, and `/index.html`, `/robots.txt`, `/sitemap.xml`, `/manifest.webmanifest` with `Cache-Control: public, max-age=0, must-revalidate`. (If embedding in an authorized host iframe, replace `X-Frame-Options: DENY` and `frame-ancestors 'none'` with explicit allowed origins.)

## Verification scope and limits

- **Automated**: TypeScript (`npm run typecheck` / `tsc -b`), `oxlint` (`npm run lint`), Vitest unit & integration suite (`npm test`), cross-platform `npm run build` (`tsc -b && vite build`), Playwright E2E + `axe-core` suite across 5+ viewports in headless Chromium, and lab performance measurements against `vite preview`.
- **Known limits**: Browser testing ran in headless Chromium on Linux only (**Firefox and WebKit/Safari were not tested** in this environment). Performance metrics are **lab measurements only**, not real-user field CrUX telemetry. Accessibility combines automated `axe-core` checks with scripted keyboard/focus/contrast verification; full manual assistive-technology testing with NVDA/JAWS/VoiceOver is recommended before claiming full WCAG 2.2 AA conformance. Element data has not been independently audited element-by-element against original IUPAC/NIST PDFs.

## Architecture

`src/domain` (schemas, isotopes, atomic-weight & electron-configuration parsing) / `scripts` (data build) / `data/raw` (raw sources + checksums) / `src/data` (generated JSON, lazy isotope loader) / `src/lib` (pure filters, colour modes, provenance labels) / `src/features/explore`, `table`, `detail`, `chemicals`, `learn` (UI & responsive state), `src/hooks`, `src/state` / `src/features/atom` (pure atom/shell/orbital math + lazy-loaded Three.js/R3F 3D Shell & Orbital viewers + accessible 2D SVG fallback).
