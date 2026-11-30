# Periodic Table + Interactive Molecular & Matter Studio (Phases 5–9)

This plan expands the verified Periodic Table Explorer into a unified interactive scientific workspace by adding one new top-level destination — **Molecular & Matter Studio** — with three compact internal workspaces (**Bond & Build**, **Chemical Reactions**, and **Matter & Energy**), built on validated offline-first scientific datasets, strict chemical/physical rigor, and lazy-loaded 3D visualizations.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> **Phase Gating Confirmation**: No source code has been modified during planning. Phase 5 will not begin until you explicitly accept Phase 4 and authorize Phase 5 execution, and work will stop after each individual phase (5, 6, 7, 8, and 9) for your review.

> [!IMPORTANT]
> **Existing Regression-Test Compatibility (`Periodic Table | Molecular Studio` Switcher)**:
> Existing Phase 2 regression tests explicitly assert zero `<nav>` landmarks on the Periodic Table (`getByRole('navigation') === 0`) and zero learning-hub destinations (`Start Learning`, `Learn Chemistry`, `Practice`, `quiz`, `molar mass`, `compare`).
> - **Recommended Default**: Implement the two-destination switcher (`Periodic Table` | `Molecular Studio`) as a compact segmented control (`role="tablist"` or `role="group"` inside the main header/toolbar) while keeping zero forbidden learning-hub destinations — preserving all existing Phase 2–4 E2E and unit assertions intact without weakening them.
> - **Alternative**: Use a semantic `<nav aria-label="Workspace">` landmark containing strictly two links (`Periodic Table`, `Molecular Studio`) and update only that single `role="navigation"` count assertion to expect `1` while keeping all forbidden-destination checks intact. Please confirm your preference before Phase 5 starts.

> [!NOTE]
> **Scientific Data Sourcing & Offline Validation Strategy**:
> All molecular structures, reactions, thermochemical constants, and phase-boundary records will be curated into validated local JSON datasets with Zod schemas, source citations, units, uncertainties, measurement conditions, experimental-vs-computed flags, and licence metadata (IUPAC Gold Book terminology, PubChem PUG REST coordinates clearly distinguishing experimental crystal vs computed 3D conformers, NIST Chemistry WebBook / JANAF thermochemistry, and OpenStax Chemistry 2e CC BY 4.0 framing). Zero live external API calls will occur during student interaction.

> [!NOTE]
> **Workspace Hygiene Note**:
> Submitting the Phase 5–9 prompt saved an uploaded text copy inside the static public assets folder. Because zero workspace modifications are permitted during planning, it has been left untouched and will be removed as the first housekeeping step when Phase 5 is authorized so it never enters production builds.

---

## 1. Overview & Core Concept

- **What It Does**: Extends Periodic Table Explorer from atomic structure to molecular bonding, balanced chemical reactions with thermochemistry, and 3D physical phase transitions — all inside one cohesive web application with zero external backend dependencies.
- **Target Audience**: Chemistry students, educators, and self-learners moving progressively from elemental identity (`Z`, isotopes, shells, quantum orbitals) to how atoms bond, react, transfer heat, and change physical state.
- **Core Scientific Separation (Non-Negotiable)**:
  - **Atomic Structure**: Nucleus (protons + neutrons) and quantum-mechanical electron states (preserved exactly from Phases 1–4).
  - **Chemical Bonding**: Electron interactions and electromagnetic forces forming covalent molecules, ionic crystal lattices, metallic lattices, or allotropes — never depicted as nuclear fusion or tiny balls orbiting along shared classical tracks.
  - **Chemical Reactions**: Balanced rearrangements of bonding and atomic connectivity conserving every element and net electric charge, paired with sourced enthalpy changes and labelled schematic vs documented pathways.
  - **Physical Phase Transitions**: Solid, liquid, and gas transformations under validated temperature/pressure boundaries while preserving intact molecular identity (e.g., boiling liquid water keeps intact H₂O molecules rather than splitting them into H and O atoms).
  - **Out of Scope**: Nuclear reactions, plasma ionization models, laboratory glassware/beakers, quizzes, calculators, and standalone course pages.

---

## 2. User Experience & Visual Design

### Key User Flows

1. **Seamless Entry from Periodic Table**:
   - The Periodic Table remains the primary landing screen with its exact existing toolbar, 118-element grid/list, filters, and docked/modal Element Inspector.
   - Inside the Element Inspector, one compact action — **Explore in Molecular Studio** — transfers the active element (and optional selected isotope context) directly into **Bond & Build**, pre-populating the element tray without duplicating the 118-element search or database.
2. **Bond & Build (Phase 6)**:
   - Students pick one or more elements from the shared 118-element selector into a compact element tray with atom-count steppers.
   - The app matches the tray against validated supported species (e.g., `H × 2 + O × 1 → H₂O`; `C + O →` prompts student to choose between supported candidates `CO` and `CO₂`; unsupported combinations honestly explain that no validated structure is available).
   - Students switch between three clearly labelled scientific scales: **Atomic Structure** (reusing the Phase 3 3D Atom Viewer for any selected constituent atom), **Electronic Bonding** (Lewis electron-dot / partial-charge / schematic ion-transfer / delocalized metallic sea diagrams), and **Molecular Structure** (interactive 3D geometry, bond orders, bond lengths/angles, click-to-inspect atom, rotate/zoom/reset).
   - Progressive disclosure panel shows plain-language bonding rationale first, with an expandable **Advanced Details** drawer (electron configuration, formal charge, oxidation states, bond order, polarity, geometry, measured-vs-computed coordinate provenance, and hazard notices where applicable).
3. **Chemical Reactions (Phase 7)**:
   - Students search or choose from a curated catalogue of verified balanced reactions (never fabricating products from arbitrary element mixes).
   - The central stage renders a controlled step-by-step transformation (Play, Pause, Previous, Next, Replay, Speed) alongside a live per-element atom-count and charge-conservation balance table.
   - Reactions without a verified microscopic mechanism are explicitly labelled as **Schematic Transformation** rather than invented mechanisms.
   - An accessible SVG reaction-coordinate profile displays reactant energy, product energy, calculated or sourced $\Delta_r H^\circ$ (`Exothermic: ΔH < 0` vs `Endothermic: ΔH > 0`), and activation barrier $E_a$ strictly where reaction-specific data exists (explicitly distinguishing exothermicity from spontaneity).
4. **Matter & Energy (Phase 8)**:
   - Students choose a substance with validated thermodynamic data (prioritizing **Water (H₂O)** and **Carbon Dioxide (CO₂)**, plus validated elemental/compound additions where phase-boundary data is complete).
   - The 3D container simulates ordered crystalline solid oscillation, cohesive flowing liquid rearrangement, and dispersed high-speed gas motion — preserving intact molecular geometry for molecular substances and labelled honestly as an **Educational Particle Simulation**.
   - Controls provide Temperature and Pressure sliders with explicit units, Heat/Cool buttons, reverse-process toggles across all **six phase transitions** (Melting, Freezing, Vaporization, Condensation, Sublimation, Deposition), Play/Pause, and Reset.
   - Side-by-side accessible charts display the live **Heating/Cooling Curve** ($q = mc\Delta T$ sensible slopes + $q = n\Delta H_{\text{transition}}$ flat isothermal plateaus with clear heat-absorbed / heat-released direction) and an interactive **P–T Phase Diagram** marking solid/liquid/gas regions, phase boundaries, triple point, and critical point (explicitly reporting unsupported substances rather than fabricating diagrams).

### Visual Identity & Theme

- **Aesthetic Continuity**: Preserves the existing Periodic Table Explorer dark scientific instrument palette (`--color-ink: #0b121d` dominant canvas, cool dark slate structural panels with subtle hairline borders, high-contrast crisp off-white primary text, muted slate secondary labels, and restrained functional semantic accents — adhering to 60-30-10 discipline).
- **Typography & Tabular Rigor**: Retains the existing clean sans/mono hierarchy with `tabular-nums` on every formula stoichiometry count, enthalpy value, bond length, bond angle, temperature, and pressure readout so values never jitter during animation or slider interaction.
- **Zero-Pill & Anti-Clop Discipline**: Static metadata (source names, experimental/computed tags, physical states, units) renders as clean typographic separators (`·`, `/`) rather than capsule pill clusters; functional mode switches and steppers use crisp segmented buttons with minimum `44px` touch targets on mobile. No hue-only state signaling — exothermic/endothermic, phase states, and hazard warnings always pair color with clear text and symbols.
- **Responsive Composition**:
  - **Desktop (`>= 1280px`)**: Three-column studio workspace — compact Left selector/tray (`~280–320px`), dominant Center interactive 3D stage (`~50–55%` width, three-point studio lighting, `MeshStandardMaterial`, WebGL context-loss recovery, and accessible 2D SVG fallback), and Right explanation/data/graph deck (`~340–380px`).
  - **Tablet / Mobile (`320px–1023px`)**: Single-column flow keeping the 3D stage visible near the top, compact collapsible controls/explanation sections, `<= 15%` sticky chrome height, `0px` horizontal overflow, and full `prefers-reduced-motion` compliance.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Offline-First Validated Datasets vs. Live PubChem/NIST API Calls**
  - *Chosen Approach*: Curate and validate local JSON datasets at build/test time with strict Zod schemas, provenance entries, measurement conditions, uncertainties, and licence notes.
  - *Why*: Guarantees sub-second deterministic interaction, zero CORS/rate-limit/offline failures, zero fabricated data, and full unit-test verification of every coordinate, stoichiometry balance, and enthalpy equation.
  - *Alternatives Considered*: Live browser fetches to PubChem PUG REST or NIST WebBook — rejected because external endpoints fail offline, lack guaranteed uptime, and risk mixing unverified conformers without explicit human/schema review.

- **Decision 2 — Strict Structural Taxonomy (Molecules vs. Ionic & Metallic Lattices vs. Allotropes)**
  - *Chosen Approach*: Model every species with an explicit `bondingClass` (`molecular-covalent`, `ionic-lattice`, `metallic-lattice`, `covalent-network`) so `NaCl` and `MgO` render as 3D repeating ionic crystal unit-cell lattices (`Na⁺`/`Cl⁻`, `Mg²⁺`/`O²⁻`), metals render as metallic crystal lattices with a schematic delocalized electron cloud, and carbon allotropes (diamond 3D tetrahedral network, graphite layered sheets) use dedicated structures.
  - *Why*: Eliminates the most common chemistry-app misconception (drawing NaCl as a lone diatomic molecule with a covalent stick).

- **Decision 3 — Lazy-Loaded Studio Architecture Preserving Periodic Table Speed**
  - *Chosen Approach*: Load the entire Molecular & Matter Studio — and each internal workspace (`Bond & Build`, `Chemical Reactions`, `Matter & Energy`) plus their 3D scenes and scientific datasets — behind dynamic `React.lazy()` boundaries. Keep strictly **one active WebGL `<Canvas>`** mounted at any moment.
  - *Why*: Keeps the Periodic Table initial load bundle (`index.js` + `App.js`) completely unchanged, prevents WebGL context exhaustion across mobile/desktop browsers, and shares Three.js geometries/materials cleanly with deterministic disposal on unmount.

- **Decision 4 — Educational Particle Model vs. Full Molecular Dynamics Engine**
  - *Chosen Approach*: Implement a deterministic, zero-GC, physics-informed 3D educational particle simulation driven by validated phase boundaries (`T`, `P`, triple point, critical point) using `InstancedMesh` for atoms/molecules, clearly labelled as an educational particle simulation.
  - *Why*: Delivers smooth 60fps transitions across solid, liquid, and gas (preserving rigid intact H₂O/CO₂ geometries) on modest hardware and software WebGL without shipping a heavy physics engine or pretending to run ab-initio molecular dynamics.

---

## 4. Technical Architecture & Data Strategy *(Technical Reference)*

### System & Component Architecture

```text
┌──────────────────────────────────────────────────────────────────────────────┐
│                         Application Shell & History                          │
│   Top Switcher: [ Periodic Table ]  |  [ Molecular Studio ]                  │
│   Hash Router & State Persistence (#element=C | #studio=bond|reactions|matter)│
└───────────────────┬───────────────────────────────────────┬──────────────────┘
                    │ (Initial Load — Zero Studio Cost)     │ (Lazy Loaded)
                    ▼                                       ▼
┌───────────────────────────────────────┐ ┌────────────────────────────────────┐
│    Existing Periodic Table Explorer   │ │     Molecular & Matter Studio      │
│  • 118 Elements + Filters + Modes     │ │  Compact Sub-Toolbar:              │
│  • Element Inspector + 3D Atom Viewer │ │  [Bond & Build][Reactions][Matter] │
│  • Action: "Explore in Molecular      │ └─────────┬────────────┬─────────────┘
│    Studio" ───────────────────────────┼───────────┘            │
└───────────────────────────────────────┘           │            │
                                    ┌───────────────┼───────┐    │
                                    ▼               ▼       │    ▼
                          ┌──────────────┐ ┌──────────────┐ │ ┌──────────────┐
                          │ Bond & Build │ │  Reactions   │ │ │Matter&Energy │
                          │ • Tray (118) │ │ • Verified   │ │ │ • T/P Sliders│
                          │ • Candidate  │ │   Catalogue  │ │ │ • 6 Phase    │
                          │   Matcher    │ │ • Atom/Charge│ │ │   Transitions│
                          │ • 3 Scales:  │ │   Balancer   │ │ │ • Heating    │
                          │   Atomic /   │ │ • Timeline   │ │ │   Curve SVG  │
                          │   Electronic │ │   Playback   │ │ │ • P-T Phase  │
                          │   / 3D Mol   │ │ • Energy SVG │ │ │   Diagram    │
                          └──────┬───────┘ └──────┬───────┘ │ └──────┬───────┘
                                 └────────────────┼─────────┘        │
                                                  ▼                  ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│            Shared Lazy 3D Visualization Layer (Single Active Canvas)         │
│  • Reuses existing R3F Canvas, OrbitControls, WebGL2 Detection & 2D Fallback │
│  • Molecule/Lattice Instanced Renderer  • Reaction Stage  • Particle Box     │
│  • Zero-GC useFrame loops, frameloop="demand" when idle, GPU dispose hooks   │
└───────────────────────────────────────┬──────────────────────────────────────┘
                                        │ reads validated pure outputs only
                                        ▼
┌──────────────────────────────────────────────────────────────────────────────┐
│         Pure Scientific Domain & Offline Validated Data Layer                │
│  Domain Schemas (Zod): ElementRecord (reused), AtomInstance, SpeciesRecord,  │
│  BondRecord, MolecularStructureRecord, ReactionRecord, ThermodynamicRecord   │
│  Pure Calculators: Candidate Matcher, Formal Charge/Lewis Helper,            │
│  Stoichiometry & ΔrH° Calculator, Sensible/Latent Heat & Phase-State Solver  │
└──────────────────────────────────────────────────────────────────────────────┘
```

### Domain Data Models & Pure Scientific Rules

All new schemas live strictly outside rendering components and reuse the existing `ProvenanceEntry` (`sourceId`, `status`, `note`) and `SourceRecord` (including explicit `licence.status`) pattern:

- **`ElementRecord` (Reused)**: Existing 118-element verified dataset (`elements.json`) + lazy `isotopes.json`.
- **`AtomInstance`**: Links a specific site in a structure to `elementNumber`, optional `massNumber` (isotope), 3D coordinates `[x, y, z]` (Å), formal charge, optional partial charge indicator, and site label.
- **`SpeciesRecord`**: Unique `id`, IUPAC/common name, formula, `bondingClass` (`molecular-covalent` | `ionic-lattice` | `metallic-lattice` | `covalent-network`), standard phase at 298.15 K / 101.325 kPa, constituent element counts, standard molar enthalpy of formation $\Delta_f H^\circ$ (with phase, T, P, units, uncertainty, and provenance), hazard disclosures (e.g., CO toxicity, H₂ flammability, Na/Cl₂ reactivity), and educational summary.
- **`BondRecord`**: Connected atom indices, `bondType` (`nonpolar-covalent` | `polar-covalent` | `ionic-electrostatic` | `metallic-delocalized`), bond order (`1`, `2`, `3`, or `delocalized` / `lattice`), bond length (pm / Å) and bond angle (°) where sourced, electronic interpretation, and provenance.
- **`MolecularStructureRecord`**: Links `speciesId` to `AtomInstance[]`, `BondRecord[]`, VSEPR/crystal geometry (`linear`, `bent`, `trigonal-planar`, `trigonal-pyramidal`, `tetrahedral`, `rock-salt-fcc`, `diamond-cubic`, `graphite-hexagonal`), molecular dipole/polarity classification, lattice repeat metadata (for ionic/metallic/network solids), and explicit coordinate basis (`experimental-xray`, `experimental-spectroscopic`, or `computed-conformer` — never mislabelling computed conformers as experimental).
- **`ReactionRecord`**: Balanced `reactants` and `products` (each referencing a valid `speciesId`, stoichiometric coefficient $\nu$, and physical phase), reaction conditions (`temperature`, `pressure`, `catalyst`, `ignition/initiation`), `mechanismStatus` (`documented-steps` vs `schematic-only`), step timeline definitions, reaction enthalpy ($\Delta_r H^\circ$ verified by pure calculation $\sum \nu \Delta_f H^\circ_{\text{products}} - \sum \nu \Delta_f H^\circ_{\text{reactants}}$ against sourced values with uncertainty), optional sourced activation energy $E_a$ (null if unsourced — never invented), and safety note.
- **`ThermodynamicRecord`**: Links `speciesId` to molar mass, temperature/pressure validity bounds, solid/liquid/gas specific heat capacities $c_p$ (explicitly preserving $\text{J}\cdot\text{g}^{-1}\cdot\text{K}^{-1}$ vs $\text{J}\cdot\text{mol}^{-1}\cdot\text{K}^{-1}$ distinctions), $\Delta_{\text{fus}} H^\circ$, $\Delta_{\text{vap}} H^\circ$, $\Delta_{\text{sub}} H^\circ$ (where applicable), melting/boiling/sublimation curves, triple point $(T_t, P_t)$, critical point $(T_c, P_c)$, density by phase, measurement conditions, and provenance.

### Interactive Component & URL/History State Mapping

- **Destination & Sub-Workspace Routing**: Extend the pure URL hash navigation module so existing `#element=Fe` URLs continue working identically, while Studio states map cleanly to shareable hash URLs (`#studio=bond&species=H2O`, `#studio=reactions&rxn=ch4-combustion`, `#studio=matter&substance=H2O`).
- **History & Focus Preservation**: Pushing destination switches and inspector opens onto `window.history` keeps browser Back/Forward, `Escape` overlay dismissal, and focus restoration consistent across both Periodic Table and Molecular Studio. Switching between Periodic Table and Molecular Studio preserves the Periodic Table's active filters/mode and the Studio's active element tray/species selection.
- **Error & Fallback Boundaries**: Every lazy Studio workspace and 3D canvas wraps in a dedicated Error Boundary + WebGL2 fallback (rendering crisp accessible 2D SVG Lewis/structure/particle diagrams when WebGL 2 is unavailable).

---

## 5. Gated Phase Roadmap & Acceptance Criteria (Phases 5–9)

Each phase executes strictly one at a time, runs its new unit/data/E2E acceptance checks **plus** the entire existing Periodic Table regression suite (`typecheck`, `lint`, `217+` Vitest tests, `235+` Playwright + axe tests, fresh `npm run build`), reports modified/new files, scientific sources, and screenshots, and **stops for your explicit approval** before starting the next phase:

- **Phase 5 — Scientific Architecture & Data Foundation**:
  - Implement all domain Zod schemas, pure calculators (species matcher, stoichiometry/charge validator, $\Delta_r H^\circ$ solver, heat & phase-boundary solver), and the validated offline initial catalogue (`H₂`, `O₂`, `N₂`, `H₂O`, `CO₂`, `CO`, `CH₄`, `NH₃`, `NaCl`, `MgO`, diamond & graphite carbon allotropes, plus initial verified reactions and Water / CO₂ thermodynamic records with full provenance & licence metadata).
  - Add top-level destination switcher (`Periodic Table | Molecular Studio`), `Explore in Molecular Studio` entry button in the Element Inspector, lazy-loaded Studio shell, and comprehensive domain/data unit tests.
  - Remove the stray prompt upload from `public/assets/aistudio/` so `dist/` stays clean.
- **Phase 6 — Bond & Build (Interactive Molecular Builder)**:
  - Build the 118-element tray selector, supported-candidate matcher (with multi-candidate selection and honest unsupported messaging), three scale views (**Atomic Structure**, **Electronic Bonding**, **Molecular Structure**), interactive R3F 3D molecule & crystal lattice renderer (`H₂`, `O₂`, `H₂O`, `CO₂`, `NH₃`, `CH₄`, `NaCl` rock-salt lattice, `MgO` rock-salt lattice, diamond/graphite), atom click-inspection, progressive explanation + Advanced Details drawer, and 2D fallback.
- **Phase 7 — Chemical Reactions & Energy Simulator**:
  - Build the verified reaction catalogue & search, balanced equation + per-element atom & charge conservation table, step-by-step controlled 3D transformation player (Play/Pause/Prev/Next/Replay/Speed) distinguishing documented steps from labelled schematic transformations, $\Delta_r H^\circ$ calculation panel, and accessible reaction-coordinate energy diagram (showing $E_a$ only when reaction-specific data is sourced).
- **Phase 8 — Matter & Energy (3D States of Matter & Phase Transitions)**:
  - Build the instanced 3D educational particle container (preserving intact molecular units such as H₂O and CO₂ across all transitions), six reversible phase transitions (Melting, Freezing, Vaporization, Condensation, Sublimation, Deposition), Temperature & Pressure controls tied to validated phase data, live sensible/latent Heating & Cooling Curve ($q = mc\Delta T$, $q = n\Delta H$), and interactive P–T Phase Diagrams for Water and Carbon Dioxide (reporting unsupported substances honestly).
- **Phase 9 — Integration, Performance, Accessibility & Final QA**:
  - Verify Periodic Table initial-load bundle isolation (zero Studio code loaded on `/`), single active WebGL `<Canvas>` and GPU cleanup across all transitions, WCAG 2.2 AA contrast + `axe-core` + keyboard walkthrough across `320px`, `390px`, `768px`, `1024px`, `1280px`, and `1440px`, complete scientific/provenance/licensing audit, fresh production build, and clean archive export.
