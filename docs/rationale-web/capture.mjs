/* Takes the screenshots for the rationale page and records where each annotation goes.
 *
 *   1. Serve the prototype:  python3 -m http.server 5173 --bind 127.0.0.1 --directory site
 *   2. Run:                  node docs/rationale-web/capture.mjs
 *
 * Needs Node 22 or later and a Chromium browser: Chrome, Brave or Edge in the usual Mac places,
 * or set CHROME to its path. It runs hidden, with a throwaway profile.
 * Writes shots/*.webp and shots/marks.js. Re-run after the prototype changes. */
import { spawn } from "node:child_process";
import { existsSync, mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const APP = process.env.APP || "http://127.0.0.1:5173/";
const CHROME = process.env.CHROME || ["Google Chrome", "Brave Browser", "Microsoft Edge", "Chromium"]
  .map((n) => `/Applications/${n}.app/Contents/MacOS/${n}`)
  .find((path) => existsSync(path));
if (!CHROME) throw new Error("No Chromium browser found; set CHROME to its path");
const OUT = join(dirname(fileURLToPath(import.meta.url)), "shots");
const PORT = 9347;
const WIDTH = 1440;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/* ---------- Helpers that run in the page ---------- */
const PAGE = `
  window.$q = (s) => { const el = document.querySelector(s); if (!el) throw new Error("Missing " + s); return el; };
  window.$click = async (s, wait = 450) => { $q(s).click(); await new Promise((r) => setTimeout(r, wait)); };
  window.$unit = async () => { await $click('[data-menu="avatar"]'); await $click('[data-persona="unit"]', 700); };
`;

/* Each shot: how to get the screen into state, what to crop to, and what to point at.
   crop: null is the whole window; otherwise the box around the listed elements, plus padding.
   marks: [number, selector, options]; option "to" stretches a mark to a second element,
          and "padY" pads top and bottom differently from the sides.
   arrows: [from selector, to selector, options]. */
const SHOTS = [
  {
    id: "agency-first", height: 900, crop: null,
    marks: [
      [1, ".hero-primary", { pad: 6, corner: "l" }],
      [2, ".outlook-grid", { pad: 6, corner: "l" }],
      [3, ".hero-cta", { pad: 4, corner: "l" }],
      [4, '[data-card="decisions"] .card', { pad: 4 }],
    ],
  },
  {
    id: "unit-first", height: 1400, setup: "await $unit();",
    crop: { els: [".page-head", ".grid-hero"], pad: 20 },
    marks: [
      [1, ".hero-primary", { pad: 6, corner: "l" }],
      [2, ".hero .outlook", { pad: 6, corner: "l" }],
      [3, ".impact-rows", { pad: 6, corner: "l" }],
    ],
  },
  {
    id: "queue", height: 1400, crop: { els: ['[data-card="decisions"] .card'], pad: 20 },
    marks: [
      [1, '[data-card="decisions"] .card-subtitle', { pad: 5, corner: "l" }],
      [2, ".queue-progress", { pad: 4, padY: -7, corner: "l" }],
      [3, ".decision.is-open .decision-stats", { pad: 6, padY: 2, corner: "l" }],
      [4, ".decision.is-open .decision-facts", { pad: 6, padY: 3, corner: "l" }],
      [5, ".decision.is-open .decision-actions", { pad: 5, corner: "l" }],
    ],
  },
  {
    id: "horizon", height: 1400,
    setup: `await $click('[data-action="scenario"]', 2000); await $click('[data-menu="horizon"]'); await $click('[data-action="horizon"][data-index="3"]', 900);`,
    crop: { els: [".context-bar", ".grid-hero"], pad: 0, bottom: 20 },
    marks: [
      [1, '[data-action="scenario"]', { pad: 6 }],
      [2, '[data-menu="horizon"]', { pad: 5, corner: "tr" }],
      [3, "#trend-chart", { pad: 2, corner: "l" }],
      [4, ".hero .meter-note", { pad: 5, corner: "l" }],
    ],
  },
  {
    id: "explain", height: 1400, setup: `await $click('[data-action="focus"][data-key="readiness"]', 900);`,
    crop: { els: ['[data-card="readiness"] .card', '[data-card="readiness"] .explain-panel'], pad: 36 },
    marks: [
      [1, '[data-card="readiness"] .explain-btn', { pad: 5, round: true }],
      [2, '[data-card="readiness"] .explain-panel', { pad: 4 }],
      [3, '[data-card="readiness"] .explain-more', { pad: 5, corner: "tr" }],
    ],
  },
  {
    id: "sheet", height: 900,
    setup: `await $click('[data-action="focus"][data-key="readiness"]', 700); await $click('[data-explain="readiness"]', 900);`,
    crop: { els: [".sheet.open"], pad: 0, bottomOf: ".sheet.open .sheet-section:last-child", bottom: 20 },
    marks: [
      [1, ".sheet.open .sheet-section:nth-child(1)", { pad: 9, padY: -8, corner: "tr" }],
      [2, ".sheet.open .sheet-section:nth-child(2)", { pad: 9, padY: -5, corner: "tr" }],
      [3, ".sheet.open .sheet-section:nth-child(3)", { pad: 9, padY: -5, corner: "tr" }],
      [4, ".sheet.open .sheet-section:nth-child(4)", { pad: 9, padY: -5, corner: "tr" }],
    ],
  },
  {
    id: "levels", height: 1600, setup: `await $click('.level-row[data-id="arng"]', 800);`,
    crop: { els: [".context-bar", '[data-card="below"]'], pad: 0, bottom: 20 },
    marks: [
      [1, ".breadcrumb ol", { pad: 6 }],
      [2, ".grid-hero .card, .page .hero", { pad: 4 }],
      [3, '[data-card="below"] .level-rows', { pad: 2, corner: "l" }],
    ],
  },
  {
    id: "record", height: 900,
    setup: `await $unit(); $q(".members-card").scrollIntoView(); window.scrollBy(0, -80); await $click('.member-link[data-id="ortiz"]', 900);`,
    crop: null,
    marks: [
      [1, "tr.member-row.is-open", { pad: 0, clipRight: ".member-sheet", corner: "l" }],
      [2, '.member-sheet [data-action="guided"]', { pad: 6 }],
      [3, ".member-sheet .member-facts", { pad: 6, corner: "tr" }],
      [4, ".member-sheet .explain-panel", { pad: -4, corner: "l" }],
    ],
    arrows: [["tr.member-row.is-open", ".member-sheet .member-facts", { clipFrom: ".member-sheet" }]],
  },
  {
    id: "drivers", height: 1900,
    setup: `await $click('[data-menu="horizon"]'); await $click('[data-action="horizon"][data-index="3"]', 900);`,
    crop: { els: ['[data-card="drivers"] .card'], pad: 20 },
    marks: [
      [1, '[data-card="drivers"] .card-subtitle', { pad: 5, corner: "l" }],
      [2, ".driver:nth-child(1)", { to: ".driver:nth-child(3)", pad: 2, corner: "l" }],
      [3, ".drivers-head > :nth-child(3)", { pad: 4 }],
      [4, ".detail-box", { pad: 4, corner: "tr" }],
      [5, '[data-card="drivers"] .segmented', { pad: 5 }],
    ],
  },
  {
    id: "drivers-table", height: 1900,
    setup: `await $click('[data-menu="horizon"]'); await $click('[data-action="horizon"][data-index="3"]', 900); await $click('[data-action="driver-view"][data-value="table"]', 600);`,
    crop: { els: ['[data-card="drivers"] .card'], pad: 20 },
    marks: [
      [1, ".drivers-table tbody tr:nth-child(1)", { to: ".drivers-table tbody tr:nth-child(3)", pad: 2, corner: "l" }],
      [2, ".drivers-table thead th:nth-child(6)", { to: ".drivers-table tbody tr:last-child td:nth-child(6)", pad: 0 }],
      [3, ".drivers-key", { pad: 5, corner: "l" }],
    ],
  },
  {
    id: "preferences", height: 900,
    setup: `await $click('[data-menu="avatar"]'); await $click('[data-action="preferences"]', 700);`,
    crop: { els: [".modal.prefs"], pad: 28 },
    marks: [1, 2, 3, 4, 5].map((n) => [n, `.pref:nth-child(${n}) .segmented`, { pad: 4, corner: "tr" }]),
  },
  {
    id: "tiles", height: 1400, crop: { els: [".tiles"], pad: 20 },
    marks: [
      [1, ".tiles > :nth-child(1) .tile-meter", { pad: 6, corner: "l" }],
      [2, ".tiles > :nth-child(2) .tile-meter", { pad: 6, corner: "l" }],
      [3, ".tiles > :nth-child(3) .tile-parts", { pad: 6, corner: "l" }],
    ],
  },
  {
    id: "roster", height: 1900, setup: "await $unit();",
    crop: { els: [".members-card"], pad: 20 },
    marks: [
      [1, ".counts", { pad: 5, corner: "l" }],
      [2, ".roster tbody:nth-of-type(1) .roster-group th", { pad: -2, corner: "l" }],
      [3, ".roster th[aria-sort]", { pad: -2, corner: "tr" }],
      [4, ".roster .member-row .mrc-path", { pad: 6, corner: "l" }],
      [5, ".roster tbody:nth-of-type(2) .roster-group th", { pad: -2, corner: "l" }],
    ],
  },
  {
    id: "roster-guided", height: 1900,
    setup: `await $unit(); await $click('.members-bar [data-action="guided"]');`,
    crop: { els: [".members-card"], pad: 20 },
    marks: [
      [1, '.members-bar [data-action="guided"]', { pad: 6, corner: "l" }],
      [2, ".members-outlook", { pad: 5, corner: "l" }],
      [3, ".roster tbody:nth-of-type(1) .roster-group th", { pad: -2, corner: "l" }],
      [4, ".roster .member-row td:nth-child(4)", { pad: -4, corner: "l" }],
    ],
  },
  {
    id: "watch", height: 1900,
    setup: `await $unit(); const link = $q(".watch-list .watch-open"); let box = link.parentElement; while (box.scrollHeight <= box.clientHeight + 1) box = box.parentElement; box.scrollTop += link.getBoundingClientRect().bottom - box.getBoundingClientRect().bottom + 20; await new Promise((r) => setTimeout(r, 300));`,
    crop: { els: ['[data-card="unitWatch"] .card'], pad: 20 },
    marks: [
      [1, ".watch-list .watch:nth-child(4) > .status", { pad: 3, round: true, corner: "l" }],
      [2, ".watch-list .watch:nth-child(4) .watch-why", { pad: 5, corner: "l" }],
      [3, ".watch-list .watch-open", { pad: 5, corner: "l" }],
    ],
  },
];

/* ---------- Chrome DevTools Protocol ---------- */
const profile = mkdtempSync(join(tmpdir(), "vh-shots-"));
const chrome = spawn(CHROME, [
  "--headless=new", `--remote-debugging-port=${PORT}`, `--user-data-dir=${profile}`,
  "--no-first-run", "--no-default-browser-check", "--hide-scrollbars", "about:blank",
], { stdio: "ignore" });

async function connect() {
  for (let i = 0; i < 60; i++) {
    try {
      const tabs = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
      const page = tabs.find((t) => t.type === "page");
      if (page) return page.webSocketDebuggerUrl;
    } catch { /* not listening yet */ }
    await sleep(250);
  }
  throw new Error("Chrome didn't start");
}

try {
  const ws = new WebSocket(await connect());
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const waiting = new Map();
  ws.onmessage = (m) => {
    const d = JSON.parse(m.data);
    const w = waiting.get(d.id);
    if (!w) return;
    waiting.delete(d.id);
    d.error ? w.rej(new Error(d.error.message)) : w.res(d.result);
  };
  const send = (method, params = {}) =>
    new Promise((res, rej) => { waiting.set(++id, { res, rej }); ws.send(JSON.stringify({ id, method, params })); });
  const run = async (expression) => {
    const r = await send("Runtime.evaluate", { expression, awaitPromise: true, returnByValue: true });
    if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
    return r.result.value;
  };

  await send("Page.enable");
  await send("Network.enable");
  await send("Network.setCacheDisabled", { cacheDisabled: true });
  mkdirSync(OUT, { recursive: true });
  const all = {};

  for (const shot of SHOTS) {
    await send("Emulation.setDeviceMetricsOverride", { width: WIDTH, height: shot.height, deviceScaleFactor: 2, mobile: false });
    await send("Page.navigate", { url: "about:blank" });
    await sleep(150);
    await send("Page.navigate", { url: `${APP}#/enterprise` });
    await sleep(900);
    await run(`(async () => { await document.fonts.ready; ${PAGE} await new Promise((r) => setTimeout(r, 500)); ${shot.setup || ""} document.activeElement?.blur(); await new Promise((r) => setTimeout(r, 600)); })()`)
      .catch((e) => { throw new Error(`${shot.id}: ${e.message}`); });

    const geo = await run(`(() => {
      const shot = ${JSON.stringify(shot)};
      const rect = (s) => { const r = $q(s).getBoundingClientRect(); return { x: r.left, y: r.top, r: r.right, b: r.bottom }; };
      let crop = { x: 0, y: 0, r: innerWidth, b: innerHeight };
      if (shot.crop) {
        const boxes = shot.crop.els.map(rect), p = shot.crop.pad;
        crop = { x: Math.min(...boxes.map((b) => b.x)) - p, y: Math.min(...boxes.map((b) => b.y)) - p,
                 r: Math.max(...boxes.map((b) => b.r)) + p, b: Math.max(...boxes.map((b) => b.b)) + p };
        if (shot.crop.bottomOf) crop.b = rect(shot.crop.bottomOf).b;
        if (shot.crop.bottom) crop.b += shot.crop.bottom;
        crop = { x: Math.max(0, crop.x), y: Math.max(0, crop.y), r: Math.min(innerWidth, crop.r), b: Math.min(innerHeight, crop.b) };
      }
      const w = crop.r - crop.x, h = crop.b - crop.y;
      const pct = (v, size) => Math.round((v / size) * 10000) / 100;
      const marks = shot.marks.map(([n, sel, o = {}]) => {
        const b = rect(sel), p = o.pad || 0, py = o.padY ?? p;
        if (o.to) {
          const t = rect(o.to);
          Object.assign(b, { x: Math.min(b.x, t.x), y: Math.min(b.y, t.y), r: Math.max(b.r, t.r), b: Math.max(b.b, t.b) });
        }
        if (o.clipRight) b.r = Math.min(b.r, rect(o.clipRight).x - 8);
        const x = Math.max(crop.x + 2, b.x - p), y = Math.max(crop.y + 2, b.y - py);
        const r = Math.min(crop.r - 2, b.r + p), bt = Math.min(crop.b - 2, b.b + py);
        return { n, x: pct(x - crop.x, w), y: pct(y - crop.y, h), w: pct(r - x, w), h: pct(bt - y, h), round: !!o.round, corner: o.corner || "tl" };
      });
      const arrows = (shot.arrows || []).map(([from, to, o = {}]) => {
        const a = rect(from), b = rect(to);
        if (o.clipFrom) a.r = Math.min(a.r, rect(o.clipFrom).x - 8);
        return { x1: a.r - crop.x - 24, y1: a.y - crop.y - 4, x2: b.x - crop.x - 10, y2: (b.y + b.b) / 2 - crop.y };
      });
      return { crop: { x: crop.x, y: crop.y, width: w, height: h }, marks, arrows };
    })()`).catch((e) => { throw new Error(`${shot.id}: ${e.message}`); });

    const { data } = await send("Page.captureScreenshot", {
      format: "webp", quality: 90,
      ...(shot.crop ? { clip: { ...geo.crop, scale: 1 } } : {}),
    });
    writeFileSync(join(OUT, `${shot.id}.webp`), Buffer.from(data, "base64"));
    all[shot.id] = { width: Math.round(geo.crop.width), height: Math.round(geo.crop.height), marks: geo.marks, arrows: geo.arrows };
    console.log(shot.id, `${all[shot.id].width}×${all[shot.id].height}`);
  }
  writeFileSync(join(OUT, "marks.js"), `/* Written by capture.mjs: don't edit by hand. */\nwindow.SHOTS = ${JSON.stringify(all, null, 1)};\n`);
  ws.close();
} finally {
  const gone = new Promise((r) => chrome.once("exit", r));
  chrome.kill();
  await gone;
  rmSync(profile, { recursive: true, force: true, maxRetries: 5 });
}
