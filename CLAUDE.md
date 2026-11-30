# Vantage Health readiness dashboard: Claude instructions

This is an interview UX case study: a redesign of a multi-persona readiness dashboard. Work happens on **two machines** (Windows and Mac), synced through the private GitHub repo `whizabz/vantage-health-demo`.

## Start of every session (both machines)
1. **Sync first.** A SessionStart hook runs `git pull --ff-only` automatically (`.claude/settings.json`). Check its output.
   - If it failed (local changes, a diverged branch, or no network), **stop and tell the user before editing anything.** Never force-push or reset to get around it.
   - If the hook didn't run, run `git pull --ff-only` yourself before making any change.
2. Read **`BRIEF.md`** for scope, visual rules and constraints.
3. Read **`BUILD-LOG.md`** for history, decisions, and the user's course corrections. The latest entry says where work stopped.
4. Skim **`docs/rationale-notes.md`**: raw material for the final rationale deck.

## End of every working chunk
- **Commit only when the user says to.** Don't commit or push on your own, and don't assume one approval covers later changes. When asked, keep commits small and descriptive; pushing is what lets the other machine pick the work up.
- The user's commits use their GitHub no-reply email. Set it in the repo's local git config on a new machine if it's missing: `git config user.email "7761263+whizabz@users.noreply.github.com"` and `git config user.name "Abhimanyu Sirothia"`.

## Files you must keep up to date (all tracked in git)
- **`BUILD-LOG.md`**: after each prompt or build step, add the user's request (summarized), the questions you asked, and the decisions made. Mark any place where the user overrode your recommendation as **⚠ Course correction**.
- **`docs/rationale-notes.md`**: for every design decision, add what changed, why, and which evaluation criterion it serves. The final rationale and test plan are built from this as a **separate** deck or page, **not** inside the prototype.
- **`BRIEF.md`**: update it when scope or rules change.

## Project layout
- `site/`: the prototype. Plain HTML/CSS/JS, no build step.
  - `index.html`: loads Inter (Google Fonts) and Phosphor icons (unpkg CDN).
  - `styles.css`: design tokens and all components. Reuse these; don't invent one-off styles.
  - `data.js`: the single data model (`window.VH`). Includes the Explain-mode content for each widget.
  - `app.js`: state, views and rendering.
- `serve.ps1`: Windows local preview at http://localhost:5173. On Mac: the `site-mac` config in `.claude/launch.json`, or `cd site && python3 -m http.server 5173`.
  - Opening `index.html` as a file shows a blank page; it needs a server.
- The assignment PDF is **not** in git (it's confidential, and `.gitignore` excludes it). Ask the user if you need it.

## Non-negotiables (details in BRIEF.md)
- **Typography and icons:** Inter only, no serif. Phosphor icons only.
- **One component system:** shadcn-style. Every new component uses the existing tokens.
- **Accessibility:** status is always color + shape + label. Severity rises with the number of sides: on track = green triangle, at risk = amber square, critical = red pentagon.
- **Data:** the data model and what each widget shows can't change. Only presentation can.
- **Brand:** "Vantage Health", with an orange circle outline as the logo.
- **Scope:** personas are Agency leader and Unit commander, with Service member (mobile + desktop) as a stretch goal. Proof-point order: pie chart (done) → tile row → roster table.
