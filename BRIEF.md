# Brief: Vantage Health readiness dashboard redesign

The source of truth for any session or model that continues this work. Assignment PDF: `UIUX_Redesign_Case_Study.pdf`.

## Context
- An interview case study, due for an interview on Monday or Tuesday (Nov 30 to Dec 1, 2026).
- Presentation format: a live walkthrough or a recorded Loom. No written write-up.
- The product is "Vantage Health," an AI readiness-intelligence dashboard for a federal health agency tracking reserve-component (Guard/Reserve) medical readiness.

## Scope
| Priority | Item |
|---|---|
| 1 | **Agency leader** (enterprise view) |
| 1 | **Unit commander** (battalion view) |
| Proof point 1 | "What feeds this forecast" **pie chart**: full redesign |
| Proof point 2 | **Tile row** (KPI tiles) |
| Proof point 3 | **Roster table**, if time allows |
| Stretch | **Service member**: mobile + desktop |

## Visual and system rules
- **Inter only.** No serif typefaces anywhere. This is a deliberate redesign decision.
- **Phosphor icons** for every icon.
- One cohesive component system, using shadcn/ui or Base UI as the visual reference. Not a full component build, but every element must look like it comes from the same system: shared tokens, radii, spacing, states.
- **Brand:** Vantage Health. The logo is a simple orange circle.
- **Accessibility:** every status pairs color with a shape (red square, amber triangle, green circle). Target WCAG 2.1 AA and Section 508.
- The data model and what each widget shows cannot change. Regrouping, progressive disclosure and changing chart form are allowed.
- The design should feel *inspired by* the screenshots and read clearly as a redesign. It is not a pixel-perfect recreation.

## Interaction decisions
- The **persona switcher** and the **level/altitude selector** (both demo affordances) move into an **avatar menu**, top right.
- Explain mode stays (the PDF lists it under "what's working"). It replaces the scattered "i" icons as the explainability pattern.

## Output
- The prototype lives in `site/` (index.html, styles.css, data.js, app.js). It's a project folder for GitHub Pages. Preview locally with `serve.ps1`.
- **The rationale and test plan are NOT in the prototype.** They will be a separate standalone piece (slides or an HTML page) built at the end. Collect raw material in `docs/rationale-notes.md`, and add an entry there for every design decision as it's made.
