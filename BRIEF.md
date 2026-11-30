# Brief: Vantage Health readiness dashboard redesign

The source of truth for any session or model that continues this work. Assignment PDF: `UIUX_Redesign_Case_Study.pdf`.

## Context
- An interview case study. The call is **Tuesday, Dec 1, 2026**; work time runs until about **4 p.m.** that day.
- Presentation format: a live walkthrough or a recorded Loom. It won't be submitted as a written-only write-up; the rationale and test plan accompany the walkthrough.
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
- **Color:** keep the original beige page background. Orange is the one standard accent, used sparingly: brand ring, current selection, keyboard focus and Ask AI. Action buttons stay dark. Red, amber and green are for status only.
- **Brand:** Vantage Health. The logo is a simple orange circle outline. The product name, "Readiness intelligence", sits beside it at the same type size.
- **Accessibility:** every status pairs color, shape and a text label. The more sides, the more severe: green triangle (On track), amber square (At risk), red pentagon (Critical). The shapes mean status only; rates such as the no-show forecast carry none. Target WCAG 2.1 AA and Section 508.
- **Status words:** one scale everywhere: Critical, At risk, On track. A fact label ("Misses target", "On pace") may replace the word when its shape agrees. For readiness: on track at or above the 90% target, critical under 85% (our assumption), at risk in between.
- The data model and what each widget shows cannot change. Regrouping, progressive disclosure and changing chart form are allowed.
- The design should feel *inspired by* the screenshots and read clearly as a redesign. It is not a pixel-perfect recreation.

## Interaction decisions
- The **persona switcher** (a demo affordance) is in an **avatar menu**, top right. It only sets where you start; the level you're on decides the page. The level selector became the path of dropdowns and the lists you drill through.
- Explain mode stays (the PDF lists it under "what's working"). It replaces the scattered "i" icons as the explainability pattern.
- Every card has a circular function (ƒ) button at its top right that explains that card only, lifting it while the rest of the page blurs. It is sized like an info icon: an 18px circle in a 24px target.
- Ask AI never floats. It is a bare sparkle icon (no button box) at the right end of the context bar, and opens a chat panel on the right that pushes the content left. Only the icon exists so far.
- The projection is a single checkbox, "Projections", off by default. Checkbox labels name the thing, with no verb ("Explain mode", "Projections"). Off: the chart shows the current path and target. On: it adds the dotted "If decisions approved" line across all 120 days (the current path stays solid), and numbers at a future horizon use it. It never changes the horizon. The chart marks the selected day with a dotted orange vertical line. Ticking it draws the new line in from Today to Day 120 (about 1.2 s), then its labels; with reduced motion it just appears.
- Approve and Dismiss are equal width, each with an icon. Dismiss is on the left, Approve on the right.
- Cards stay neutral, the headline readiness card included: no status-colored outline or fill (tried and removed).
- View selectors that only change the display (chart or table) select in neutral, not orange: a light outline, and the selected view's icon filled.
- Charts show x and y axes with gridlines.
- Projections and Explain mode are one checkbox component: box on the left, label on the right, orange with a tick when on. No toggle switches. Labels are text, including "Explain mode". A toast confirms Explain mode on and off. Explanations use no purple: every panel and icon is neutral, with a sparkle and "AI-assisted" on AI numbers. In Explain mode every card gets the same neutral gray edge. Purple is left only on the AI badges.
- Toasts are black with white text, have a dismiss button, and close after 5 seconds, shown by a ring around the button.
- Desktop only for Agency leader and Unit commander: below 768px a "Please use a desktop" message replaces the app, with "Show it anyway" for zoomed desktop users. The PDF mentions mobile only for the Service member ("Personal mobile readiness app"); the message must not apply to that view if it's built.
- The Horizon control is a dropdown on the "Force readiness" title row, ending where the readiness forecast card ends. (A slider like the reference's was tried there and dropped.)
- Context bar order: Projections, Explain mode, Ask AI, separated by white space only, with no divider. The header holds only the brand and avatar. Projections shows on the enterprise page only.
- The selected data group panel is exactly as tall as the chart or table beside it. Its content scrolls, the recommended action stays pinned, and an expand button opens it in a dialog.
- Buttons that jump to the decision queue use the checklist icon.
- The decision card has a "Bundling aggressiveness" dropdown (Conservative, Balanced, Aggressive) under its heading. Only Balanced has figures, so picking another changes the label only, with no on-screen note. Don't invent numbers for the others.
- Information and action are separate. From 1024px wide, "Decision queue" is a card in its own right column that stays in view (trial); narrower screens stack it after the tiles. It reads as a checklist with at most one step open: the top pending one by default, and it can be closed so all are collapsed. Every step leads with the decision's title.

## Drill-down
- One path is built end to end: enterprise → Army National Guard → Texas → 1-901st Infantry Battalion → SSG Ortiz. All four components open. Other regions (two per component or beside Texas) and one "Example battalion" are **examples**: choosable, marked "Not built", and opening a "Not built as part of this demo" page with no figures, no further dropdown, no Explain mode and no button of its own (the dropdowns and Back lead out).
- Every level keeps one order: headline readiness, the level below (lowest first), then the decisions covering it (right column from 1024px; between the two when narrower). Decision state is shared across levels.
- The path is one dropdown per level, label above value, with a chevron between them; the next appears once a level is chosen. Unchosen ones read "All components / regions / units / members", which is also how you go up. Never swap in a differently shaped control. "Enterprise" is in the page subtitle.
- Each level has a hash address and Back works. Going up restores the saved scroll position (it never scrolls to find the row) and marks the row with an orange edge (no visible label; screen readers hear "Last opened"). Member filters, search and list position are kept.
- Every roster row highlights on hover and opens on click (the name is the keyboard control). The record is a **slide-over drawer** (640px) with an overlay at every width; ×, the overlay, Escape or Back closes it, and the open row stays highlighted. Ortiz's is the only record, also opened from the What to watch item about them; other members get their name, DoD ID, subunit and "Not built as part of this demo". The record has **no ƒ button** (the one exception): its explanation always shows along the drawer's foot. "AI-guided action" sits in the header beside ×, with no note under it.
- **Don't invent figures.** Missing ones say so in plain words ("No readiness figure", "Member count not given"), never "source". Component and region pages have no forecast, drivers or tiles.

## Unit commander view
- Same skeleton and components as the Agency leader view: Unit readiness and Impact by day 90, then My service members and No-show forecast. The right column holds the battalion's Decision queue with What to watch below it, and scrolls with the page (the Agency leader queue stays pinned). What to watch is as tall as its items; only when it would run past the last card on the left (No-show forecast) does it stop level with that card and scroll inside. Narrow screens stack the queue, then What to watch, after the first two cards.
- No Horizon or Projections: the source screen gives today and day 90 only. The context bar shows Explain mode and Ask AI.
- Data comes from the case-study screen (in `data.js`, `unit`). Missing and not to be invented: day 30, 60 and 120 values and the third decision.
- **Member rows are sample data**, invented at the user's request (only SSG Ortiz's record comes from the source). They must keep agreeing with the screen's totals. The card has no "Sample members" badge (removed at the user's request); the member explain panel and the rationale page say the rows are sample data.
- The member list scrolls inside its card, five rows in view under a pinned header.
- "AI-guided action" sits on the day-90 result's row, right-aligned with the table; its note sits beside it, or under it on narrower cards.
- Search and "New service request" sit on the member card's title row beside the ƒ button, dropping below the title when the card is narrow.
- Member indicators use the same three words, with the reason underneath: Critical (overdue item), At risk (item due soon), On track (nothing due). Those reasons are an assumption to confirm. "All service members" is the first filter.
- The member counts filter the list. "AI-guided action" shows the day-90 list with bundled requests (20 of 24 ready); it doesn't change the decision queue or the impact bars.
- Assumptions to confirm: 90% unit target; readiness with some approvals is 75.0% plus their expected gain, capped at 83.3%.

## Output
- The prototype lives in `site/` (index.html, styles.css, data.js, app.js). It's a project folder for GitHub Pages. Preview locally with `serve.ps1`.
- **The rationale and test plan are NOT in the prototype.** They will be a separate standalone piece (slides or an HTML page) built at the end. Collect raw material in `docs/rationale-notes.md`, and add an entry there for every design decision as it's made. **`docs/rationale.html`** is the rationale, one US Letter page (print from a browser to get a PDF). Update it when the prototype changes something it states. **The user writes the two-week test plan separately**; don't draft or add it unless asked.
