/* Vantage Health: app shell + views. Vanilla JS, no build step. */
(function () {
  const D = window.VH;
  const $ = (sel, root = document) => root.querySelector(sel);

  const state = {
    persona: "agency",
    horizon: 0, // index into D.horizons
    scenario: "current", // "current" | "decisions"
    explain: false,
    driver: "dental",
    driverView: "chart",
    decisions: { d1: "pending", d2: "pending", d3: "pending" },
    menu: null, // "avatar" | "drill"
    sheet: null, // explain key
    page: "dashboard", // "dashboard" | "rationale" | "stub"
    scope: ["enterprise"],
  };

  /* ---------------- helpers ---------------- */
  const fmt = (n) => n.toLocaleString("en-US");
  const pct = (n, d = 1) => `${n.toFixed(d)}%`;
  const persona = () => D.personas.find((p) => p.id === state.persona);
  const hz = () => D.horizons[state.horizon];
  const readinessSeries = () => D.enterprise.readiness[state.scenario];
  const readinessAt = (i, scen = state.scenario) => D.enterprise.readiness[scen][i];
  const nonReadyAt = (i) => Math.round(D.enterprise.members * (1 - readinessAt(i) / 100));

  const STATUS = {
    critical: { icon: "ph-square", cls: "status-critical", label: "Critical" },
    warning: { icon: "ph-triangle", cls: "status-warning", label: "High" },
    good: { icon: "ph-circle", cls: "status-good", label: "On track" },
  };
  const status = (kind, label) =>
    `<span class="status ${STATUS[kind].cls}"><i class="ph-fill ${STATUS[kind].icon}" aria-hidden="true"></i>${label || STATUS[kind].label}</span>`;

  const delta = (v, { goodWhenUp = true, unit = " pts", digits = 1 } = {}) => {
    if (Math.abs(v) < 0.05) return `<span class="delta delta-flat">no change</span>`;
    const up = v > 0;
    const good = up === goodWhenUp;
    return `<span class="delta ${good ? "delta-good" : "delta-bad"}"><i class="ph-bold ${up ? "ph-arrow-up" : "ph-arrow-down"}" aria-hidden="true"></i>${Math.abs(v).toFixed(digits)}${unit}<span class="sr-only">${up ? " increase" : " decrease"}</span></span>`;
  };

  const explainBtn = (key, label = "Explain") =>
    `<button class="btn btn-ghost btn-sm explain-btn" data-explain="${key}" aria-label="How ${D.explain[key].title} is calculated"><i class="ph ph-function" aria-hidden="true"></i>${label}</button>`;

  const explainInline = (key) =>
    `<div class="explain-inline"><i class="ph ph-function" aria-hidden="true"></i><div><b>How it's calculated:</b> ${D.explain[key].summary}</div></div>`;

  /* ---------------- shell ---------------- */
  function header() {
    const p = persona();
    return `
    <header class="app-header">
      <a class="brand" href="#" data-action="home" aria-label="Vantage Health home">
        <span class="brand-mark" aria-hidden="true"></span>
        <span class="brand-name">Vantage Health</span>
        <span class="brand-product">Readiness intelligence</span>
      </a>
      <div class="header-spacer"></div>
      <div class="header-actions">
        <button class="switch" role="switch" aria-checked="${state.explain}" data-action="toggle-explain" title="Show how every number is calculated">
          <span class="switch-track" aria-hidden="true"></span>Explain mode
        </button>
        <div style="position:relative">
          <button class="avatar-btn" data-action="menu" data-menu="avatar" aria-haspopup="menu" aria-expanded="${state.menu === "avatar"}">
            <span class="avatar" aria-hidden="true">${p.initials}</span>
            <span class="avatar-meta"><b>${p.person}</b><span>${p.name}</span></span>
            <i class="ph ph-caret-down" aria-hidden="true" style="color:var(--ink-3)"></i>
          </button>
          ${state.menu === "avatar" ? avatarMenu() : ""}
        </div>
      </div>
    </header>`;
  }

  function avatarMenu() {
    return `
    <div class="menu" role="menu" style="right:0; top:42px">
      <div class="menu-label">View as persona <span class="badge" style="height:18px;margin-left:4px">Demo</span></div>
      ${D.personas
        .map(
          (p) => `<button class="menu-item" role="menuitemradio" aria-checked="${p.id === state.persona}" data-action="persona" data-persona="${p.id}" ${p.built ? "" : "disabled"}>
            <span class="avatar" style="width:24px;height:24px;font-size:10px;${p.built ? "" : "background:var(--ink-4)"}" aria-hidden="true">${p.initials}</span>
            <span>${p.name}<small>${p.built ? p.person : "Not in this prototype"}</small></span>
            ${p.id === state.persona ? '<i class="ph-bold ph-check check" aria-hidden="true"></i>' : ""}
          </button>`
        )
        .join("")}
    </div>`;
  }

  function contextBar() {
    const crumbs = state.scope
      .map((id, i) => {
        const n = D.scopeNodes[id];
        const last = i === state.scope.length - 1;
        return `${i ? '<i class="ph ph-caret-right sep" aria-hidden="true"></i>' : ""}
          <button data-action="crumb" data-index="${i}" ${last ? 'aria-current="page"' : ""}>
            ${i === 0 ? '<i class="ph ph-globe-hemisphere-west" aria-hidden="true"></i>' : ""}${n.label}
          </button>`;
      })
      .join("");
    const canDrill = state.scope.length === 1;
    return `
    <div class="context-bar">
      <nav class="breadcrumb" aria-label="Scope">
        ${crumbs}
        ${
          canDrill
            ? `<span style="position:relative">
                <button data-action="menu" data-menu="drill" aria-haspopup="menu" aria-expanded="${state.menu === "drill"}" style="color:var(--ink-3)">
                  <i class="ph ph-caret-right" aria-hidden="true"></i>Drill into component<i class="ph ph-caret-down" aria-hidden="true"></i>
                </button>
                ${state.menu === "drill" ? drillMenu() : ""}
              </span>`
            : ""
        }
      </nav>
      <div class="context-controls">
        <div class="control-group">
          <span class="control-label" id="hz-label">Horizon</span>
          <div class="segmented" role="group" aria-labelledby="hz-label">
            ${D.horizons.map((h, i) => `<button aria-pressed="${i === state.horizon}" data-action="horizon" data-index="${i}">${h.short}</button>`).join("")}
          </div>
        </div>
        <div class="control-group">
          <span class="control-label" id="sc-label">Projection</span>
          <div class="segmented" role="group" aria-labelledby="sc-label">
            <button aria-pressed="${state.scenario === "current"}" data-action="scenario" data-value="current">Current path</button>
            <button aria-pressed="${state.scenario === "decisions"}" data-action="scenario" data-value="decisions"><i class="ph ph-sparkle" aria-hidden="true" style="margin-right:4px;color:var(--ai)"></i>If decisions approved</button>
          </div>
        </div>
      </div>
    </div>`;
  }

  function drillMenu() {
    return `
    <div class="menu" role="menu" style="left:0; top:34px">
      <div class="menu-label">Components, by readiness</div>
      ${[...D.components]
        .sort((a, b) => a.readiness - b.readiness)
        .map(
          (c) => `<button class="menu-item" role="menuitem" data-action="drill" data-id="${c.id}">
            ${status(c.readiness < 85 ? "critical" : "warning", "")}
            <span>${c.label}<small>${fmt(c.members)} members</small></span>
            <span class="num" style="margin-left:auto;font-weight:600">${pct(c.readiness)}</span>
          </button>`
        )
        .join("")}
    </div>`;
  }

  /* ---------------- Agency leader ---------------- */
  function agencyView() {
    const h = hz();
    return `
    <div class="page">
      <div class="page-head">
        <div>
          <h1>Force readiness</h1>
          <p>All components · ${fmt(D.enterprise.members)} service members · Data as of ${D.asOf}</p>
        </div>
      </div>

      <div class="grid-hero">
        ${heroCard()}
        ${trendCard()}
      </div>

      <section aria-label="Other enterprise signals" class="tiles">
        ${D.tiles.map(tile).join("")}
      </section>

      ${decisionCard()}

      ${driversCard()}
    </div>`;
  }

  function heroCard() {
    const today = readinessAt(0);
    const i = state.horizon;
    const h = hz();
    const target = D.enterprise.target;
    const proj = readinessAt(i);
    const projCurrent90 = readinessAt(3, "current");
    const gap = (target - today).toFixed(1);
    const pending = D.decisions.filter((d) => state.decisions[d.id] === "pending").length;
    const dayHit = D.enterprise.readiness.decisions.findIndex((v) => v >= target);
    const answer =
      `<b>${gap} pts below the ${target}% target.</b> ` +
      `On the current path the force reaches ${pct(projCurrent90)} by day 90 and misses target. ` +
      (pending
        ? `Approving the ${pending} pending decision${pending > 1 ? "s" : ""} reaches target by <b>${D.horizons[dayHit].label.toLowerCase()}</b>.`
        : `All decisions are actioned and the projection reaches target by <b>${D.horizons[dayHit].label.toLowerCase()}</b>.`);
    const lo = 70, hi = 100;
    const x = (v) => ((v - lo) / (hi - lo)) * 100;
    return `
    <article class="card hero" data-ai="true" aria-labelledby="hero-title">
      <div class="hero-top">
        <div>
          <p class="eyebrow" id="hero-title">Joint force readiness</p>
          <div class="hero-value">
            <span class="value">${pct(today)}</span>
            ${delta(D.enterprise.lastMonthDelta)}<span class="muted" style="font-size:12px">vs last month</span>
          </div>
        </div>
        <div class="card-actions">${status("critical", "Below target")}</div>
      </div>
      <p class="hero-answer">${answer}</p>
      <div>
        <div class="meter" role="img" aria-label="Today ${pct(today)}, ${h.label} projection ${pct(proj)}, target ${target}%">
          <div class="meter-fill" style="width:${x(today)}%"></div>
          ${i > 0 ? `<div class="meter-proj" style="left:${x(today)}%; width:${Math.max(0, x(proj) - x(today))}%"></div>` : ""}
          <div class="meter-target" style="left:${x(target)}%"></div>
        </div>
        <div class="meter-scale" style="position:relative"><span>${lo}%</span><span style="position:absolute;left:${x(target)}%;transform:translateX(-50%);color:var(--ink);font-weight:500">Target ${target}%</span><span>${hi}%</span></div>
        ${i > 0 ? `<p class="muted" style="margin:8px 0 0;font-size:12px"><span style="display:inline-block;width:12px;height:8px;border-radius:2px;background:repeating-linear-gradient(135deg,var(--series-1-mid) 0 3px,var(--series-1-soft) 3px 6px);margin-right:6px"></span>Projected ${h.label.toLowerCase()}: <b style="color:var(--ink)">${pct(proj)}</b> (${state.scenario === "current" ? "current path" : "if decisions approved"})</p>` : ""}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap">
        <button class="btn btn-primary" data-action="goto" data-target="decisions"><i class="ph ph-check-square-offset" aria-hidden="true"></i>Review ${pending} decision${pending === 1 ? "" : "s"}</button>
        ${explainBtn("readiness", "How it's calculated")}
      </div>
      ${explainInline("readiness")}
    </article>`;
  }

  function trendCard() {
    return `
    <article class="card" data-ai="true" aria-labelledby="trend-title">
      <div class="card-header">
        <div>
          <h2 class="card-title" id="trend-title">Readiness forecast <span class="badge badge-ai"><i class="ph ph-sparkle" aria-hidden="true"></i>AI forecast</span></h2>
          <p class="card-subtitle">Next 120 days, with and without the pending decisions</p>
        </div>
        <div class="card-actions">${explainBtn("trend")}</div>
      </div>
      ${explainInline("trend")}
      <div class="card-body">
        <div class="chart-wrap" id="trend-chart" style="height:240px"></div>
        <div class="chart-legend">
          <span><span class="legend-line" style="background:var(--series-1)"></span>If decisions approved</span>
          <span><span class="legend-line" style="background:var(--series-neutral)"></span>Current path</span>
          <span><span class="legend-line" style="background:var(--ink-2);height:1px"></span>Target</span>
        </div>
      </div>
    </article>`;
  }

  function tile(t) {
    return `
    <button class="tile" data-explain="${t.id}" aria-label="${t.label}: ${t.value}. ${t.statusLabel}. Open details">
      <span class="tile-label">${t.label}<i class="ph ${t.icon}" aria-hidden="true"></i></span>
      <span class="tile-value">${t.value}</span>
      <span class="tile-meta">${t.meta}</span>
      <span style="display:flex;justify-content:space-between;align-items:center;gap:8px">${status(t.status, t.statusLabel)}<span class="tile-meta">${t.note}</span></span>
    </button>`;
  }

  function decisionCard() {
    const pending = D.decisions.filter((d) => state.decisions[d.id] === "pending");
    const totalImpact = pending.reduce((s, d) => s + d.impact, 0);
    return `
    <article class="card" id="decisions" data-ai="true" aria-labelledby="dq-title">
      <div class="card-header" style="padding-bottom:14px">
        <div>
          <h2 class="card-title" id="dq-title">Needs your decision <span class="badge badge-brand">${pending.length} pending</span></h2>
          <p class="card-subtitle">${pending.length ? `Together worth <b style="color:var(--ink)">+${totalImpact.toFixed(1)} pts</b> by day 90. Ranked by readiness gained per dollar.` : "Nothing waiting on you."}</p>
        </div>
        <div class="card-actions">${explainBtn("decisions")}</div>
      </div>
      ${explainInline("decisions")}
      <div class="decision-list" role="list" style="margin-top:${state.explain ? 12 : 0}px">
        ${D.decisions.map(decisionRow).join("")}
      </div>
    </article>`;
  }

  function decisionRow(d) {
    const st = state.decisions[d.id];
    const driver = D.drivers.find((x) => x.id === d.driver);
    return `
    <div class="decision ${st}" role="listitem">
      <div>${status(d.priority)}</div>
      <div>
        <p class="decision-title">${d.title}</p>
        <p class="decision-meta">${d.scope} · Owner: ${d.owner}</p>
        <p class="decision-meta"><span class="badge" style="height:20px">Driver: ${driver.name}</span><span class="badge badge-ai" style="height:20px"><i class="ph ph-sparkle" aria-hidden="true"></i>AI-drafted · ${d.confidence} confidence</span></p>
      </div>
      <div>
        <div class="impact-big num">+${d.impact.toFixed(1)} pts <span class="impact-sub" style="font-weight:400">by day 90</span></div>
        <div class="impact-sub num">${fmt(d.members)} members · ${d.noShow}% forecast no-show</div>
      </div>
      <div>
        <div class="impact-big num">${d.cost}</div>
        <div class="impact-sub">Est. contract cost</div>
      </div>
      <div class="decision-actions">
        ${
          st === "pending"
            ? `<button class="btn btn-outline btn-sm" data-action="decide" data-id="${d.id}" data-value="dismissed">Dismiss</button>
               <button class="btn btn-primary btn-sm" data-action="decide" data-id="${d.id}" data-value="approved"><i class="ph ph-check" aria-hidden="true"></i>Approve</button>`
            : `<span class="status ${st === "approved" ? "status-good" : ""}">${st === "approved" ? '<i class="ph-fill ph-circle" aria-hidden="true"></i>Approved' : "Dismissed"}</span>
               <button class="btn btn-ghost btn-sm" data-action="decide" data-id="${d.id}" data-value="pending">Undo</button>`
        }
      </div>
    </div>`;
  }

  /* ---------------- Proof point 1: drivers (replaces the 9-slice pie) ---------------- */
  function driversCard() {
    const i = state.horizon;
    const nonReady = nonReadyAt(i);
    const rows = D.drivers
      .map((d) => ({ ...d, share: d.shares[i], change: d.shares[i] - d.shares[0] }))
      .sort((a, b) => b.share - a.share);
    const max = Math.max(...rows.map((r) => r.share));
    const scaleMax = Math.ceil(max / 5) * 5;
    const sel = rows.find((r) => r.id === state.driver) || rows[0];
    const lead = rows[0];
    const rising = rows.filter((r) => r.change > 0).map((r) => r.name.split(" (")[0]);

    const headline =
      i === 0
        ? `<b>${lead.name}</b> is the largest driver today at ${lead.share}% of non-readiness.`
        : `By ${hz().label.toLowerCase()}, <b>${lead.name}</b> leads at ${lead.share}%.${rising.length ? ` Rising: ${rising.slice(0, 3).join(", ")}.` : ""}`;

    const chart = `
      <div class="drivers-head" aria-hidden="true">
        <span>#</span><span>Data group</span><span>Share of non-readiness${i > 0 ? ' · <span style="display:inline-block;width:8px;border-right:2px solid var(--ink-3);height:10px;vertical-align:-1px"></span> today' : ""}</span><span>Share</span><span>${i > 0 ? "vs today" : "Members"}</span>
      </div>
      <div class="drivers" role="list" aria-label="Share of non-readiness by data group, ${hz().label}">
        ${rows
          .map(
            (r, k) => `
          <button class="driver ${k === 0 ? "lead" : ""}" role="listitem" aria-pressed="${r.id === sel.id}" data-action="driver" data-id="${r.id}"
            data-tip="${r.name}|${r.share}% of non-readiness|≈ ${fmt(Math.round((r.share / 100) * nonReady))} members${i > 0 ? `|Today: ${r.shares[0]}%` : ""}"
            aria-label="${r.name}: ${r.share}% of non-readiness, about ${fmt(Math.round((r.share / 100) * nonReady))} members${r.decision ? ". Has a pending decision" : ""}">
            <span class="driver-rank num">${k + 1}</span>
            <span class="driver-name"><span>${r.name}</span>${r.decision ? '<i class="ph-fill ph-lightning" style="color:var(--brand);font-size:12px" aria-hidden="true" title="Has a pending decision"></i>' : ""}</span>
            <span class="driver-track" aria-hidden="true">
              <span class="driver-bar" style="width:${(r.share / scaleMax) * 100}%"></span>
              ${i > 0 ? `<span class="driver-ghost" style="left:calc(${(r.shares[0] / scaleMax) * 100}% - 1px)"></span>` : ""}
            </span>
            <span class="driver-share num">${r.share}%</span>
            <span class="driver-delta num">${i > 0 ? delta(r.change, { goodWhenUp: false, unit: "", digits: 0 }) : `<span class="muted" style="font-size:12px">${fmt(Math.round((r.share / 100) * nonReady))}</span>`}</span>
          </button>`
          )
          .join("")}
      </div>
      <div class="drivers-total">
        <span>100% = <b class="num" style="color:var(--ink)">${fmt(nonReady)}</b> non-ready members ${i > 0 ? `projected at ${hz().label.toLowerCase()} (${state.scenario === "current" ? "current path" : "if decisions approved"})` : "today"}</span>
        <span><i class="ph-fill ph-lightning" style="color:var(--brand)" aria-hidden="true"></i> has a pending decision</span>
      </div>`;

    const table = `
      <table class="table">
        <caption class="sr-only">Share of non-readiness by data group</caption>
        <thead><tr><th>Data group</th>${D.horizons.map((h, k) => `<th class="right" ${k === i ? 'style="color:var(--ink)"' : ""}>${h.label}</th>`).join("")}<th class="right">Members (${hz().short})</th></tr></thead>
        <tbody>
          ${rows
            .map(
              (r) => `<tr><td>${r.name}</td>${r.shares.map((s, k) => `<td class="right num" ${k === i ? 'style="font-weight:600"' : ""}>${s}%</td>`).join("")}<td class="right num">${fmt(Math.round((r.share / 100) * nonReady))}</td></tr>`
            )
            .join("")}
        </tbody>
      </table>`;

    return `
    <article class="card" data-ai="true" aria-labelledby="drivers-title">
      <div class="card-header">
        <div>
          <h2 class="card-title" id="drivers-title">What's driving non-readiness</h2>
          <p class="card-subtitle">${headline}</p>
        </div>
        <div class="card-actions">
          <div class="segmented" role="group" aria-label="Display as">
            <button aria-pressed="${state.driverView === "chart"}" data-action="driver-view" data-value="chart"><i class="ph ph-chart-bar-horizontal" aria-hidden="true"></i><span class="sr-only">Chart</span></button>
            <button aria-pressed="${state.driverView === "table"}" data-action="driver-view" data-value="table"><i class="ph ph-table" aria-hidden="true"></i><span class="sr-only">Table</span></button>
          </div>
          ${explainBtn("drivers")}
        </div>
      </div>
      ${explainInline("drivers")}
      <div class="card-body" style="display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:24px" id="drivers-body">
        <div>${state.driverView === "chart" ? chart : table}</div>
        ${driverDetail(sel, nonReady)}
      </div>
    </article>`;
  }

  function driverDetail(d, nonReady) {
    const i = state.horizon;
    const members = Math.round((d.share / 100) * nonReady);
    const dec = d.decision && D.decisions.find((x) => x.id === d.decision);
    const decState = dec && state.decisions[dec.id];
    return `
    <aside class="driver-detail" aria-live="polite" aria-label="${d.name} details">
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start">
        <div><p class="eyebrow" style="margin:0 0 2px">Selected data group</p><h4>${d.name}</h4></div>
      </div>
      <div class="detail-stats">
        <div><b class="num">${d.share}%</b><span>of non-readiness</span></div>
        <div><b class="num">≈ ${fmt(members)}</b><span>members</span></div>
        ${i > 0 ? `<div><b>${delta(d.change, { goodWhenUp: false, unit: " pts", digits: 0 })}</b><span>vs today</span></div>` : ""}
      </div>
      <p>${d.why}</p>
      <div>
        <p class="eyebrow" style="margin-bottom:8px">Where it concentrates</p>
        <div class="region-bars">
          ${d.regions
            .map(
              ([name, v], k) => `<div class="region-row"><span>${name}</span><span class="region-track" aria-hidden="true"><span class="region-fill" style="width:${(v / d.regions[0][1]) * 100}%;${k ? "background:var(--series-1-mid)" : ""}"></span></span><span class="num" style="text-align:right">${v}%</span></div>`
            )
            .join("")}
        </div>
      </div>
      ${
        dec
          ? `<div style="border-top:1px solid var(--border);padding-top:12px;display:grid;gap:8px">
              <p class="eyebrow" style="margin:0">Recommended action</p>
              <p style="color:var(--ink);font-weight:500">${dec.title} <span class="muted" style="font-weight:400">· +${dec.impact.toFixed(1)} pts</span></p>
              ${
                decState === "pending"
                  ? `<button class="btn btn-outline btn-sm" style="justify-self:start" data-action="goto" data-target="decisions"><i class="ph ph-arrow-up" aria-hidden="true"></i>Review in decision queue</button>`
                  : `<span class="status ${decState === "approved" ? "status-good" : ""}">${decState === "approved" ? '<i class="ph-fill ph-circle" aria-hidden="true"></i>Approved' : "Dismissed"}</span>`
              }
            </div>`
          : `<div style="border-top:1px solid var(--border);padding-top:12px">
              <p class="eyebrow" style="margin:0 0 4px">Recommended action</p>
              <p>No pending decision. Program managers can bundle this into a service request.</p>
            </div>`
      }
    </aside>`;
  }

  /* ---------------- Unit commander (placeholder for build-out) ---------------- */
  function unitView() {
    return `
    <div class="page">
      <div class="page-head"><div><h1>1-901st Infantry Battalion</h1><p>Army National Guard · Texas · 508 service members · Data as of ${D.asOf}</p></div></div>
      <div class="card stub"><i class="ph ph-hammer" aria-hidden="true"></i><h2>Unit commander view</h2><p>Next in the build: hero, unit forecast, decisions for this battalion and the roster table, using the same components as the Agency leader view.</p></div>
    </div>`;
  }

  function stubView(label) {
    return `
    <div class="page">
      <div class="card stub"><i class="ph ph-stack" aria-hidden="true"></i><h2>${label}</h2><p>The component level is outside this prototype. It uses the same layout as the enterprise view, scoped to one component.</p>
      <button class="btn btn-outline" data-action="crumb" data-index="0" style="margin-top:12px"><i class="ph ph-arrow-left" aria-hidden="true"></i>Back to enterprise</button></div>
    </div>`;
  }

  /* ---------------- explain sheet ---------------- */
  function sheet() {
    const e = state.sheet && D.explain[state.sheet];
    return `
    <div class="scrim ${e ? "open" : ""}" data-action="close-sheet"></div>
    <aside class="sheet ${e ? "open" : ""}" role="dialog" aria-modal="true" aria-labelledby="sheet-title" ${e ? "" : "aria-hidden='true' inert"}>
      ${
        e
          ? `<div class="sheet-header">
              <div><span class="badge badge-ai"><i class="ph ph-function" aria-hidden="true"></i>How it's calculated</span><h2 id="sheet-title">${e.title}</h2></div>
              <button class="btn btn-ghost btn-icon" data-action="close-sheet" aria-label="Close"><i class="ph ph-x" aria-hidden="true"></i></button>
            </div>
            <div class="sheet-body">
              <div class="sheet-section"><p style="color:var(--ink);font-size:14px">${e.summary}</p></div>
              <div class="sheet-section"><h3><i class="ph ph-function" aria-hidden="true"></i>Formula</h3><div class="formula">${e.formula}</div></div>
              <div class="sheet-section"><h3><i class="ph ph-sparkle" aria-hidden="true"></i>AI and technology</h3><p>${e.ai}</p><span class="badge ${e.aiTag === "Measured value" ? "" : "badge-ai"}">${e.aiTag}</span></div>
              <div class="sheet-section"><h3><i class="ph ph-database" aria-hidden="true"></i>Data sources</h3><ul class="source-list">${e.sources.map(([n, f]) => `<li><span>${n}</span><span>${f}</span></li>`).join("")}</ul></div>
            </div>`
          : ""
      }
    </aside>`;
  }

  /* ---------------- trend chart (SVG) ---------------- */
  function drawTrend() {
    const host = $("#trend-chart");
    if (!host) return;
    const W = host.clientWidth, H = host.clientHeight;
    const m = { t: 12, r: 128, b: 26, l: 44 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    const yMin = 78, yMax = 98;
    const xs = D.horizons.map((h) => h.key);
    const x = (d) => m.l + (d / 120) * iw;
    const y = (v) => m.t + (1 - (v - yMin) / (yMax - yMin)) * ih;
    const cur = D.enterprise.readiness.current, dec = D.enterprise.readiness.decisions;
    const path = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(xs[i]).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const sel = state.horizon;
    const emph = state.scenario;
    const ticks = [80, 85, 90, 95];
    const target = D.enterprise.target;

    host.innerHTML = `
    <svg width="${W}" height="${H}" role="img" aria-label="Readiness forecast. Current path: ${cur.map((v, i) => `${D.horizons[i].label} ${v}%`).join(", ")}. If decisions approved: ${dec.map((v, i) => `${D.horizons[i].label} ${v}%`).join(", ")}. Target ${target}%.">
      ${ticks.map((t) => `<line x1="${m.l}" x2="${m.l + iw}" y1="${y(t)}" y2="${y(t)}" stroke="var(--grid)" stroke-width="1"/><text x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="var(--ink-3)" class="num">${t}%</text>`).join("")}
      ${xs.map((d, i) => `<text x="${x(d)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${i === sel ? "var(--ink)" : "var(--ink-3)"}" font-weight="${i === sel ? 600 : 400}">${D.horizons[i].label}</text>`).join("")}
      <rect x="${x(xs[sel]) - 14}" y="${m.t}" width="28" height="${ih}" fill="var(--surface-3)" rx="6"/>
      <line x1="${m.l}" x2="${m.l + iw}" y1="${y(target)}" y2="${y(target)}" stroke="var(--ink-2)" stroke-width="1"/>
      <text x="${m.l + iw + 8}" y="${y(target) + 4}" font-size="11" fill="var(--ink-2)">Target ${target}%</text>
      <path d="${path(cur)}" fill="none" stroke="var(--series-neutral)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" opacity="${emph === "current" ? 1 : 0.7}"/>
      <path d="${path(dec)}" fill="none" stroke="var(--series-1)" stroke-width="2" stroke-linejoin="round" stroke-linecap="round" opacity="${emph === "decisions" ? 1 : 0.85}"/>
      ${[[cur, "var(--series-neutral)"], [dec, "var(--series-1)"]].map(([arr, c]) => `<circle cx="${x(xs[sel])}" cy="${y(arr[sel])}" r="4.5" fill="${c}" stroke="var(--surface)" stroke-width="2"/>`).join("")}
      <text x="${x(120) + 10}" y="${y(dec[4]) + 4}" font-size="11" fill="var(--ink)" font-weight="600">${dec[4]}%<tspan fill="var(--ink-3)" font-weight="400" dx="5">with decisions</tspan></text>
      <text x="${x(120) + 10}" y="${y(cur[4]) + 4}" font-size="11" fill="var(--ink)" font-weight="600">${cur[4]}%<tspan fill="var(--ink-3)" font-weight="400" dx="5">current path</tspan></text>
      <line id="trend-cross" x1="0" x2="0" y1="${m.t}" y2="${m.t + ih}" stroke="var(--ink-3)" stroke-width="1" opacity="0"/>
      <rect id="trend-hit" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="transparent" style="cursor:crosshair"/>
    </svg>`;

    const hit = $("#trend-hit", host), cross = $("#trend-cross", host);
    hit.addEventListener("mousemove", (ev) => {
      const r = hit.getBoundingClientRect();
      const d = ((ev.clientX - r.left) / r.width) * 120;
      const i = Math.max(0, Math.min(4, Math.round(d / 30)));
      cross.setAttribute("x1", x(xs[i])); cross.setAttribute("x2", x(xs[i])); cross.setAttribute("opacity", 1);
      showTip(ev, `<b>${D.horizons[i].label}</b>
        <div class="tt-row"><span class="tt-key" style="background:var(--series-1-mid)"></span>If decisions approved: <b>${dec[i]}%</b></div>
        <div class="tt-row"><span class="tt-key" style="background:var(--series-neutral)"></span>Current path: <b>${cur[i]}%</b></div>`);
    });
    hit.addEventListener("mouseleave", () => { cross.setAttribute("opacity", 0); hideTip(); });
    hit.addEventListener("click", (ev) => {
      const r = hit.getBoundingClientRect();
      state.horizon = Math.max(0, Math.min(4, Math.round((((ev.clientX - r.left) / r.width) * 120) / 30)));
      render();
    });
  }

  /* ---------------- tooltip ---------------- */
  const tip = document.createElement("div");
  tip.className = "tooltip";
  tip.setAttribute("role", "tooltip");
  document.body.appendChild(tip);
  function showTip(ev, html) {
    tip.innerHTML = html;
    tip.classList.add("show");
    const pad = 14, w = tip.offsetWidth, h = tip.offsetHeight;
    let left = ev.clientX + pad, top = ev.clientY - h - pad;
    if (left + w > window.innerWidth - 8) left = ev.clientX - w - pad;
    if (top < 8) top = ev.clientY + pad;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  function hideTip() { tip.classList.remove("show"); }

  /* ---------------- render ---------------- */
  const root = document.getElementById("app");
  function render() {
    let body;
    if (state.page === "stub") body = stubView(D.scopeNodes[state.scope[state.scope.length - 1]]?.label || "Component view");
    else body = state.persona === "unit" ? unitView() : agencyView();
    root.className = state.explain ? "explain-on" : "";
    root.innerHTML = header() + contextBar() + `<main>${body}</main>` + sheet() +
      `<button class="btn btn-brand ask-ai"><i class="ph ph-chat-circle-text" aria-hidden="true"></i>Ask AI</button>`;
    drawTrend();
    if (state.sheet) $(".sheet .btn-icon")?.focus();
  }

  root.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-action], [data-explain]");
    if (!el) { if (state.menu) { state.menu = null; render(); } return; }
    if (el.dataset.explain && !el.dataset.action) { state.sheet = el.dataset.explain; state.menu = null; render(); return; }
    const a = el.dataset.action;
    switch (a) {
      case "toggle-explain": state.explain = !state.explain; break;
      case "menu": state.menu = state.menu === el.dataset.menu ? null : el.dataset.menu; render(); return;
      case "persona": {
        const p = D.personas.find((x) => x.id === el.dataset.persona);
        state.persona = p.id; state.scope = [...p.scope]; state.page = "dashboard"; state.menu = null; break;
      }
      case "horizon": state.horizon = +el.dataset.index; break;
      case "scenario": state.scenario = el.dataset.value; break;
      case "driver": state.driver = el.dataset.id; break;
      case "driver-view": state.driverView = el.dataset.value; break;
      case "decide": state.decisions[el.dataset.id] = el.dataset.value; break;
      case "close-sheet": state.sheet = null; break;
      case "home": ev.preventDefault(); state.page = "dashboard"; break;
      case "goto": { const t = document.getElementById(el.dataset.target); t && t.scrollIntoView({ behavior: "smooth", block: "start" }); return; }
      case "crumb": {
        const i = +el.dataset.index;
        if (i === state.scope.length - 1 && state.page !== "stub") return;
        state.scope = state.scope.slice(0, i + 1);
        state.page = "dashboard";
        state.persona = state.scope.length === 1 ? "agency" : state.persona;
        if (state.scope.length > 1 && state.scope.length < 4) state.page = "stub";
        break;
      }
      case "drill": {
        const c = D.components.find((x) => x.id === el.dataset.id);
        D.scopeNodes[c.id] = D.scopeNodes[c.id] || { label: c.label, level: "Component" };
        state.scope = ["enterprise", c.id]; state.page = "stub"; state.menu = null; break;
      }
    }
    render();
  });

  root.addEventListener("mouseover", (ev) => {
    const el = ev.target.closest("[data-tip]");
    if (!el) return;
    const [t, ...rest] = el.dataset.tip.split("|");
    el.onmousemove = (e) => showTip(e, `<b>${t}</b>${rest.map((r) => `<div>${r}</div>`).join("")}`);
    el.onmouseleave = hideTip;
  });

  document.addEventListener("keydown", (ev) => {
    if (ev.key === "Escape" && (state.sheet || state.menu)) { state.sheet = null; state.menu = null; render(); }
  });
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(drawTrend, 120); });

  render();
})();
