# Rationale notes (raw material)

These are working notes for the standalone rationale and test-plan piece (slides or an HTML page, built at the end). They are not the final text. Add to them as each part is built. Every entry pairs **what changed** with **why**, tied back to the brief's evaluation criteria.

Evaluation criteria (PDF p.10):
1. Clear hierarchy: does a first-time user know where to look first?
2. Scales across personas without becoming five products
3. Quality of rationale (the why)
4. Accessibility
5. Practicality: would it ship?

---

## 1. Point of view (draft thesis)

- **Each screen answers its persona's one question before it shows anything else.** The persona table in the brief already states each question, so the layout follows that question order instead of a widget inventory.
- **One system, five altitudes.** Every persona uses the same components (answer card, tile, forecast chart, driver breakdown, decision queue, explain drawer). Only scope and emphasis change. This is the answer to "not five different products," and it matches the one shared codebase constraint.
- **Explainability is a feature with one consistent shape**, not a tooltip on every widget.
- **The redesign changes presentation, not data.** No widget lost information. The data-model constraint is respected, and inconsistencies in the current build are surfaced and fixed.

## 2. Problem → change → why

| Brief problem | Change | Why | Criterion |
|---|---|---|---|
| Too many widgets compete; no cue for where to look first | Agency leader opens on one **answer card**: today's value, gap to target, a plain-language sentence with the forecast and what fixes it, and a single primary action ("Review 3 decisions") | The leader's question is "is the force ready?" Four equal tiles made them do the synthesis themselves | 1 |
| Tiles, charts and tooltips don't read as one system | Shared tokens (Inter, one radius and spacing scale, hairline borders), shadcn-style components. Status is always color + shape + label | Cohesion builds trust in a data product. One component library is cheaper to ship | 2, 5 |
| Tiny "i" icon carries all explainability, with inconsistent depth | A labeled **Explain** button on every card opens one drawer. It always has the same four sections: summary → formula → AI and technology → data sources. The **Explain mode** toggle (kept, because it was "working") adds inline one-liners and highlights cards whose numbers come from AI | Discoverable (a word, not a glyph), consistent depth, and it builds on what already worked | 1, 3, 4 |
| Drill-down across levels disorients | A persistent **breadcrumb** (Enterprise › Component › Region › Unit) plus a "Drill into component" menu sorted by readiness. The persona switch moved to the avatar menu, marked "Demo" | Location is always visible, and you can go back up in one click. Persona is identity, not navigation | 1 |
| Charts don't form a hierarchy | Page order follows the leader's questions: readiness → forecast → other signals (tiles) → decisions → drivers | The page reads top-down as a story | 1 |
| *(Found by me)* Three different time controls (View slider, "If ignored by", capacity chart chips) | One global **Horizon** control. The "AI-guided action" toggle became a **Projection** switch (Current path / If decisions approved) | One mental model for time. The scenario is named for what it means | 1, 5 |
| *(Found by me)* Pie chart: 9 slices on a "6-color palette," so colors repeat (Dental and Behavioral both purple, and others) | **Proof point:** ranked horizontal bars in one hue. Names are on the rows. A "today" tick and a delta column at future horizons. Click a row for a detail panel (members, why, regional concentration, linked decision). A table view is included | People rank bar lengths far more accurately than angles. A single hue removes the color-matching task entirely. The detail panel connects the "why" to the decision | 1, 3, 4 |
| *(Found by me)* Numbers disagree across screenshots (91.7% vs 75.0%; 3 Red vs "4 members MRC 3/4"); typo "the the" | One consistent dataset | Conflicting numbers in a readiness tool erode trust faster than clutter does | 5 |

## 3. Accessibility notes
- Status is always shape + color + text: critical = square, warning = triangle, good = circle.
- Chart identity never relies on color alone: direct labels plus a legend, and a single hue for the drivers chart.
- Table view for the drivers chart. Charts have an aria-label summary.
- Explain uses labeled buttons with aria-labels, not icon-only "i" targets.
- Keyboard: every control is a button. Escape closes the drawer and menus. Visible focus ring.
- Target: WCAG 2.1 AA / Section 508.

## 4. Two-week test plan (ideas)
1. **First-look test (5-second test) with agency leaders.** Show the landing page for 5 seconds and ask "Is the force ready? What needs your attention?" Success: they answer both correctly.
2. **Projection comprehension.** Do users read "If decisions approved" correctly as a scenario and not as actual data? Compare with the old "AI-guided action" wording.
3. **Explain discoverability.** Task: "Find out how the 82.3% is calculated." Measure time to find it and whether they trust the answer. Old "i" icon vs new Explain button.
4. **Drill-down wayfinding.** Starting at enterprise, find a specific battalion's top risk, then come back. Count wrong turns.
5. **Driver chart vs pie (A/B).** "Which group drives the most non-readiness, and is it rising?" Compare accuracy and time.
6. **Trust in AI recommendations (Unit commander).** Would they approve a decision based on what's shown? What evidence is missing?

Participants: 5–6 per persona, remote and moderated. Include at least 1 participant with a color-vision deficiency and 1 screen-reader user.

## 5. Open items to add as the build continues
- Unit commander view: notes on how the same components re-scope.
- Tile row proof point.
- Roster table proof point.
- Service member (stretch): mobile and desktop.
