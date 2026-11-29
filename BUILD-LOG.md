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
