# Build log

A running history of how this case study was built with Claude: the prompts used, the questions Claude asked, and the decisions made. **⚠ Course corrections** mark places where the user overrode a recommendation from Claude.

---

## Session 1: Sun, Nov 29, 2026

### Prompt 1: Understand the assignment
**What I asked (summary):** I shared the assignment PDF and asked Claude to read it and explain the domain: what "reserve-component health records spanning many units" means, and what "medical readiness" means in plain words. I also asked it to review the screenshots, recommend a second persona (one drastically different from Agency leader), flag anything I'd missed, and prepare questions before building. Recreations should use Inter (no serif) and Phosphor icons, for the two chosen personas only.

**What Claude did:**
- Rendered the PDF and read all 11 pages and 6 screenshots.
- Explained the domain:
  - The reserve component is the part-time Guard and Reserve force.
  - Medical readiness means being medically cleared to deploy. It is built from expiring health items such as the annual health check (PHA), dental, immunizations, hearing/vision and labs.
  - These roll up into MRC (Medical Readiness Classification) and DRC (Dental Readiness Classification).
  - Contracted vendors deliver the care, which is why the product tracks capacity and contract spend.
- Recommended **Agency leader + Service member**, with Unit commander as the safer alternative.
- Recommended the **tile row** as the proof-point widget.
- Flagged things that were easy to miss:
  - The Service member screenshot is identical to the Clinical reviewer one.
  - The 9-slice pie chart repeats colors, which contradicts the "6-color palette."
  - There are three separate time controls.
  - Toggles and "i" icons are duplicated.
  - Readiness numbers disagree with each other (91.7% vs 75.0%).
  - "Four levels" lists five.
  - The time box and review format are blank in the PDF.
- Asked 8 questions: personas, time box, HTML vs Figma, recreation fidelity, mobile, branding, proof-point widget, persona switcher.

### Prompt 2: Clarify "proof point"
**What I asked:** What are we calling the proof-point widget again?
**What Claude answered:** The PDF's term for the one widget to redesign at high fidelity. The candidates are the pie chart, the tile row and the roster table.

### Prompt 3: Answers and decisions
**Decisions I made:**
- **⚠ Course correction (second persona):** Claude recommended Service member. **I chose Unit commander**, because Agency leader and Unit commander are both aggregate views. Service member (mobile + desktop) becomes a stretch goal.
- **⚠ Course correction (proof point):** Claude recommended the tile row. **I chose the pie chart first** because it needs the most work, then the tile row, then the roster table if time allows.
- **⚠ Course correction (fidelity):** Claude suggested a pixel-close "before" recreation. **I chose an "inspired by" approach.** It should read as a redesign, not a copy.
- **Format:** coded HTML, not Figma, for a live walkthrough or Loom. Components should feel like one design system (shadcn / Base UI as reference).
- **Branding:** keep Vantage Health, with a simple orange circle logo.
- **Persona switcher:** moves into an avatar menu at top right, along with the level selector.
- **Timeline:** received late Sunday; the interview is Monday or Tuesday.
- **Process:** keep this build log of prompts, questions and course corrections.

**Questions Claude raised:**
- Should the code be a single file or a project folder?
- Should "before" screens be recreated in the HTML?
- The level selector doubles as drill-down. Should drill-down stay on the page?
- Where should the rationale and test plan live?
- Is light mode only okay?
- Should we build with Opus or Sonnet?

### Prompt 4: Answers
- **Structure:** a project folder that works as a GitHub Page (Claude's recommendation, accepted).
- **"Before" screens:** not recreated. The PDF screenshots serve as the "before" (Claude's recommendation, accepted).
- **Drill-down:** a visible breadcrumb stays in the app. The avatar menu holds the demo switchers (accepted).
- **Light mode only** (accepted).
- **Model split:** Opus builds the foundation and the pie chart proof point. Sonnet does the build-out in a new chat (accepted).
- **Rationale and test plan:** I asked what this meant. Claude explained that the PDF requires two written deliverables: a short point of view on the approach, and a note on what to test with real users in two more weeks. Claude proposed a "Rationale" page inside the app so the Loom flows through it.

### Build 1 (Opus): Foundation, Agency leader, pie-chart proof point
**What Claude built:** `site/` (index.html, styles.css, data.js, app.js), plus `serve.ps1` for local preview.

**Design decisions Claude made (open to correction):**
- **Pie chart → ranked horizontal bars in a single hue.** Identity comes from the row label, so there are no 9 colors to tell apart. The leading driver is darker.
  - At future horizons, a tick marks each row's "today" share and a delta column shows rising and falling groups.
  - Clicking a row opens a detail panel: member count, why the group is rising, where it concentrates by region, and the linked decision.
  - A chart/table toggle provides the accessible table view.
- **First look:** a "Joint force readiness" hero card that answers the question in a sentence ("7.7 pts below target… approving 3 decisions reaches target by day 90"), with a progress bar to target. The forecast chart sits next to it.
- **Order of the page:** hero + forecast, then the secondary tiles, then "Needs your decision," then drivers. This follows the Agency leader's question order.
- **One time control.** The three time controls from the original are merged into a global **Horizon** control (Today to 120d) and a **Projection** toggle (Current path / If decisions approved). The "AI-guided action" toggle becomes the Projection toggle.
- **Explainability:**
  - Every card has a labeled "Explain" button, not an "i" icon. It opens one side drawer with the same four sections every time: summary, formula, AI and technology, data sources.
  - The Explain mode toggle shows inline one-line explanations and highlights cards whose numbers come from AI.
- **Persona switcher:** in the avatar menu, labeled "Demo." Personas that aren't built are disabled.
- **Drill-down:** a breadcrumb plus a "Drill into component" menu sorted by readiness. Component level is a placeholder page.
- **Data:** the screenshots' inconsistencies are fixed in `data.js`.
- **AI marking:** AI output is marked with a violet "AI" badge, kept separate from the brand orange and the status colors.

**Not done yet:** the Unit commander view (placeholder), the tile-row proof point, the roster table, and the Rationale page content.

### Prompt 5: Where the rationale lives
**What I asked:** I asked again what the rationale question meant. Claude explained that the PDF requires two written pieces (a point of view, and a two-week test plan) and that it had asked where they should live.
- **⚠ Course correction:** Claude recommended a Rationale page inside the prototype. **I chose to keep it separate.** It becomes a standalone slide deck or HTML page at the end.
- **Result:** Claude removed the Rationale page and its avatar-menu link from the app. It started `docs/rationale-notes.md` as raw material: thesis, a problem → change → why table mapped to the evaluation criteria, accessibility notes, and test-plan ideas. These get added to as the build continues.

### Prompt 6: Put it on GitHub
**What I asked:** Check the project into a private GitHub repo ("Vantage Health Demo") so I can work on it from my Mac.
- Git and GitHub CLI weren't installed. With my OK, Claude installed both via winget. I signed in with `gh auth login`.
- **Decision:** the assignment PDF is left out of the repo (`.gitignore`) because it's marked confidential.
- Commits use my GitHub no-reply email. `.gitattributes` keeps line endings consistent across Windows and Mac.
- **Repo:** https://github.com/whizabz/vantage-health-demo (private).

### Prompt 7: Make the repo self-starting on any machine
**What I asked:** Make sure Claude Code on the other machine has all the instructions it needs, always runs `git pull` before modifying anything, and that every markdown file is in git.
- Added **`CLAUDE.md`**, which Claude Code loads automatically: the start-of-session steps (sync, read BRIEF, BUILD-LOG and rationale notes), end-of-chunk commit and push, which files to keep updated, the project layout, preview commands for Windows and Mac, and the non-negotiables.
- Added a **SessionStart hook** (`.claude/settings.json`) that runs `git pull --ff-only` whenever a session opens. It warns instead of forcing if the pull fails.
- All markdown files are tracked: CLAUDE.md, BRIEF.md, BUILD-LOG.md and docs/rationale-notes.md.

---

## Session 2: Mon, Nov 30, 2026 (Mac, Sonnet)

### Prompt 8: Pick up the project on the Mac
**What I asked:** Clone the repo and understand what we are doing.

**What Claude did:** Read the docs and code and reported the status. It flagged six credibility issues an interviewer could catch: decision ranking, decision formula, component totals, dismissals not affecting the forecast, lost keyboard focus, and misleading drill-down labels.

### Prompt 9: Fix the issues and show the preview
**What I asked:** Fix the issues Claude called out, then show the preview. My personal email is fine for commits for now (overrides the no-reply setting in CLAUDE.md).

**Fixes:**
- **Decision order** now follows the stated rule, readiness gained per dollar: PHA (5.3), immunizations (5.0), dental (3.2 pts per $1M). Each row shows that value. Cost is no longer hidden below 1100px.
- **Decision formula** now describes impact as day-90 readiness with the decision minus without it, which reconciles (85.0 + 7.4 = 92.4). The unsupported "priority" rule was removed.
- **Component totals:** Army National Guard 81.2 → 81.1 and Army Reserve 79.8 → 79.7, so the four components add to 39,698 ready members (82.3%).
- **Dismissals** now change the forecast. The decision lift is split in proportion to each decision's impact, and the hero sentence follows what is approved, pending or dismissed.
- **Keyboard focus** stays put across redraws, moves into menus and the Explain drawer, and returns on close. The page behind the drawer is inert.
- **Drill-down labels** now read "Critical" or "Below target". The menu layout was tidied.
- Also: chart end labels no longer collide, the selected-day highlight no longer covers axis labels, and `launch.json` has a `site-mac` preview.

**Open:**
- Decision member counts (1,681, 695, 512) are each smaller than the points claimed would need (3.8 pts is about 1,833 members). To check against the assignment PDF.
- Check the two edited component values against the PDF screenshots.

### Prompt 10: Where the rationale and test plan stand
**What I asked:** Whether the closing deliverables (rationale and one other) are in Claude's instructions. Claude confirmed both (point of view, and a two-week test plan) and flagged that BRIEF.md said "No written write-up".
- **Clarified:** I won't send it as a written-only write-up; there will be more with it. The call is tomorrow (Dec 1), and I have until about 4 p.m. BRIEF.md updated.

### Prompt 11: Header branding
**What I asked:** Make "Readiness intelligence" (the portal name) more prominent, since it was much smaller than Vantage Health. Change the logo from a filled orange circle to a circle outline.
- Product name: 13px grey → 16px medium, darker grey, matching the brand name's size. The brand name stays bolder, so the hierarchy holds.
- Logo and favicon: orange ring.

### Prompt 12: Compact account menu
**What I asked:** Commit only when I say so. Show just the avatar initials and a chevron in the header, with no name or role. In the dropdown, show each person's name first with the role below. Move the "View as persona · Demo" label to a footer.
- Done as asked. The button's accessible name still includes the person and role. Personas that aren't built show "Not built" on the right.
- CLAUDE.md updated: commit only when told (replaces commit-and-push after every chunk).

### Prompt 13: Consistent Explain mode
**What I asked:** Explanations showed up in different places per card. Try a small explainer card that slides down from behind the bottom of every card, slightly narrower than the card.
- Every card, including the three tiles (which had none), now gets the panel in the same place, inset 16px, animating in and out.
- Violet panel labeled "AI-assisted" for AI-derived numbers; neutral panel labeled "Measured" otherwise.
- Side-by-side cards keep matching heights. Motion is off for users who prefer reduced motion.
- **Status:** a trial ("can we try this out?"). Awaiting my verdict.
- **Open (older bug):** the drivers card stays two columns on phone widths and causes sideways scrolling.

### Prompt 14: Menu, avatar and toggle polish
**What I asked:** Make the menu footer tiny, like a copyright line, with one phrase such as "for demo purposes only". Remove the outline around the avatar. Add the same "f" icon to the Explain mode toggle.
- Footer is now 10px, centered: "For demo purposes only" (the Demo badge is gone).
- Avatar button has no border; hover and keyboard focus styles remain.
- Explain mode toggle carries the function icon used on the Explain buttons.

### Prompt 15: Readiness card and per-card explanations
**What I asked:** The first card was busy and left space at the bottom; restructure it with a clear hierarchy. Put an f-icon button at the top right of every card to explain just that card. Try lifting that card and its explanation while the rest is blurred (may remove).
- **Readiness card:** same header as other cards → 82.3% with gap and monthly change → progress bar → "Outlook at day 90" as two columns → full-width decision button pinned to the bottom. The forecast chart now fills its card's height.
- **f button** on all seven cards; text "Explain" buttons removed. Tiles are no longer clickable as a whole; their icons moved beside the title.
- **Formula and data sources:** the full drawer is now reached from a link inside each explanation panel.
- **Focus view (trial):** one card lifts with its panel; the rest blurs. Closes on outside click, Escape or the f button. Explain mode toggle unchanged.

### Prompt 16: Purple toggle, no red line, round f buttons
**What I asked:** Make Explain mode its own contained control in the explainer purple. Asked why only the first card had a red line on top, since it stood out oddly. Said I love the changes, and asked for the explain button to have a circular outline like an info icon.
- **⚠ Course correction (red line):** the first build added it to flag the answer card and its below-target status. It duplicated the red square, label and bar, and was fixed red whatever the status. Removed.
- Explain mode is now a purple pill with a purple switch.
- The f buttons are circles.
- Focus view kept.

### Prompt 17: Horizon as a dropdown
**What I asked:** The segmented control for Horizon isn't that useful; make it a dropdown.
- **⚠ Course correction:** Horizon is now a dropdown using the same menu component as the others. Projection stays a two-option segmented control.
- Dropdown menus support arrow keys, open on the current choice, and close when another control is used.

### Prompt 18: Icon-only Explain toggle with a toast
**What I asked:** Drop the "Explain mode" text, keep the icon, and show a toast saying explain mode is on or off when toggled.
- The pill holds the switch and the f icon. Its accessible name and hover title still say "Explain mode".
- A bottom-center toast, in the same purple, reads "Explain mode on" or "Explain mode off" for about 2 seconds and is announced to screen readers.

### Prompt 19: Narrower Horizon dropdown
**What I asked:** The dropdown was too wide, with spare space even at "Day 120".
- Trigger 116px → 96px (fits "Day 120" on one line); menu 150px → 120px.

### Prompt 20: Neutral Explain toggle when off
**What I asked:** The Explain toggle doesn't need purple when it's off; purple should show only when it's on.
- **⚠ Course correction (refines Prompt 16):** off is now neutral (white pill, gray border, icon and track). On is the explainer purple.
- The "Explain mode off" toast is neutral too, so its color matches the state; "on" stays purple.

### Prompt 21: What the breadcrumb does
**What I asked:** A quick explanation of what "Enterprise" and "Drill into component" do.
- Breadcrumb shows the current slice of the force and goes back up; "Drill into component" goes down one level, lowest readiness first. Component and region pages are placeholders.
- Two rough edges were flagged (see Prompt 22).

### Prompt 22: Clean up the placeholder pages
**What I asked:** Yes, clean up the two rough edges.
- Horizon and Projection are hidden on placeholder pages (component, region, Unit commander), where they changed nothing.
- Placeholder text now names the right level (the Texas page said "component").
- Also fixed there: the "Back to enterprise" arrow was drawn oversized, and the context bar keeps the same height with or without the controls.
- **To undo when building the Unit commander view:** the controls are hidden for that persona (`placeholder` in `contextBar()`).

### Prompt 23: Original beige and orange
**What I asked:** I added the PDF to the project folder. Look at it and its reference screenshots; keep the original beige background; use orange as the standard accent wherever accents are needed, without overdoing it.
- Colors sampled from the screenshots: page #faf8f2, hairlines #ede8e0, orange #ff612b, orange wash #ffead9. Panels, hover fills and chart grid warmed to match. The context bar sits on beige, as in the original.
- Orange now marks: logo ring and favicon, Ask AI, pending count, selected day on the forecast, Horizon check, Projection choice, selected data group, keyboard focus. Action buttons stay dark; status and AI colors unchanged.
- Contrast: Ask AI text is now dark (white on orange is 3:1); darker orange shades for text and rings; secondary gray darkened. Focus ring is now a solid outline (outline buttons had been hiding the old one).
- The PDF stays out of git (`.gitignore` covers `*.pdf`).

**Checked against the PDF (nothing changed):**
- Match: 82.3%, 70.9% ($132.2M of $186.4M), 96.2% (target 95%), 2 alerts (1 safety, 1 downtime), the nine driver shares, and the dental decision (+3.8 pts, 1,681 members, 9% no-show).
- The member-count gap (1,681 members for +3.8 pts, which needs about 1,833) is in the original screenshot itself.
- The component values are not shown anywhere in the PDF, so the two edits in Prompt 9 have nothing to be checked against.
- Open: forecast points differ from the original chart by up to about 0.7 pts (estimated from pixels, since the chart has no value labels).
- Open: not in the prototype: "Bundling aggressiveness", the "All AI guidance taken" line, the "Included" checkbox, "Take a guided tour". The rationale note claiming no widget lost information was corrected.

### Prompt 24: Separate the breadcrumb chevron
**What I asked:** The chevron was part of the "Drill into component" dropdown; keep it separate so the control reads as a dropdown.
- The right chevron is now a breadcrumb separator outside the button, like the other separators. The button holds only the label and the down caret, and its menu lines up with it.

### Prompt 25: Straight selection line
**What I asked:** The orange line on the selected data group curved with the row. A line like that must stay straight: square the whole shape, square only the left, or drop the line.
- **⚠ Course correction (refines Prompt 23):** the selected row is square on the left and rounded on the right, so the line is straight. Other rows are unchanged.

### Prompt 26: Component menu order and status words
**What I asked:** The drill-in menu showed status before the component name. Show the component first, then status and value together so the status makes sense. Also asked why "Below target" and "High" both used the upward triangle when the words feel opposite; suggested consolidating the terms.
- Answer: the triangle is the warning shape (the middle severity), not an "up" arrow. Two different words on it caused the confusion.
- Menu rows now read: name and members, then the value with its shape and "Critical · 10.3 pts below" under it. The header states the rule.
- One scale everywhere: Critical, At risk, On track. Decision priority "High" became "At risk".
- The day-90 outlook follows the same rule, so 85.0% "Misses target" is now a triangle (it was a square).
- **Assumption to confirm:** critical under 85%. The PDF gives only the 90% target.
- Tile labels ("On pace", "Above target", "Needs review") kept: their shapes already agree.

### Prompt 27: Detail panel height, expand dialog and review icons
**What I asked:** The selected data group panel was taller than the table. Always end it where the table ends, scroll the content, and add a maximize button that opens a modal. Also find a better icon for "Review in decision queue" and "Review 3 decisions": checklist, or search since it scrolls the page?
- Panel height now follows the chart or table. Header and recommended action stay put; the middle scrolls (pinning the action was Claude's call).
- Expand button opens a dialog with the same content plus the group's share at each of the five horizons (existing data).
- Both review buttons use the checklist icon. Search was advised against: nothing is searched. "Review" from the panel or dialog now also moves keyboard focus to that decision.
- Also fixed: on narrow screens the card stacks into one column (the older sideways-scrolling bug).

### Prompt 28: Component menu footer and bold names
**What I asked:** Show "Target 90% · Critical under 85%" as a footer in the drill-in menu, and bold the component names.
- The rule moved to a footer in the same style as the account menu's; screen readers still hear it as the menu's description.
- Component names are semibold.

### Prompt 29: Decisions as a checklist panel
**What I asked:** "Needs your decision" blends into the informational cards. Separate the place where I act from the information: try a vertical card on the right that stays put while the rest scrolls, feels like a checklist, and leads with the thing itself, not its status.
- On screens 1024px and wider, information is on the left and the decision card sits in its own right column, separated by white space, and stays in view. Narrower screens keep one column, with decisions after the tiles.
- Each step reads: title, then status with impact and cost, then owner, members, driver and AI confidence, then Approve / Dismiss.
- Checklist behavior (Claude's call): numbered steps in rank order, one open at a time, a "0 of 3 decided" bar, a check or dash when decided with Undo, and the next pending step opens. Without collapsing, the third decision fell below the fold.
- "Review" buttons now open and focus the matching step without leaving the page position. Ask AI moved beside the panel so it never covers a decision.
- **Status:** a trial ("can we try this out?"). Awaiting my verdict.

### Prompt 30: Menu heading, dialog layout and queue highlight
**What I asked:** Menu heading should read "Components (lowest readiness first)". In the expanded dialog: drop "Selected data group" and show just the name with the close button; make the share and member numbers more prominent or contained; fix the recommended action and its button stacked awkwardly. "Review in decision queue" should close the dialog, show the queue and highlight that item.
- Heading renamed. Dialog header is the group name and close button on one line.
- Share and members sit in their own boxes with large figures (a third box, change vs today, at future horizons).
- Recommended action is one contained row: action, impact and cost on the left; dark "Review in decision queue" button on the right (stacks on narrow screens).
- The jump already closed the dialog and opened the step; the highlight was a thin line and easy to miss. It is now an orange wash with a straight edge that holds, then fades after about 3 seconds.
- Also fixed: the change-vs-today figure had been drawn gray instead of red or green.

### Prompt 31: View selector outline and ƒ button size
**What I asked:** I don't like the orange outline on the chart/table selector. Check what an official info icon looks like and how big it is, because the ƒ button seems too big.
- Reference points found: UI info icons are typically 16px, and WCAG 2.2 (2.5.8) sets a 24px minimum target.
- The ƒ button is now an 18px circle with a 12px glyph inside a 24px target (was 28px). The Explain toggle icon went from 18px to 16px to match.
- The chart/table selector's selected state is neutral: white with a gray edge (3:1, so it still reads as selected). Projection keeps orange.

### Prompt 32: Forecast axes and gridlines (sent while 31 was in progress)
**What I asked:** The forecast chart is missing its x and y axes, maybe needs gridlines, and suddenly looks empty.
- Cause: an earlier edit by Claude dropped a space in the gridline markup, so no horizontal gridlines were drawn. Fixed.
- Added an x-axis and y-axis with tick marks, and vertical gridlines at each horizon. The x-axis sits on 80%, and "Today" is inset so its highlight clears the y-axis.
- Also fixed: day labels overlapped on phone width. Narrow charts now label the line ends with values only.

### Prompt 33: Ask AI moves into the context bar (sent while 31 was in progress)
**What I asked:** Never a floating Ask AI. It should be a panel that opens on the right and pushes content left. Put a single sparkle icon to the right of the Projection control. No chat interface yet, just the icon.
- **⚠ Course correction:** the floating "Ask AI" button is gone.
- A sparkle icon button sits last in the context bar, after a divider, on every page. On phones it shares the Horizon row.
- It does nothing on click yet; the right-hand chat panel is not built.

### Prompt 34: Purple explanations, toast redesign, desktop only
**What I asked:** Why aren't the "how it's calculated" cards under Contract burn and PRS compliance purple like the others? Make it consistent. Make the toast black with white text and a dismiss button, with a circle around it that shrinks to show it will close by itself. Check whether mobile optimization is mentioned; if not, stop optimizing for mobile and show a "please use the desktop" message in small views.
- Answer on color: it was intentional (violet for AI-assisted, neutral for measured values). **⚠ Course correction:** every explanation card is now violet, as are all card edges in Explain mode and the tag in the formula drawer. "AI-assisted" vs "Measured" is carried by the words and icon.
- Toast: black, white text, a dismiss button inside a ring that empties over 5 seconds. It pauses on hover or keyboard focus, and steps without smooth motion under reduced motion.
- PDF check: the only mention of mobile is the Service member's example screen, "Personal mobile readiness app" (p.2). Agency leader and Unit commander have no mobile requirement.
- Below 768px a "Please use a desktop" message replaces the app. Claude added "Show it anyway", because browser zoom also narrows the page and blocking zoomed readers would fail accessibility.
- Existing narrow-screen styles stay for that path; no further mobile work. If the Service member view is built, the message must not apply to it.

### Prompt 35: Projection toggle, bare Ask AI icon, matched decision buttons
**What I asked:** The projection shouldn't be a segmented control; make it a toggle that enables the projection. The Ask AI sparkle shouldn't be a button, just an icon on the page. Approve and Dismiss should be the same size, maybe both with icons.
- **⚠ Course correction:** the two-option Projection control is now one switch, "If decisions approved". Off shows the current path; on shows the projection with decisions. Orange when on.
- So the switch has a visible effect even at Today, the chart draws the decisions line dashed while off and solid while on (Claude's call). Both lines always show.
- The purple sparkle on the old option is gone, so the only sparkle in the context bar is Ask AI.
- Ask AI has no box or border: a bare orange icon, still clickable and keyboard reachable.
- Approve and Dismiss are equal width, with check and cross icons.

### Prompt 36: Neutral explanation cards with an AI sparkle
**What I asked:** On second thought, purple explanation cards might be a lot. Keep the neutral and show a purple sparkle to indicate which ones were done by AI.
- **⚠ Course correction (reverses part of Prompt 34):** every explanation card is neutral again. AI-assisted ones carry a violet sparkle and say "AI-assisted"; measured ones carry the neutral ƒ and say "Measured".
- In Explain mode card edges are a neutral gray, and the "Measured value" tag in the formula drawer is neutral again.
- The Explain switch and ƒ hover stay violet.

### Prompt 37: No purple on explanations
**What I asked:** Drop the purple sparkle too; keep it the same neutral. Do the same for the Explain mode icon at the top.
- **⚠ Course correction:** panel icons are neutral. The sparkle shape and "AI-assisted" still mark AI numbers.
- The Explain switch is neutral when on (dark track, gray edge), and the ƒ hover/open state and the formula drawer's "How it's calculated" badge are neutral too (Claude's call, so "explain" has one look).
- Purple remains only on the AI badges ("AI forecast", "AI-drafted", the model tag in the drawer).

### Prompt 38: Matching toggles
**What I asked:** The two toggles should match, with a logical reason for the text or icon sitting left or right. Left makes sense to me; the projection one is orange when on and the Explain one is different.
- Both now use one toggle component: label (text, or the ƒ icon) on the left, switch on the right, orange track when on.
- Why left: you read what it controls, then its state, and it matches "Horizon [Today]" beside it.
- **⚠ Course correction (supersedes Prompts 9 and 37):** the Explain toggle loses its contained pill and its dark on state.

### Prompt 39: What does the projection toggle do? (question, no code change)
**What I asked:** Turning "If decisions approved" on only changes the line from dotted to solid. Should it be called "Show projections" and show them on the graph only when on? What is it for, based on the PDF?
- Found: at Today the switch changes only the line style, because both paths start at 82.3%. At later horizons it also changes the readiness bar's projection and the non-ready member counts.
- PDF: the original switch is "With AI-guided action" (flagged members get bundled requests and referral follow-up), beside the time slider. The screenshots show it off, with the approved-decisions line already drawn, so its on-state is inferred: a what-if for the whole view.
- Claude recommended: name it "Show decision impact" ("projections" is ambiguous, since the current path is a forecast too), off by default; on adds the decisions line and switches page numbers, moving Horizon to Day 90 if it's on Today.
- **Status:** awaiting my decision.

### Prompt 40: Text label on the Explain toggle
**What I asked:** The Explain mode toggle can now say "Explain mode" instead of showing the ƒ icon.
- **⚠ Course correction (supersedes Prompt 11):** the toggle reads "Explain mode", then the switch, matching "If decisions approved". The ƒ stays on the card buttons.
- Prompt 39's question about the projection switch is still open.

### Prompt 41: Show projections
**What I asked:** "Show projections" (answer to Prompt 39).
- **⚠ Course correction:** Claude recommended the name "Show decision impact"; I chose "Show projections", with the proposed behavior.
- Off (default): the forecast chart shows the current path and target only, and page numbers follow the current path.
- On: the "If decisions approved" line appears, and the readiness bar and non-ready counts switch to with-decisions figures. If Horizon is on Today it moves to Day 90; turning off leaves the day where it is, so both can be compared.
- The day-90 outlook still shows both numbers either way. The dashed-line treatment from Prompt 35 is gone.
- The forecast card's explanation now says that Show projections adds the second line.

### Prompt 42: Switch label without a verb
**What I asked:** "Explain mode" has no verb like "show", so the other toggle should just be "Projections".
- **⚠ Course correction (refines Prompt 41):** the switch reads "Projections". Toggle labels name the thing; the switch supplies the on/off.
- The forecast explanation now says "Turning on Projections adds that second line." Behavior is unchanged.

### Prompt 43: Explain mode moves after Projections
**What I asked:** Should Explain mode come after Projections? The two toggles feel like they're clashing.
- Moved it into the context bar. Order: Horizon, Projections, divider, Explain mode, Ask AI. The header now holds only the brand and the avatar.
- The divider keeps "what I'm looking at" apart from "help me understand it" (Claude's call).
- Explain mode now hides on placeholder pages with the other view controls, since there is nothing to explain there. Show it again when the Unit view is built.

### Prompt 44: Why does Projections move the horizon? (explanation only)
**What I asked:** Without changing anything, explain why enabling Projections jumps Horizon from Today to a later day.
- Explained: it was Claude's design (Today to Day 90, so other numbers changed), and it made one switch silently change a second control. Claude recommended removing it.

### Prompt 45: Projections leave the horizon alone; dotted horizon marker
**What I asked:** Do I need a horizon selected to use Projections? Enabling it should show projections across the whole graph from today onward. And the horizon's big translucent orange block should be a dotted vertical line.
- **⚠ Course correction (removes part of Prompt 41):** Projections no longer moves Horizon. It adds the decisions line across all 120 days from whatever day is selected.
- The selected day is marked by a dotted orange vertical line, with its axis label still orange. The translucent block is gone.
- At Today, only the chart changes, because both paths start at 82.3%.

### Prompt 46: Checkboxes instead of switches; no divider
**What I asked:** Use checkboxes for Projections and Explain mode, with the box on the left. Remove the separator between them and use only white space to separate the options.
- **⚠ Course correction (replaces the switches from Prompts 35 and 38 and the divider from Prompt 43):** both are now one checkbox component, box on the left, label on the right, orange with a tick when on.
- Context bar order is unchanged (Horizon, Projections, Explain mode, Ask AI), with even spacing and no divider.
- In narrow windows, Horizon takes the first row and the other three stay in the same order below it.

### Prompt 47: Center the view icons; animate projections in
**What I asked:** The chart/table icons in "What's driving non-readiness" don't look vertically centered; fix that and add space before the ƒ button. When Projections is enabled, animate the projections in so it's noticeable what's happening.
- The icons were 1px high; they are now centered, 16px (were 12px), with a 14px gap before the ƒ button. The ƒ button now sits at the same height as on the other cards.
- Ticking Projections draws the new line from Today to Day 120 in about 1.2 s, then fades in its end value (and its dot at a future horizon).
- Unticking removes it at once, and the animation doesn't replay on resize or horizon changes. With reduced motion the line just appears (Claude's calls).

### Prompt 48: Try the Horizon as a slider (trial)
**What I asked:** Try making Horizon a slider like the reference, on the "Force readiness" title row, right-aligned to the readiness forecast card. I may ask to revert it.
- **Trial:** replaces the context-bar dropdown with a five-stop slider that ends at the forecast card's right edge. The context bar now holds Projections, Explain mode and Ask AI.
- Dragging moves the chart's marker live and the rest of the page updates on release; arrow keys and the stop labels work too.
- In the two-column layout the title row now spans only the left column; the decision card stays level with the first cards.
- A copy of the files from before this trial was saved outside the repo for reverting.

### Prompt 49: Keep the projection line dotted
**What I asked:** The projection line in the graph can remain dotted.
- The "If decisions approved" line is now dotted, with a matching dotted legend and tooltip key. The current path stays solid.
- The reveal now wipes the dotted line in from Today to Day 120, so it stays dotted while it animates.

### Prompt 50: Back to a Horizon dropdown, in the new spot
**What I asked:** The slider isn't making sense. Make it a dropdown, but keep the position.
- **⚠ Course correction (ends the trial from Prompt 48):** the slider is replaced by the dropdown, still on the "Force readiness" title row and ending at the forecast card's right edge. The menu opens right-aligned.
- The context bar stays as Projections, Explain mode and Ask AI. The dotted projection line (Prompt 49) is unchanged.

### Prompt 51: Filled step circles in the decision card
**What I asked:** (Selected a step number in "Needs your decision") Make it a number in a light filled circle instead of an outline.
- Pending steps now have a light beige fill, no outline and a dark number. Approved stays dark with a check; dismissed is a fainter fill with a minus.

### Prompt 52: Make the open decision step breathe
**What I asked:** (Selected the open step in "Needs your decision") It's busy; reorganize it and make it more breathable.
- Same information, new order: title and status; three large numbers between rules (gain by day 90, est. cost, pts per $1M); labelled facts (Scope, Owner, Members with no-show, Driver); the AI-drafted badge; then full-size Approve and Dismiss. The driver is now a fact row, not a badge.
- Closed steps keep their one-line summary, with slightly more padding.
- The open step is taller, so below 800px of screen height it tightens, and the list scrolls to keep the open step's buttons in view after a decision (Claude's calls).

### Prompt 53: Approve on the right
**What I asked:** Move Approve to the right and Dismiss to the left.
- Swapped, in both reading and keyboard order.

### Prompt 54: Where we stand, and the two controls above the original queue (questions only)
**What I asked:** What is functionally left to achieve, and what are "Bundling aggressiveness" and "If ignored, by"?
- Gaps named: Unit commander view, rationale and test plan, several original Agency leader items, drill-down below component level.
- The assignment does not define either control; Claude gave its reading, and corrected its earlier claim that Horizon fully covers "If ignored by".

### Prompt 55: Add bundling aggressiveness; rename the card
**What I asked:** Add the aggressiveness control somewhere (the decision card, or elsewhere?). Should the card just be called Decision queue?
- Placed in the decision card under the heading, as a dropdown like Horizon, because it only changes how decisions are drafted (Claude's recommendation).
- Only Balanced has figures; choosing Conservative or Aggressive shows a note saying so. No numbers were invented. The one-line option meanings are assumptions.
- Renamed "Needs your decision" to "Decision queue".
- "If ignored, by" was not added.

### Prompt 56: Drop the bundling note
**What I asked:** (Showed the "Figures below are still for Balanced" note) Drop this.
- **⚠ Course correction (removes part of Prompt 55):** the note is gone. Choosing Conservative or Aggressive now changes only the dropdown's label; the figures stay Balanced.

### Prompt 57: Should the warning triangle point down? (question only)
**What I asked:** The amber triangle marks something negative; should it point downward?
- Claude recommended keeping it upward: it is the familiar caution sign, a downward triangle reads as a decrease, and it matches the original screens. No change.

### Prompt 58: Commit, then start the Unit commander view
**What I asked:** Commit this much, then move to the Unit commander view.
- Committed the Agency leader work (Prompts 3 onward since the last commit). Not pushed.
- Built the **Unit commander view** (1-901st Infantry Battalion), replacing the placeholder. Layout choices are Claude's, pending review:
  - Same skeleton as the Agency leader view. Left: **Unit readiness** and **Impact by day 90** side by side, then **What to watch**, **My service members** and **No-show forecast**. Right: the battalion's **Decision queue**, reusing the checklist. Narrow screens stack the queue after the first two cards.
  - First look: ready today (91.7%, on track), then "If nothing is approved: 75.0% by day 90" in critical.
  - Impact is a bar comparison (today, none approved, your approvals, all approved) with a 90% target line.
  - Context bar shows Explain mode and Ask AI only. No Horizon or Projections: the source screen has figures for today and day 90 only.
  - Data comes from the case-study screen. Wording changed in two places: "Needs approval" became "decision queue", and "Select the member to review the evidence" was removed (no member record yet).
- Assumptions and gaps (nothing invented): 90% unit target; "your approvals" = 75.0% plus the expected gain of approved decisions, capped at 83.3%; "Included" shown as a forecast fact that follows Dismiss; the third decision and the member rows are missing; "3 bundled service requests" against two visible decisions; "AI-guided action" ticks but changes no figures.
- Search and "New service request" are present; neither does anything beyond a message yet.
- The source panel "Impact if approved vs. not, by service" is collapsed in the screenshot: only its three totals are known, so there is no per-service breakdown.

### Prompt 59: Make up the member list
**What I asked:** Can you make up the member list based on your best understanding?
- Added 24 **sample** members to `data.js`. Only SSG Ortiz's name, ID, unit, MRC, 90-day risk and due items come from the case-study screens; everyone else is invented.
- The sample agrees with the screen: 3 Red, 10 Amber, 11 Green; 22 of 24 ready today; 18 of 24 at day 90; 4 drop (3 Amber, 1 Red), 3 of them with no request underway; Ortiz has the highest risk. Checked by script.
- Columns are Claude's design: member, today, needs attention, day 90, risk, service request. The list opens on 6 rows, with "Show all 24".
- The Red, Amber, Green and total counts now filter the list; search works on name, unit or DoD ID.
- **AI-guided action** now changes the list: day 90 goes from 18 to 20 of 24 ready (83.3%), matching the screen's fully approved figure. Which two members it saves, and all new risk figures, are invented.
- A "Sample members" badge sits on the card.

### Prompt 60: What to watch under the decision queue
**What I asked:** Move What to watch below the decision queue.
- **⚠ Course correction (changes Claude's layout from Prompt 58):** What to watch now sits in the right column under the Decision queue; on narrow screens it follows the queue. The left column is readiness, impact, members and no-show.
- On the Unit commander view only, the right column now scrolls with the page, because two cards are too tall to pin. The queue no longer stays in view there; the Agency leader view is unchanged.

### Prompt 61: Scrolling member list, five at a time
**What I asked:** Make the member list scroll and show five at a time.
- **⚠ Course correction (replaces "6 rows and Show all" from Prompt 59):** the list is a scrolling area that shows exactly 5 rows, with a pinned column header and a soft bottom edge. The "Show all" button is gone.
- The height is measured from the fifth row, so wrapped text still shows five. Redraws keep the scroll position; changing the color filter returns to the top.

### Prompt 62: Give Red, Amber and Green a meaning; put All first
**What I asked:** Shouldn't red, amber and green mean something? And shouldn't the all-service-members filter come first?
- Labels are now **Overdue**, **Due soon** and **Current**, with the same colors and shapes. The meanings are Claude's assumption; the case-study screen only says Red, Amber and Green.
- The same words replace the color names in the member list, the decision's "Members" fact and two What to watch items. Hovering a filter, and its Explain formula, give the color and meaning.
- **All service members** is now the first filter.

### Prompt 63: Two meanings for one set of shapes (question)
**What I asked:** The chart's shapes mean On track / At risk / Critical, while the member list's mean Overdue / Due soon / Current. (Then: the no-show forecast is a third.) Any recommendations?
- Claude recommended one scale and its three words everywhere, a reason under them in the member list, and no status shapes on the no-show forecast.

### Prompt 64: Shapes by number of sides (question)
**What I asked:** Should shapes follow the number of sides (triangle, square, pentagon, hexagon, circle), leaving room for more levels?
- Claude advised against it: hard to tell apart at 12px, the triangle usually means warning, the order has to be learned, and it changes a set rule. Showed the shapes at actual size.

### Prompt 65: Adopt the side-count shapes in both views
**What I asked:** Keep my idea, with color; drop levels 4, 5 and the circle; keep the text and let the number of sides show severity. (Then: do the same in the other view.)
- **⚠ Course correction (overrides Claude's recommendation and the original shape rule):** On track = green triangle, At risk = amber square, Critical = red pentagon, in both views.
- The member list now uses Critical / At risk / On track with the reason underneath; the no-show forecast has neutral bars and no status shapes.
- Approved decisions show a check instead of the old circle.
- Updated the shape rule in `CLAUDE.md` and `BRIEF.md`.
- Fixed a bug from Prompt 61: hidden screen-reader text in the scrolling member list left a long blank area under the Unit commander page.

### Prompt 66: Collapse every decision
**What I asked:** Let all decisions in the queue collapse (one had to stay open); one can be open by default.
- Selecting the open decision's title now closes it, in both views. The top pending one is still open by default and again after switching views.
- Approving or dismissing still opens the next pending one; "Review decisions" reopens the top one if all are closed (Claude's calls).

### Prompt 67: Lighter outline on the chart/table switch
**What I asked:** (Selected the chart/table switch) Give it a light outline instead of the dark one.
- **⚠ Course correction:** the selected view's edge now uses the light border token. Claude noted this lowers the selected state's contrast below 3:1.

### Prompt 68: Filled icon for the selected view
**What I asked:** Add a filled icon.
- The selected view on the chart/table switch uses the filled version of its icon and keeps the light outline. This takes up Claude's suggestion from Prompt 67 for a clearer selected state.
- Checked in the preview: the fill follows the selection both ways, with no errors.

### Prompt 69: Status edge on the headline card, member tools in the title row
**What I asked:** Bring back an outline on the main readiness card, light rather than dark, with a very light matching fill, so status shows at a glance: try red on the Agency view and green on the Unit view. Move the member search and New service request beside the ƒ button to save height.
- **⚠ Course correction:** the status color returns to the headline card (the first prototype had a red top strip, later dropped in the redesign), now as a light full edge and faint fill. The color follows today's status, so it changes if the value does.
- In Explain mode the edge turns gray like every other card's (Claude kept the earlier rule). The fill stays.
- Flagged: the Unit card is green for today while day 90 is critical.
- Search and New service request sit on the title row, and drop under the title when the card is narrower than 760px (Claude's call).
- Checked at 1440, 1100 and 800 wide: search still filters and keeps focus; gray text on the tints is about 5.4:1.

### Prompt 70: Outline only
**What I asked:** Remove the tint; it adds too much noise.
- **⚠ Course correction:** the faint fill from Prompt 69 is gone (I had asked for it, then dropped it on seeing it). The light status outline stays, the cards are white again and the day-90 boxes are beige as before.
- Claude's suggestion of a light red tint on the Unit day-90 forecast was not taken up.
- Checked in the preview: red outline on the Agency view, green on the Unit view, gray in Explain mode.

### Prompt 71: Checkbox on the day-90 row
**What I asked:** Move the AI-guided action checkbox to the other side of the "Day 90 on the current path" line, right-aligned with the table.
- The checkbox now ends at the table's right edge, on the same row as the day-90 result.
- Claude kept its explanatory note visible: to the left of the checkbox on a wide card, on a second right-aligned line when the card is narrower than 760px.
- Checked at 1440 and 1100 wide: edges line up and ticking it still updates the count and list.

### Prompt 72: No outline either
**What I asked:** "Remove the tint" had also meant the outline.
- Claude had read it as the fill only (Prompt 70). The status outline is now gone too, so both headline cards look like every other card, as they did before Prompt 69.
- Member tools on the title row (Prompt 69) are unaffected.
- Checked in the preview on both views.

### Prompt 73: What to watch ends with the left column
**What I asked:** Can What to watch end with the last card in the left column and scroll internally?
- On the two-column layout it fills the right column down to the No-show forecast's bottom edge and scrolls inside, keeping the scroll position when the page redraws. It adds no height of its own, with a 360px floor (Claude's call).
- When the left column is long, as at 1100px wide, every item fits and the card has space below the last one. Stacked layouts show the full list.
- In Explain mode the two explanation panels end level, so the cards above them can differ slightly.
- Checked at 1440, 1100 and 800 wide, with decisions open and collapsed.

### Prompt 74: Back to the natural height
**What I asked:** Revert to how it was before.
- **⚠ Course correction:** the inner scroll from Prompt 73 is removed. What to watch shows every item at its natural height again, and the right column scrolls with the page.
- Checked in the preview, with no errors.

### Prompt 75: Cap What to watch only when it is too long
**What I asked:** If the What to watch list is too long, end it where the last card on the left column ends; otherwise let it be as tall as it needs.
- A short list keeps its natural height. A long one stops level with the No-show forecast and scrolls inside, keeping the scroll position when the page redraws.
- If the space under the queue were very small, the card would keep up to 360px (Claude's call; not reached with the current data).
- Fixed during testing: a list that fitted could still scroll slightly, so the scrollbar's space is now always held.
- Checked: capped at 1440 wide with a decision open; natural at 1440 with all closed and at 1100; full list on stacked layouts.

### Prompt 76: No shadow on scrolling areas
**What I asked:** Remove the inner shadow that appears when cards scroll.
- **⚠ Course correction:** the edge shadow and fade are gone from all four scrolling areas: the decision queue, the selected data group panel, What to watch and the member list.
- Claude noted that with hidden scrollbars, a cut-off row is now the main sign there is more.
- Checked in the preview on both views.

### Prompt 77: Commit, then next steps
**What I asked:** Commit what we have and move to the next steps.
- Committed the Unit commander view and the refinements from Prompts 53–76 as one commit. Not pushed.

### Prompt 78: Rationale and test plan
**What I asked:** Write both the rationale and the two-week test plan.
- Built **`docs/rationale.html`**, separate from the prototype, as two US Letter pages. Page 1: point of view, then first look, organization, explainability, drill-down, proof point, one system and accessibility, each with its why, plus assumptions, sample data and what isn't carried over. Page 2: seven tests ordered by risk with task, pass mark and fallback, participants and a two-week schedule.
- Written in the first person as a draft for me to edit. Pass marks, session length, participant roles and the schedule are Claude's proposals.
- Checked claims about the current screens against the PDF screenshots. The earlier "numbers disagree (91.7% vs 75.0%)" note was overstated (the second figure is the day-90 forecast) and is corrected in the notes.
- Both pages measured to fit one sheet in the preview. A PDF was not generated: the headless browser print did not finish.

### Prompt 79: Drop the "Sample members" badge
**What I asked:** (Selected the badge) Drop this.
- **⚠ Course correction:** the badge on "My service members" is gone. Claude had added it to mark the invented rows.
- The rows are still sample data. That is now said only in the card's explain panel and on the rationale page, so it needs saying in the walkthrough.

### Prompt 80: Commit the rationale; test plan is mine
**What I asked:** Commit the draft, but the test strategy should come from me separately. The rationale makes sense.
- **⚠ Course correction:** Claude's test-plan page is removed from `docs/rationale.html`, which is now the one-page rationale. I'll write the two-week test plan myself.
- Committed the rationale and the badge removal (Prompt 79). Not pushed.
- Next focus: drill-down across the levels. Asked Claude for the options.

### Prompt 81: Build the drill-down path
**What I asked:** Yes, build the path (the option Claude recommended: a click-through from the enterprise to one member, over only filling in the component menu).
- **One path opens end to end:** All components → Army National Guard → Texas → 1-901st Infantry Battalion → SSG Ortiz, by clicking the content itself. The placeholder pages are gone.
- **One page order:** headline readiness, what sits one level down (lowest first), and the decisions that cover that level. A decision approved on one level is approved on all of them. All four components open; only the Army National Guard leads further.
- **Breadcrumb:** each step names its level above its name; a switcher on the component step moves between components; a menu after the last step opens the next level.
- **Keeping your place:** the browser's Back button works and each level has its own address. Going up restores the scroll position and marks the row "Last opened". Member filters, search and list position are kept.
- **Member record:** opens beside the battalion list (a drawer under 1024px) with today, 90-day risk, day 90, AI-guided action, indicators and the readiness record. It opens from Ortiz's row or the What to watch item, and closes with ×, Escape or Back.
- **Nothing invented:** missing figures say "Not in source". The source cuts off two indicator rows: PHA is taken from the member list, the other is shown as unnamed. Ortiz's figures with AI-guided action on are labelled sample data.
- Claude's calls to confirm: the page follows the level, so the persona only sets where you start; the member record leaves out the three battalion-level What to watch items that the source repeats there; no per-member time slider (only today and day 90 exist).
- Added to the data file, without changing existing figures: the level tree, which levels each decision covers, the member record, and four explanations.
- Fixed during testing: Back reopened a record after closing it, and at 800px the drawer hid the member's name in the breadcrumb.
- Checked in the preview at 1440, 1100 and 800 wide, with no errors. Not checked with a screen reader.

### Prompt 82: Component menu alignment
**What I asked:** (Screenshot) In a narrower view the component menu's alignment was off.
- Fixed a bug from Prompt 81: in the component switcher, each row's value stopped at a different point, because the hidden tick shared the spare space with it. Values now line up on the right.
- Found while checking: at 768px "Open a unit" ran 13px past the window. Breadcrumb menus now shift left to fit.
- Checked every breadcrumb menu at 768, 800, 900 and 1024 wide, with no errors.

### Prompt 83: Should the path be dropdowns?
**What I asked:** The levels look right at the end, but the controls change as you move: some are labelled and some aren't. Keep the label, have an unchosen one say to pick one below, and use something that reads as a real dropdown. "Enterprise: All components" followed by "Open a component" is odd; could "All components" itself be the dropdown, revealing the next level once you pick, and taking you back to everything?
- Claude agreed and mocked it up, suggesting unchosen dropdowns read **All regions / All units / All members** instead of "Select one", so the same value names what's on screen and leads back up. Named costs: going up takes two clicks, and "Enterprise" leaves the path.

### Prompt 84: Build the dropdown path
**What I asked:** Yes, build it.
- **⚠ Course correction:** Claude's breadcrumb (level name over place, a component switcher, an "Open a…" menu) is replaced by one labelled dropdown per level. A dropdown appears once the level before it is chosen.
- Each menu lists "All …" first, then what's below the level above, lowest readiness first. Where the source has nothing: "No regions in source". The member menu offers All members and SSG Ortiz.
- "Enterprise" moved to the page subtitle.
- Claude's calls: picking "All …" from the top of a page no longer scrolls down to the row you came from (going up still restores the saved position); under 1024px the record drawer now starts below the dropdowns so the path fits on one row.
- Checked in the preview at 1440, 1100 and 800 wide, with no errors. Not checked with a screen reader.

### Prompt 85: Why "No regions in source"?
**What I asked:** Wherever it says no regions in source, why does it say that?
- Claude explained: the case study shows one path (Army National Guard → Texas → 1-901st → SSG Ortiz) and gives nothing beneath the other three components, so the menus were refusing to invent levels. "Source" was Claude's own shorthand and reads like an error.
- Claude suggested plainer wording.

### Prompt 86: Example levels with a placeholder page
**What I asked:** Don't block the click in the dropdown. Have some example regions, and when one is opened, let the page say it isn't built as part of the demo.
- **⚠ Course correction:** Claude's dead ends ("No regions in source", rows for "Other states and territories" that couldn't be opened) are replaced by example levels that can be chosen.
- Examples: 81st and 88th Readiness Divisions under the Army Reserve (both named in the case-study decisions); Ohio and Florida (Air National Guard); Southeast and Midwest (Navy Reserve); California and Florida beside Texas; one "Example battalion" beside the 1-901st.
- Each is marked **Not built** in menus and lists. Its page says "Not built as part of this demo", names the built path and has a "Back to …" button. It carries no figures, no further dropdown and no Explain mode.
- Claude also reworded the other "source" messages, for example "No readiness figure" and "This demo has no readiness or member count for Texas".

### Prompt 87: Bring the chevrons back
**What I asked:** The breadcrumb was interesting because it showed that each thing is part of the one before. Should we bring those chevrons back?
- **⚠ Course correction:** chevrons now sit between the dropdowns. Claude's dropdown path (Prompt 84) had spacing only.
- Claude agreed: they show that each level sits inside the one before it.
- Checked every dropdown option, Back, the "Back to …" button and a reload of an example page in the preview, plus menu placement and the member drawer at narrower widths, with no errors. Not checked with a screen reader.

### Prompt 88: Strip the placeholder pages back
**What I asked:** We don't need the "Back to …" button on the placeholder pages, or the "The full path runs through …" sentence.
- **⚠ Course correction:** Claude's button and sentence are removed. The page keeps its title, "Example region · …" line, an icon and "Not built as part of this demo". The dropdowns ("All …" or any other level) and the browser's Back button already lead out.
- Checked in the preview: both ways out work, with no errors.

### Prompt 89: Highlight the selected member's row, then commit
**What I asked:** When a service member is selected, highlight the entire row. Commit after this.
- The row of the open record is now filled across every column, with the orange left edge: the same selected style as a readiness driver. Before, only the edge marked it.
- After the record closes, the row keeps the edge and "Last opened", without the fill.
- Checked in the preview at 1440 and 800 wide, with no errors.
- Committed the drill-down work (Prompts 81 to 89). Not pushed.

### Prompt 90: Push
**What I asked:** Push.
- Pushed four commits to the private GitHub repo (up to `173bfeb`), with no divergence. They carry my personal email, as agreed.

### Prompt 91: Clickable rows and a slide-over record
**What I asked:** The whole member row should highlight on hover and open the details on click. Show the details in a slide-over drawer with an overlay behind it, wider if the content needs it.
- **⚠ Course correction:** Claude's record beside the roster (in the right column, a narrow drawer under 1024px) is replaced by one 640px drawer over a dimmed page, at every width. It slides in and out, closes with ×, the overlay, Escape or Back, and keeps keyboard focus inside while open.
- Every row now highlights and opens. Claude's call to confirm: members other than SSG Ortiz open the same drawer with their name, DoD ID and subunit and "Not built as part of this demo", matching the example regions.
- Names are underlined only on row hover. The Decision queue and What to watch stay in place behind the drawer. The record's explanation sits along the drawer's foot.
- Checked in the preview: mouse, keyboard, Back and Forward, the explain drawer on top, and widths 1440 and 768, with no errors. Not checked with a screen reader or with reduced motion on.

### Prompt 92: Tidy the record's header
**What I asked:** The drawer doesn't need the ƒ button, since the explanation is already at the bottom. Move the "AI-guided action" checkbox to the top, and drop the line "Flagged members get bundled service requests and referral follow-up."
- **⚠ Course correction:** the ƒ button is gone from the record and "AI-guided action" sits in its place beside ×. The line under the old checkbox is removed.
- The explanation now always shows along the drawer's foot. Until now it appeared only from the ƒ button or in Explain mode.
- Claude's calls: the removed paragraph also held "The figures with it on are sample data", which moved into the record's "Formula and data sources" panel. The same "Flagged members…" line stays on the My service members card.
- Fixed while testing: ticking the box in the drawer lost keyboard focus (a bug from Prompt 91).
- Checked in the preview at 1440 and 768 wide, with no errors.

### Prompt 93: Drop the "Last opened" label
**What I asked:** (Selected the label on a member row) Drop the "Last opened" label.
- **⚠ Course correction:** the visible label is gone. The orange edge alone now marks the row you came from.
- Claude's calls: removed from the level lists too, so both mark a row the same way; screen readers still hear "Last opened". Rows no longer grow taller after you come back.
- Checked on the member list and the Texas units list in the preview, with no errors.

### Prompt 94: Push
**What I asked:** Push.
- Nothing was waiting on the branch, so Claude read this as commit and push: Prompts 90 to 93 (the slide-over record, its header and the dropped label) went up in one commit.

### Prompt 95: Set the list for the next day
**What I asked:** We're not doing the Service member view or the Ask AI panel. Tomorrow: the tile row and roster table proof points; no full accessibility audit; review the "Flagged members" line and the open question; and remove the orange highlight that one row on every view carries. Keep these handy, don't do them now.
- Nothing was built.

### Prompt 96: Tile row, roster, flagged line, watch items and the orange highlight
**What I asked:** The list from Prompt 95, now to be done.

**Questions Claude asked, and my answers:**
1. Tile row: compare and rank (recommended, worst status first), one signals card, or compare in the original order? **"I want to always keep the order so things are in the same place whenever someone comes in. I am interested in what option 1 and 2 would look like. Can you make both so I can see and then tell you."**
2. Roster: group by outcome (recommended), sortable columns, or both? **Grouped and sortable.**
3. The "Flagged members…" line: **move into the ƒ panel** (recommended).
4. Who can approve decisions: owner only (recommended), higher levels too, or leave open? **Leave open, state it.**
5. The battalion's What to watch items in the record drawer: **add, collapsed** (recommended).

- **⚠ Course correction:** the orange edge on rows is gone: the selected readiness driver, the row you came from after going up, and the open member row. Selection is a neutral fill; the row you came from has no visible mark (screen readers still hear "Last opened").
- **⚠ Course correction:** the tiles keep their order (contract, compliance, alerts) instead of Claude's worst-status-first.
- **⚠ Course correction:** the roster is grouped **and** sortable, over Claude's grouping alone.
- **⚠ Course correction:** approval rights are left as they are, over Claude's "owner only". The rationale lists them as an assumption to confirm.
- **Tile row, two versions to choose from:** `?tiles=cards` (default) keeps three cards; `?tiles=list` is one "Other enterprise signals" card with a row per signal and one ƒ button. Both show each value against its reference: spend against period elapsed, compliance against its target (scale 90–100%, labelled), and alerts split into safety and system downtime. All figures from the original remain.
- **Roster:** three groups (Will lose ready status by day 90, Not ready today, Staying ready) with counts; headings stay in view while their members scroll. Member, Needs attention, MRC and Risk sort within each group, highest risk first by default. Today's status moved into Needs attention; MRC shows today → day 90; risk has a small bar, dropped in a narrow card. With AI-guided action on, members move between groups (4 losing ready status becomes 2).
- **Flagged line:** removed from the card. The ƒ panel says what AI-guided action does and that "flagged" means forecast to lose ready status, which is **our assumption** (it matches the four sample members whose figures change).
- **Watch items:** a closed "What to watch" section at the foot of Ortiz's record with the source's three items, marked as battalion-wide.
- Checked in the preview at 1440, 1100 and 768 wide: sorting, grouping, search, filters, both tile versions, the drawer and the explain panel, with no errors; no row carries an orange edge. Fixed while testing: a clipped roster column and uneven tiles at 1100. Not checked with a screen reader or with reduced motion on.
- Open: which tile version to keep.

### Prompt 97: Keep the tile cards
**What I asked:** Keep the cards.
- The three cards are the tile row. The one-card list version, its explanation entry and the `?tiles=` switch are removed. This matched Claude's recommendation: the assignment names the tile row, and each signal keeps its own ƒ explanation.
- Checked in the preview at 1440 wide: the original order, a tile's explanation, no errors.

### Prompt 98: The rationale as a web page with annotated screenshots
**What I asked:** The rationale can be a responsive web page, with screenshots of what we decided, text beside each, and circles or arrows showing what we mean. While it was being built: show me one or two screenshots first, so I can say whether it's heading the right way.
- **⚠ Course correction:** Claude stopped building the full page and mocked up two sections (First look, Roster table) for review.
- In `docs/rationale-web/`: the screenshot on the left, then a "Before" line, numbered notes and a "Why". Numbered magenta outlines match the notes; magenta isn't used in the product.
- `capture.mjs` takes the screenshots from the running prototype and records where each outline goes, so they can be retaken after design changes. It uses a hidden browser with a throwaway profile (Brave here, since Chrome isn't installed).
- Claude's calls to confirm: no screenshots from the assignment PDF (it's confidential and kept out of git); the one-page rationale stays, because the assignment asks for about one page.
- Waiting on: whether this direction is right.

### Prompt 99: Simpler path, a slash trail and a quieter chart
**What I asked:** No member dropdown at the end of the path, since a row in the list opens the side panel. Drop the word "Unit" under the battalion's name and show where it sits with forward slashes. The notes under the Impact by day 90 labels make it too complex: remove them or show them on hover.
- **⚠ Course correction:** the member dropdown Claude built is removed. The path stops at the unit; members open from their row or from What to watch.
- **⚠ Course correction:** the line under the title reads "Army National Guard / Texas · 508 service members · Data as of …". Claude applied the same rule to component, region and example pages (no level word; example pages still say "Example region" or "Example unit"). The enterprise page is unchanged.
- **⚠ Course correction:** the chart notes show on hover. Screen readers still read them beside each label, and the card's ƒ panel now explains the same things. The rows share out the card's height.
- Claude's call to confirm: the slash trail is plain text, not links; the dropdowns and Back do the navigating.
- Checked in the preview at 1440 wide: the hover note, opening and closing a record, going up with the dropdowns, the example pages and a direct member address, with no errors. Not checked with a keyboard or screen reader on the chart.

### Prompt 100: Today on the y-axis; the rationale page waits until the end
**What I asked:** The rationale page's direction looks good, so build it at the end instead of after every change. Make Today line up with the y-axis on the forecast chart; it's odd that it starts a little way in.
- **⚠ Course correction:** the gap Claude had left before Today (to keep its highlight clear of the axis) is removed. Today, its dot and its dotted line sit on the y-axis, and clicking the chart still picks the nearest horizon.
- **⚠ Course correction:** the rationale page and its screenshots are built once, after the design changes are finished. This also answers Prompt 98: the direction is approved.
- Checked in the preview at 1440 and 800 wide: the position, picking Today and Day 90 on the chart, and Projections, with no errors.

### Prompt 101: Preferences, with no separate accessibility group
**What I asked:** Which accessibility features might we need? A "Preferences" item in the avatar menu could open a modal with preferences such as reduced motion; suggest others to include as a demo. Never call out accessibility preferences separately: they're preferences like any other. Remember this.
- **Rule added:** one list of preferences, with no "Accessibility" group or label.
- Claude suggested motion, contrast, text size, chart notes (on hover or always shown), table density and how long confirmation messages stay, with the working ones driving the prototype.
- Not built yet. Waiting on: whether to build it, and whether the choices should take effect.

### Prompt 102: Components moves under the decision queue
**What I asked:** The Components card takes too much space for the little it shows. Move it below the decision queue, as in the unit view.
- On the enterprise page it now sits in the right column under the queue, and the drivers chart moves up to follow the tiles.
- **⚠ Course correction:** the queue no longer stays in view on this page. The right column scrolls with the page, like the unit view's. Claude had pinned the queue as a trial.
- Component and region pages are unchanged: their list of the level below is the main content under the headline.
- Narrow screens keep the same order as before: tiles, queue, Components, drivers.
- Checked in the preview at 1440, 1100 and 768 wide: layout, both "review" buttons reaching the queue, opening a component and coming back to its row, and its explanation, with no errors.

### Prompt 103: Build the Preferences dialog
**What I asked:** Build the preferences modal. Leave text size out, since the browser handles that; the others make sense.
- **⚠ Course correction:** no text size setting, over Claude's suggestion.
- Built: **Preferences** in the avatar menu, below the personas, opening a dialog with Motion, Contrast, Chart notes, Table density and Confirmation messages. One list, no "Accessibility" label. All five take effect.
- Claude's calls to confirm: changes apply at once, with Done to close (no Save or Reset); choices are saved in the browser; compact density shows seven members instead of five in the same space; the display-only ideas (appearance, time format, charts as tables) are left out.
- Motion styles now follow one setting that includes the device's, and "Reduced" also stops transitions and smooth scrolling.
- Checked in the preview: each preference, saving across a reload, opening and closing (button, Escape, outside click), the driver dialog still working, and the dialog at 768x600, with no errors. Preview reset to the defaults afterwards. Not checked with a screen reader.

### Prompt 104: Which drivers are darker, and a Demo view submenu
**What I asked:** On "What's driving non-readiness": why is only one bar darker? Should there be a threshold above which bars are dark, with the rest for information? Is the value of the table seeing proper numbers, and shouldn't it highlight the same rows? In the avatar menu, move the personas into a "Demo view" submenu, remove the demo footer, and leave just Demo view and Preferences.
- Answer: only the first-ranked bar was darker; the selected row is shown by its fill.
- **Claude's call to confirm:** dark = the largest groups that together make up at least half (ties included), over a fixed percentage. Today 19 + 17 + 14 = 50%, so three; at day 120 a tie makes it four (66%).
- The same groups carry a filled number and bold name in the chart and the table. The headline states the total, a key explains the mark, and the explanation panel gives the rule. The table also gained the rank column, the pending-decision marker and the total line.
- Driver names no longer cut off at 1440.
- Avatar menu: **Demo view** (submenu to the left, on hover, click or left arrow) and **Preferences**. Opened by mouse, focus stays on the avatar. Footer removed.
- Checked in the preview: both views at every horizon at 1440, the layout at 1100 and 768, the submenu by mouse and keyboard, switching persona and back, with no errors. Not checked with a screen reader.

### Prompt 105: Keep the half rule
**What I asked:** Keep that rule.
- **Confirmed:** darker driver bars are the largest groups that together make up at least half of non-readiness, ties included (the rule proposed in Prompt 104, over a fixed percentage).

### Prompt 106: The Demo view chevron
**What I asked:** The chevron on Demo view faces the wrong way.
- **⚠ Course correction:** it points right, the usual sign of a submenu, over Claude's left-pointing one (the list still opens to the left, where there's room). Right arrow now opens it from the keyboard too.
- Checked in the preview: the chevron, and opening and closing with the arrow keys, with no errors.

### Prompt 107: Build the full web rationale
**What I asked:** We're good; build the full rationale page.
- Built `docs/rationale-web/index.html`: 15 retaken screenshots with numbered circles (one arrow) beside the text, covering first look, organization, explainability, drill-down, the proof point, tiles and roster, and preferences, then the status scale, a two-persona comparison and what's assumed, sampled or left out.
- **Claude's calls to confirm:** tall screenshots sit in a narrower column; selecting a screenshot opens it full size (for phones); the drivers section has a second shot of the table; no test plan (written separately).
- "Before" lines were checked against the assignment's screenshots and wording. None of those screenshots are in the page.
- Not published; it opens from the file and needs a network connection for the font and the status icons.
- Checked in a hidden browser at 1366, 800 and 390 wide: images load, section links resolve, circle and note counts match, pointing at a note picks out its circle, no sideways scroll, no errors. Not checked with a screen reader or printed.

### Prompt 108: A floating table of contents
**What I asked:** Turn the section chips at the top of the rationale page into a table of contents floating in the blank area on the left or right, like on a blog.
- From 1100px wide it's a list that stays on the left and highlights the section being read. **Claude's call to confirm:** left rather than right, with its own column, because the wide screenshots leave no free space to float over. Narrower screens keep the chips.

### Prompt 109: Screenshots in a lightbox (sent while 108 was in progress)
**What I asked:** Clicking a screenshot opens it full screen and I have to go back; use a lightbox.
- Screenshots now open over the page. ×, Escape or the dark area closes it, and the reading position stays. When the window is too small to show actual size, selecting the picture switches between fitted and actual size. Command-click still opens a new tab.
- **Claude's call to confirm:** the enlarged picture is clean, without the circles, since their notes are out of view.
- Both checked with real clicks and keys in a hidden browser at 1728, 1366, 1100, 1099 and 390 wide, with no errors. Not tried in Safari or with a screen reader.

### Prompt 110: Scroll to a section instead of snapping
**What I asked:** Animate the scroll to the chosen place.
- The section links now glide to their section. With reduced motion set on the device they jump, as before. Checked with real clicks in a hidden browser for all nine links.

### Prompt 111: Remove the annotation note (sent while 110 was in progress)
**What I asked:** Remove the line explaining the magenta circles and how to use them.
- **⚠ Course correction:** removed, over Claude's note telling readers the circles aren't part of the product.

### Prompt 112: Jobs to be done as the title
**What I asked:** The decisions read as jobs-to-be-done: work out each persona's job, then give them the right tools. Is that right? If so, make it the rationale's title.
- Answer: mostly. Screens are organized around what each persona has to answer and do. Two limits: the jobs come from the brief's persona questions, not user research, and the shared parts serve every persona rather than one job.
- Title on both rationale pages is now "Designed around each persona's job to be done" (was "Answer each persona's question first"), and the introduction says where the jobs come from.

### Prompt 113: Everything competes for attention
**What I asked:** Instead of saying the widgets ask for attention equally, say everything is competing for attention.
- **⚠ Course correction:** both rationale pages now open "The current dashboard works, but everything on it is competing for attention."

### Prompt 114: Where the jobs come from (sent while 113 was in progress)
**What I asked:** Drop "which I read from the question the brief gives them."
- **⚠ Course correction:** removed from both pages, over Claude's wording that said where the jobs come from. The sentence now reads "Each persona has a job to do, so each screen answers what they need to know, then offers the tools to act, then shows the evidence." The working notes still record that the jobs come from the brief, not user research.

### Prompt 115: Highlight the sides rule
**What I asked:** Highlight the nuance we picked out: the number of sides on a status shape is how much attention it needs.
- Web page: a new **Status shapes** section, "More sides, more attention", right after First look, with the three shapes large, their side counts and an attention arrow, plus the old shapes as "Before" and the testing caveat. It's in the contents list.
- **Claude's call to confirm:** moved up from the One system section (now just the two-persona table and notes) so it isn't buried.
- One-pager: "More sides, more attention" in bold in the Accessibility row.

### Prompt 116: Push, then show how we worked, in three tabs
**What I asked:** Push what we have. Then, apart from the rationale, show a timeline of how we worked together: the first prompt, responses, course corrections and later prompts. Make the page three tabs: the rationale, the prompt history (with a better name) and the testing approach, to be discussed next.
- Pushed three commits to `main` (prototype, web rationale, docs).
- Three tabs: **Rationale**, **How it was built** and **Testing approach**.
- How it was built: counts, four habits, then turning points grouped by phase, with quoted prompts, what Claude did and what changed.
- **Claude's calls to confirm:** the name; separate pages rather than one; which prompts to include (30 entries covering 51 of the 116); quotes shortened and tidied, first-day entries summarized; nothing about commit email or interview timing.
- Testing approach is empty ("Not written yet"), waiting for the discussion.
- Not committed.

### Prompt 117: Preview the page in the app
**What I asked:** Show a preview of this page here.
- Added a `docs-mac` preview (port 5174) to `.claude/launch.json` and opened the history tab in the app's browser pane, with no console errors.

### Prompt 118: Revisit the testing recommendations
**What I asked:** I like this. Give me the testing recommendations again so I can think them through.
- Claude restated its earlier seven tests (from the draft removed at Prompt 80), updated the drill-down row to the built path, and suggested adding a check of the personas' jobs. Nothing was added to the Testing approach tab.

### Prompt 119: Build the testing approach as a visual page
**What I asked:** The approach makes sense. Call it concept testing and usability testing. Make it very visual: who we bring in, how many, and the timeline. Show the tasks as cue cards that flip to the pass mark and what happens on a fail. Order the tabs Rationale, Testing approach, How it was built.
- **⚠ Course correction:** the text-heavy recommendations became a visual page, and the testing tab moved ahead of How it was built (Claude had placed it last).
- `testing.html`: two large boxes (concept testing, usability testing); 10–12 people drawn as two groups; session format with a 10 and 35 minute bar; a ten-day timeline (Prepare, Sessions, Report); eight flip cue cards with a "Flip all cards" button; three "Also watching for" boxes.
- Cards flip by click, Enter or Space; the side facing up is the one read out; no animation when reduced motion is on.
- **Claude's calls to confirm:** the pass mark for the new "Are the jobs right?" card (4 of 5); the 10 and 35 minute split; which tasks count as concept and which as usability; the card wording.
- Contents list fix (all tabs): near the end of a page, the section you pick stays marked.
- Checked in headless Brave at 1440, 1280, 1100, 900, 390 and 320 wide: no overflow or errors. Not checked in Safari or with a screen reader.
- Not committed.

### Prompt 120: Commit the changes
**What I asked:** Commit the working tree changes with a sensible message.
- Committed the testing tab, the How it was built tab, the new tab order, the docs preview config and the notes. Not pushed.

### Prompt 121: Push
**What I asked:** Yes, push.
- Pushed `f642bf8` to `main`. This entry was added afterwards and goes with the next commit.

### Prompts 122–124: Links, and naming a menu link to the rationale site
**What I asked:** Link both HTML pages. Add a link to the rationale site in the avatar menu: what should it be called? Give more options; I like "About".
- Gave local links (no GitHub Pages site exists). Claude recommended "About this redesign", then listed options.

### Prompt 125: Call it BTS
**What I asked:** Let's call it BTS. That stands for "behind the scenes", right?
- **⚠ Course correction:** the label is **BTS**, over Claude's "About this redesign". Its accessible name spells it out.
- Added below a divider in the avatar menu, with a film-slate icon. The rationale pages moved from `docs/rationale-web/` to `site/bts/` so one server and one deploy hold both; `capture.mjs` moved to `docs/`; the second preview server was removed.
- **Claude's calls to confirm:** the divider, the icon and the move.

### Prompts 126–127: Open-in-new-tab icon, and a link back (sent while 125 was in progress)
**What I asked:** The menu item should have the open-in-new-tab icon. The rationale pages should link to the original site, with the same icon.
- BTS carries the icon. All three pages have **View prototype** with the same icon, opening in a new tab. Claude read "original site" as the prototype.
- Checked in headless Brave at 1440 and 390: both links by mouse, BTS also by Enter and Space; no errors, no broken images.

### Prompt 128: The shading in the first screenshot (sent while 125 was in progress)
**What I asked:** Why is there an inner shadow in the first screenshot? The capture, or added on purpose?
- Neither: a prototype bug. The closed Explain drawer sits just off the right edge and its shadow falls onto the page. Confirmed by hiding the drawer, which removes it. Not fixed yet.
- Not committed.

### Prompt 129: Auto-refresh the local preview (sent while 125 was in progress)
**What I asked:** Have the local preview update automatically as changes are made.
- New `serve.py` (Python standard library only) replaces the plain Python server in `site-mac`. It adds a small script to pages as it serves them, so the site files are unchanged and nothing extra gets published.
- Style changes swap in without a reload; other changes reload the page at the same scroll position. The prototype and the BTS pages watch only their own files, so retaking screenshots doesn't reload the prototype mid-capture.
- Windows (`serve.ps1`) has no auto-refresh.
- Tested in headless Brave by touching files.
- Not committed.

### Prompt 130: Sample figures for Texas
**What I asked:** Texas says there's no readiness figure. Can we make up something that makes sense for the demo?
- **⚠ Course correction:** Texas now shows invented figures, relaxing the earlier "don't invent figures" rule: 6,240 members, 83.6% ready. It sits above the Army National Guard (81.1%) and below the battalion (91.7%); the battalion page now compares itself with Texas.
- Marked as sample data in the region explain panel, the web rationale and the one-pager (still one page).
- **Claude's calls to confirm:** both numbers; Texas reads as Critical because it is under 85%. California and Florida stay "Not built".

### Prompt 131: Fix the shadow and retake screenshots (sent while 130 was in progress)
**What I asked:** Fix the bug, then retake the screenshots wherever needed.
- The Explain drawer now casts its shadow only while open. The right edge measures flat.
- Retook all screenshots, which also picks up Texas's figures. Moved one circle number on the drill-down shot off the member count.
- Not committed.

### Prompt 132: README with preview instructions, then push
**What I asked:** Add instructions for running the local preview to the README on GitHub, and push whatever needs pushing.
- New `README.md`: clone, start the preview on Mac/Linux or Windows, the two addresses, common problems, and what's where. The Windows command wasn't run (no Windows machine here).
- Opening `site/index.html` as a file did show the app in a Mac browser, unlike the note in `CLAUDE.md`; the README just says to use the preview.
- Committed in three pieces and pushed. A command mistake first gave two commits the wrong messages; Claude rewrote them before anything was pushed.

### Prompt 133: Design decisions in Behind the scenes (sent while 132 was in progress)
**What I asked:** A page, or just a little section in How it was built, on the design decisions: type, icons, components and colors.
- A **Design decisions** section on How it was built, after "How I worked", with a contents link. Four cards, each a live specimen above a short note. Reasons come only from what was already recorded; no new reason was made up for choosing Inter.
- Not a separate page, so the three tabs stay as they are.
- Checked in headless Brave at 1440, 1024 and 390.

### Prompts 134–135: Nothing runs on a phone (sent while 133 was in progress)
**What I asked:** Don't do anything for the phone; show the message if someone opens this there, without "Show it anyway". It's fine if someone asks their phone for the desktop site and then sees it.
- **⚠ Course correction:** Claude was fixing the new section's phone-width layout; the phone-only fix was dropped.
- A phone, held either way, shows only "Please use a desktop", on the prototype and all three BTS pages. No button, and no "or make this window wider".
- Asked for the desktop site (a page 980px wide or more), the phone gets the page.
- **Claude's calls to confirm:** applying it to the BTS pages too; leaving tablets and narrow desktop windows as before, with "Show it anyway" still there for zoomed desktop readers.
- Checked in headless Brave with emulated phones, tablets and desktop windows. Not tried on a real phone.

### Prompt 136: Push, and an unlisted repository?
**What I asked:** Push any changes. Can the GitHub repository be public but unlisted, so only people with the link can find and view it?
- Committed and pushed Prompts 133–135.
- GitHub has no unlisted setting: a repository is public or private. Visibility not changed.

### Prompt 137: Public for a while, and a license
**What I asked:** Can the repository be made public and later private again? Can we include a license saying no one can copy, recreate or do anything with it?
- Visibility can be switched both ways, but copies and forks made while it is public stay. Not changed.
- Added an all-rights-reserved `LICENSE` and a short README section. It can't remove GitHub users' right to view and fork a public repository, and it doesn't claim the case study material.

### Prompt 138: Set the repository to public
**What I asked:** Push whatever else is needed, and set the repository to public from here.
- Before switching: scanned the tracked files and history; no keys or passwords found, and no PDF was ever committed. The brief and this log describe the interview, and most commits carry the personal email (raised in Prompt 137's answer).
- Committed and pushed the license, then set the repository to **public**. A signed-out request confirmed the page loads.
- To switch back: repository Settings → Danger Zone, or ask Claude. Copies made while public stay.
