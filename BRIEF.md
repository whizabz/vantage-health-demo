# Brief: Vantage Health readiness dashboard redesign

The source of truth for any session or model that continues this work. Assignment PDF: `UIUX_Redesign_Case_Study.pdf`.

## Context
- An interview case study. The call is **Tuesday, Dec 1, 2026**; work time runs until about **4 p.m.** that day.
- Presentation format: a live walkthrough or a recorded Loom. It won't be submitted as a written-only write-up; the rationale and test plan accompany the walkthrough.
- The web piece has **three tabs** (separate pages sharing one style): **Rationale** (`index.html`), **How it was built** (`history.html`, a curated timeline of prompts and course corrections taken from the build log and saved sessions; its counts are typed in, so update them if it's refreshed) and **Testing approach** (`testing.html`, concept testing and usability testing shown visually: participants, session, two-week timeline, eight flip cue cards with a pass mark and fallback each). Tab order: Rationale, Testing approach, How it was built. Quote only what was really said, and keep personal details out of the history. **How it was built** also has a **Design decisions** section (type, icons, components, color), each with a specimen.
- The **web version of the rationale** is built: `site/bts/index.html` (annotated screenshots beside the text, responsive, opens straight from the file). It lives inside `site/` so the prototype can link to it: avatar menu → **BTS** (behind the scenes, new-tab icon), and each of its three pages has **View prototype** (new-tab icon) at the top. Publishing `site/` publishes these pages too. From 1100px wide a **contents list** floats on the left and marks the section being read; narrower screens show the same links as chips under the introduction. Selecting a screenshot enlarges it in a **lightbox** over the page (clean, without circles). If the prototype changes, serve it, run `node docs/capture.mjs`, check every circle and note, and update the text. The one-page `docs/rationale.html` stays; keep the two in agreement. The page is not published anywhere, and it uses no screenshots from the assignment PDF.
- The product is "Vantage Health," an AI readiness-intelligence dashboard for a federal health agency tracking reserve-component (Guard/Reserve) medical readiness.

## Scope
| Priority | Item |
|---|---|
| 1 | **Agency leader** (enterprise view) |
| 1 | **Unit commander** (battalion view) |
| Proof point 1 | "What feeds this forecast" **pie chart**: full redesign |
| Proof point 2 | **Tile row** (KPI tiles): built |
| Proof point 3 | **Roster table**: built |
| Dropped | **Service member** view and the **Ask AI** panel won't be built (decided Dec 1) |

## Visual and system rules
- **Inter only.** No serif typefaces anywhere. This is a deliberate redesign decision.
- **Phosphor icons** for every icon.
- One cohesive component system, using shadcn/ui or Base UI as the visual reference. Not a full component build, but every element must look like it comes from the same system: shared tokens, radii, spacing, states.
- **Color:** keep the original beige page background. Orange is the one standard accent, used sparingly: brand ring, current selection, keyboard focus and Ask AI. Action buttons stay dark. Red, amber and green are for status only. **No orange edge or fill on rows:** a selected or open row has a neutral fill.
- **Brand:** Vantage Health. The logo is a simple orange circle outline. The product name, "Readiness intelligence", sits beside it at the same type size.
- **Accessibility:** every status pairs color, shape and a text label. The more sides, the more severe: green triangle (On track), amber square (At risk), red pentagon (Critical). The shapes mean status only; rates such as the no-show forecast carry none. Target WCAG 2.1 AA and Section 508. No full audit is planned before the call.
- **Preferences:** accessibility options are ordinary preferences. List them with the others; never group or label them as "Accessibility". **Preferences** sits in the avatar menu and opens a dialog with one list: Motion (follow device, reduced), Contrast (standard, increased), Chart notes (on hover, always shown), Table density (comfortable, compact) and Confirmation messages (close automatically, stay until closed). Choices apply at once and are saved in the browser; unchosen motion and contrast follow the device. No text size setting: the browser handles it.
- **Status words:** one scale everywhere: Critical, At risk, On track. A fact label ("Misses target", "On pace") may replace the word when its shape agrees. For readiness: on track at or above the 90% target, critical under 85% (our assumption), at risk in between.
- The data model and what each widget shows cannot change. Regrouping, progressive disclosure and changing chart form are allowed.
- The design should feel *inspired by* the screenshots and read clearly as a redesign. It is not a pixel-perfect recreation.

## Interaction decisions
- The **avatar menu** (top right) has **Demo view**, a submenu opening to the left with the personas, and **Preferences**; below a divider, **BTS** opens the pages about the redesign in a new tab (the user's label; accessible name "BTS, behind the scenes"). No "For demo purposes only" footer.
- The **persona switcher** (a demo affordance) is under Demo view. It only sets where you start; the level you're on decides the page. The level selector became the path of dropdowns and the lists you drill through.
- Explain mode stays (the PDF lists it under "what's working"). It replaces the scattered "i" icons as the explainability pattern.
- Every card has a circular function (ƒ) button at its top right that explains that card only, lifting it while the rest of the page blurs. It is sized like an info icon: an 18px circle in a 24px target.
- Ask AI never floats. It is a bare sparkle icon (no button box) at the right end of the context bar, and would open a chat panel on the right that pushes the content left. Only the icon exists; the panel won't be built.
- The projection is a single checkbox, "Projections", off by default. Checkbox labels name the thing, with no verb ("Explain mode", "Projections"). Off: the chart shows the current path and target. On: it adds the dotted "If decisions approved" line across all 120 days (the current path stays solid), and numbers at a future horizon use it. It never changes the horizon. The chart starts at the y-axis, so Today sits on it, and marks the selected day with a dotted orange vertical line. Ticking it draws the new line in from Today to Day 120 (about 1.2 s), then its labels; with reduced motion it just appears.
- **The tile row keeps one order** (contract burn, PRS compliance, active critical alerts) so each signal is always in the same place; never reorder by status. Each value shows what it's judged against (period elapsed, target, alert types). It stays three cards, each with its own ƒ (a one-card list version was built and dropped).
- **Approval rights are open:** anyone who reaches a level can act on its decisions. Left that way on purpose; state it as something to confirm.
- Approve and Dismiss are equal width, each with an icon. Dismiss is on the left, Approve on the right.
- Cards stay neutral, the headline readiness card included: no status-colored outline or fill (tried and removed).
- View selectors that only change the display (chart or table) select in neutral, not orange: a light outline, and the selected view's icon filled.
- Charts show x and y axes with gridlines.
- Projections and Explain mode are one checkbox component: box on the left, label on the right, orange with a tick when on. No toggle switches. Labels are text, including "Explain mode". A toast confirms Explain mode on and off. Explanations use no purple: every panel and icon is neutral, with a sparkle and "AI-assisted" on AI numbers. In Explain mode every card gets the same neutral gray edge. Purple is left only on the AI badges.
- Toasts are black with white text, have a dismiss button, and close after 5 seconds, shown by a ring around the button.
- Desktop only for Agency leader and Unit commander. On a phone, held either way, a "Please use a desktop" message replaces the prototype and the BTS pages, with no way past it; a phone asked for the desktop site gets the page. In a desktop window below 768px the prototype shows the same message with "Show it anyway", for zoomed readers; the BTS pages just reflow. The PDF mentions mobile only for the Service member ("Personal mobile readiness app"); the message must not apply to that view if it's built.
- The Horizon control is a dropdown on the "Force readiness" title row, ending where the readiness forecast card ends. (A slider like the reference's was tried there and dropped.)
- Context bar order: Projections, Explain mode, Ask AI, separated by white space only, with no divider. The header holds only the brand and avatar. Projections shows on the enterprise page only.
- Drivers: the **darker** groups are the largest ones that together make up **at least half** of non-readiness at the chosen horizon (ties all included: three today, four at day 120). They carry a filled blue number and a bold name in both the chart and the table, with a key below. A selected row is shown by its fill, not by color.
- The selected data group panel is exactly as tall as the chart or table beside it. Its content scrolls, the recommended action stays pinned, and an expand button opens it in a dialog.
- Buttons that jump to the decision queue use the checklist icon.
- The decision card has a "Bundling aggressiveness" dropdown (Conservative, Balanced, Aggressive) under its heading. Only Balanced has figures, so picking another changes the label only, with no on-screen note. Don't invent numbers for the others.
- Information and action are separate. From 1024px wide, "Decision queue" is a card in its own right column; narrower screens stack it after the tiles. On the enterprise page **Components** sits under it, and the column scrolls with the page, as on the unit page. On component and region pages the queue stays in view (trial). It reads as a checklist with at most one step open: the top pending one by default, and it can be closed so all are collapsed. Every step leads with the decision's title.

## Drill-down
- One path is built end to end: enterprise → Army National Guard → Texas → 1-901st Infantry Battalion → SSG Ortiz. All four components open. Other regions (two per component or beside Texas) and one "Example battalion" are **examples**: choosable, marked "Not built", and opening a "Not built as part of this demo" page with no figures, no further dropdown, no Explain mode and no button of its own (the dropdowns and Back lead out).
- Every level keeps one order: headline readiness, the level below (lowest first), then the decisions covering it (right column from 1024px; between the two when narrower). On the enterprise page the level below (Components) comes after the queue, in the same column. Decision state is shared across levels.
- The path is one dropdown per level down to the unit, label above value, with a chevron between them; the next appears once a level is chosen. Unchosen ones read "All components / regions / units", which is also how you go up. Never swap in a differently shaped control. **No member dropdown:** a member opens from their row. "Enterprise" is in the enterprise page subtitle.
- Below the enterprise, the line under the title starts with the levels above, separated by forward slashes ("Army National Guard / Texas"), as plain text. It doesn't name the kind of level; example pages still say "Example region / unit".
- Each level has a hash address and Back works. Going up restores the saved scroll position (it never scrolls to find the row). The row you came from has no visible mark (an orange edge and a label were removed); screen readers hear "Last opened". Member filters, search and list position are kept.
- Every roster row highlights on hover and opens on click (the name is the keyboard control). The record is a **slide-over drawer** (640px) with an overlay at every width; ×, the overlay, Escape or Back closes it, and the open row stays highlighted. Ortiz's is the only record, also opened from the What to watch item about them; other members get their name, DoD ID, subunit and "Not built as part of this demo". The record has **no ƒ button** (the one exception): its explanation always shows along the drawer's foot. "AI-guided action" sits in the header beside ×, with no note under it. A closed "What to watch" section at the foot holds the first three battalion items.
- **Texas's figures are sample data** (6,240 members, 83.6%), invented at the user's request so the built path has no gap. The case study gives neither; the region explain panel and both rationale pages say so.
- **Don't invent other figures** without being asked. Missing ones say so in plain words ("No readiness figure", "Member count not given"), never "source". Component and region pages have no forecast, drivers or tiles.

## Unit commander view
- Same skeleton and components as the Agency leader view: Unit readiness and Impact by day 90, then My service members and No-show forecast. The right column holds the battalion's Decision queue with What to watch below it, and scrolls with the page, like the Agency leader's right column. What to watch is as tall as its items; only when it would run past the last card on the left (No-show forecast) does it stop level with that card and scroll inside. Narrow screens stack the queue, then What to watch, after the first two cards.
- No Horizon or Projections: the source screen gives today and day 90 only. The context bar shows Explain mode and Ask AI.
- Data comes from the case-study screen (in `data.js`, `unit`). Missing and not to be invented: day 30, 60 and 120 values and the third decision.
- **Member rows are sample data**, invented at the user's request (only SSG Ortiz's record comes from the source). They must keep agreeing with the screen's totals. The card has no "Sample members" badge (removed at the user's request); the member explain panel and the rationale page say the rows are sample data.
- The member list scrolls inside its card, five rows in view under a pinned header (seven with compact table density).
- "AI-guided action" sits on the day-90 result's row, right-aligned with the table, with no note beside it. The member ƒ panel says what it does and that "flagged" means forecast to lose ready status (our assumption: confirm).
- The member list is **grouped** (Will lose ready status by day 90, Not ready today, Staying ready) and **sortable** within groups by Member, Needs attention, MRC and Risk; highest risk first by default. Columns: Member, Needs attention, MRC today → day 90, Risk, Service request.
- Search and "New service request" sit on the member card's title row beside the ƒ button, dropping below the title when the card is narrow.
- Member indicators use the same three words, with the reason underneath: Critical (overdue item), At risk (item due soon), On track (nothing due). Those reasons are an assumption to confirm. "All service members" is the first filter.
- Impact by day 90 rows show only their label; the note on each shows on hover (screen readers read it in place, and the ƒ panel explains it).
- The member counts filter the list. "AI-guided action" shows the day-90 list with bundled requests (20 of 24 ready); it doesn't change the decision queue or the impact bars.
- Assumptions to confirm: 90% unit target; readiness with some approvals is 75.0% plus their expected gain, capped at 83.3%.

## Output
- The prototype lives in `site/` (index.html, styles.css, data.js, app.js). It's a project folder for GitHub Pages. Preview locally with `serve.py` on the Mac (the `site-mac` preview; open pages refresh when a file changes) or `serve.ps1` on Windows (no auto-refresh).
- **The rationale and test plan are NOT in the prototype's screens.** They are separate standalone pages (`site/bts/`), reached only through the **BTS** menu link. Collect raw material in `docs/rationale-notes.md`, and add an entry there for every design decision as it's made. **`docs/rationale.html`** is the rationale, one US Letter page (print from a browser to get a PDF). Update it when the prototype changes something it states. The **two-week test plan** lives only in the web piece (`testing.html`), built at the user's request from the approach they approved. It isn't on the one-pager; change it only when asked.
