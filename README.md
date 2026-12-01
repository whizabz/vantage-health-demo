# Vantage Health: readiness dashboard redesign

A UX case study: a redesign of a multi-persona military medical readiness dashboard, built as a working prototype in plain HTML, CSS and JavaScript. There is no build step and nothing to install from a package manager. All figures are demo data.

## Run the local preview

You need an internet connection, since the font and icons load from the web.

### 1. Get the code

```bash
git clone https://github.com/whizabz/vantage-health-demo.git
```

```bash
cd vantage-health-demo
```

### 2. Start the preview

**Mac or Linux** (needs Python 3):

```bash
python3 serve.py
```

Open pages refresh by themselves when you save a file. Style changes appear without a reload.

**Windows** (PowerShell, nothing else needed; no auto-refresh):

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File serve.ps1
```

### 3. Open it

| What | Address |
|---|---|
| Prototype | http://localhost:5173 |
| Behind the scenes: rationale, testing approach, how it was built | http://localhost:5173/bts/index.html |

From the prototype, the same pages are under the avatar menu (top right) → **BTS**.

Press `Ctrl+C` in the terminal to stop the preview.

### If something goes wrong

- **Port 5173 is in use:** pick another, with `python3 serve.py 5174` on Mac or Linux, or by adding `-Port 5174` to the Windows command. Then use that number in the addresses above.
- **"Please use a desktop" message:** the prototype is designed for desktop widths. Widen the window. A phone shows only this message unless its browser asks for the desktop site.

## What's where

| Path | Contents |
|---|---|
| `site/` | The prototype: `index.html`, `styles.css`, `data.js` (the data model), `app.js` |
| `site/bts/` | The behind-the-scenes pages |
| `docs/` | The one-page rationale, working notes, and `capture.mjs`, which retakes the rationale screenshots |
| `BRIEF.md` | Scope and design rules |
| `BUILD-LOG.md` | History and decisions |

## License

Copyright © 2026 Abhimanyu Sirothia. All rights reserved. This is not open source: see [LICENSE](LICENSE).
