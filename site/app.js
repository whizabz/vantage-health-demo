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
    decisions: { d1: "pending", d2: "pending", d3: "pending", u1: "pending", u2: "pending" },
    bundling: "balanced",
    guided: false, // Unit commander: AI-guided action on the member list
    memberSearch: "",
    memberColor: "all", // "all" | "critical" | "warning" | "good"
    menu: null, // "avatar" | "drill" | "horizon" | "bundle"
    sheet: null, // explain key
    modal: false, // expanded view of the selected data group
    openDecision: null, // expanded checklist step: an id, null for the top pending one, "none" for all closed
    focus: null, // explain key of the lifted card
    page: "dashboard", // "dashboard" | "rationale" | "stub"
    scope: ["enterprise"],
  };

  /* ---------------- helpers ---------------- */
  const fmt = (n) => n.toLocaleString("en-US");
  const pct = (n, d = 1) => `${n.toFixed(d)}%`;
  const persona = () => D.personas.find((p) => p.id === state.persona);
  const hz = () => D.horizons[state.horizon];
  const readinessAt = (i, scen = state.scenario) => series(scen)[i];
  const nonReadyAt = (i) => Math.round(D.enterprise.members * (1 - readinessAt(i) / 100));

  /* One status scale for the whole product: Critical, At risk, On track. The more sides the
     shape has, the more severe it is: triangle, square, pentagon. */
  const STATUS = {
    critical: { icon: "ph-pentagon", cls: "status-critical", label: "Critical" },
    warning: { icon: "ph-square", cls: "status-warning", label: "At risk" },
    good: { icon: "ph-triangle", cls: "status-good", label: "On track" },
  };
  const status = (kind, label) =>
    `<span class="status ${STATUS[kind].cls}"><i class="ph-fill ${STATUS[kind].icon}" aria-hidden="true"></i>${label || STATUS[kind].label}</span>`;

  /* Readiness: on track at or above target, critical under 85%, at risk in between. */
  const CRITICAL_BELOW = 85;
  const level = (readiness) =>
    readiness >= D.enterprise.target ? "good" : readiness < CRITICAL_BELOW ? "critical" : "warning";

  const delta = (v, { goodWhenUp = true, unit = " pts", digits = 1 } = {}) => {
    if (Math.abs(v) < 0.05) return `<span class="delta delta-flat">no change</span>`;
    const up = v > 0;
    const good = up === goodWhenUp;
    return `<span class="delta ${good ? "delta-good" : "delta-bad"}"><i class="ph-bold ${up ? "ph-arrow-up" : "ph-arrow-down"}" aria-hidden="true"></i>${Math.abs(v).toFixed(digits)}${unit}<span class="sr-only">${up ? " increase" : " decrease"}</span></span>`;
  };

  /* Top-right button on every card: focuses that card and opens its explanation. */
  const explainBtn = (key) =>
    `<button class="btn btn-ghost explain-btn" data-action="focus" data-key="${key}" aria-expanded="${state.focus === key}" aria-label="How ${D.explain[key].title} is calculated" title="How it's calculated"><i class="ph ph-function" aria-hidden="true"></i></button>`;

  /* Every card gets the same panel, sliding out from behind its bottom edge: all at once in
     Explain mode, or one at a time from the card's button. Panels are neutral; the sparkle
     icon and the words "AI-assisted" mark the AI-derived numbers. */
  const explainable = (key, card) => {
    const e = D.explain[key];
    const ai = e.aiTag !== "Measured value";
    return `
    <div class="explainable ${state.focus === key ? "is-focused" : ""}" data-card="${key}">
      ${card}
      <div class="explain-tab">
        <div class="explain-clip">
          <div class="explain-panel">
            <i class="ph ${ai ? "ph-sparkle" : "ph-function"}" aria-hidden="true"></i>
            <div>
              <p><b>${ai ? "AI-assisted" : "Measured"} · How it's calculated:</b> ${e.summary}</p>
              <button class="explain-more" data-explain="${key}" aria-label="Formula and data sources for ${e.title}">Formula and data sources<i class="ph ph-arrow-right" aria-hidden="true"></i></button>
            </div>
          </div>
        </div>
      </div>
    </div>`;
  };

  /* ---------------- decisions + projection ---------------- */
  const perMillion = (d) => d.impact / d.costM;
  const rankedDecisions = () => [...D.decisions].sort((a, b) => perMillion(b) - perMillion(a));
  /* The queue for whoever is signed in. The battalion's arrives most urgent first. */
  const queueList = () => (state.persona === "unit" ? D.unit.decisions : rankedDecisions());

  /* Battalion day-90 readiness with the given decisions approved: each adds its expected gain,
     never passing the fully approved forecast. */
  const unitAt90 = (counts) => {
    const { none, approved } = D.unit.day90;
    const gain = D.unit.decisions.filter((d) => counts(state.decisions[d.id])).reduce((s, d) => s + d.expected, 0);
    return Math.min(approved, Math.round((none + gain) * 10) / 10);
  };
  const unitExtraMembers = (v) => Math.round(((v - D.unit.day90.none) / 100) * D.unit.members);

  /* The "decisions" path counts every decision that hasn't been dismissed.
     The model's lift at each horizon is split in proportion to each decision's impact. */
  const totalImpact = (list) => list.reduce((s, d) => s + d.impact, 0);
  const series = (scen) => {
    const { current, decisions } = D.enterprise.readiness;
    if (scen === "current") return current;
    const kept = D.decisions.filter((d) => state.decisions[d.id] !== "dismissed");
    const share = totalImpact(kept) / totalImpact(D.decisions);
    return current.map((v, i) => Math.round((v + (decisions[i] - v) * share) * 10) / 10);
  };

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
        <div style="position:relative">
          <button class="avatar-btn" data-action="menu" data-menu="avatar" aria-haspopup="menu" aria-expanded="${state.menu === "avatar"}" aria-label="Account menu: ${p.person}, ${p.name}">
            <span class="avatar" aria-hidden="true">${p.initials}</span>
            <i class="ph ph-caret-down" aria-hidden="true" style="color:var(--ink-3)"></i>
          </button>
          ${state.menu === "avatar" ? avatarMenu() : ""}
        </div>
      </div>
    </header>`;
  }

  function avatarMenu() {
    return `
    <div class="menu" role="menu" aria-label="View as persona (demo)" style="right:0; top:42px">
      ${D.personas
        .map(
          (p) => `<button class="menu-item" role="menuitemradio" aria-checked="${p.id === state.persona}" data-action="persona" data-persona="${p.id}" ${p.built ? "" : "disabled"}>
            <span class="avatar" style="width:28px;height:28px;font-size:10px;${p.built ? "" : "background:var(--ink-4)"}" aria-hidden="true">${p.initials}</span>
            <span>${p.person}<small>${p.name}</small></span>
            ${p.id === state.persona ? '<i class="ph-bold ph-check check" aria-hidden="true"></i>' : ""}
            ${p.built ? "" : '<span class="menu-note">Not built</span>'}
          </button>`
        )
        .join("")}
      <div class="menu-footer">For demo purposes only</div>
    </div>`;
  }

  /* A view option in the context bar: checkbox on the left, label on the right. */
  const checkOption = (action, checked, label, title) =>
    `<button class="check" role="checkbox" aria-checked="${checked}" data-action="${action}" title="${title}"><span class="check-box" aria-hidden="true"><i class="ph-bold ph-check"></i></span>${label}</button>`;

  /* Order: what you're looking at (Projections), then help (Explain mode, Ask AI), separated
     by space alone. Horizon sits by the page title. Ask AI will open a chat panel on
     the right that pushes the page left; the panel isn't built yet. */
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
    // Placeholder pages have nothing for these controls to change. The battalion screen has
    // figures for today and day 90 only, so it gets no Projections.
    const placeholder = state.page === "stub";
    const projections = state.persona === "agency";
    return `
    <div class="context-bar">
      <nav class="breadcrumb" aria-label="Scope">
        ${crumbs}
        ${
          canDrill
            ? `<i class="ph ph-caret-right sep" aria-hidden="true"></i>
              <span style="position:relative">
                <button data-action="menu" data-menu="drill" aria-haspopup="menu" aria-expanded="${state.menu === "drill"}">
                  Drill into component<i class="ph ph-caret-down" aria-hidden="true"></i>
                </button>
                ${state.menu === "drill" ? drillMenu() : ""}
              </span>`
            : ""
        }
      </nav>
      <div class="context-end">
      ${!placeholder && projections ? checkOption("scenario", state.scenario === "decisions", "Projections", "Add the forecast with the decisions you haven't dismissed") : ""}
      ${placeholder ? "" : checkOption("toggle-explain", state.explain, "Explain mode", "Show how every number is calculated")}
        <button class="btn btn-ghost btn-icon ask-ai" aria-label="Ask AI" title="Ask AI"><i class="ph ph-sparkle" aria-hidden="true"></i></button>
      </div>
    </div>`;
  }

  /* A component's value with its shape, then the status word and the gap that explains it. */
  function componentFigure(readiness) {
    const kind = level(readiness);
    const gap = readiness - D.enterprise.target;
    return `<span class="menu-figure">
      ${status(kind, `<span class="num">${pct(readiness)}</span>`)}
      <small>${STATUS[kind].label} · ${Math.abs(gap).toFixed(1)} pts ${gap < 0 ? "below" : "above"}<span class="sr-only"> target</span></small>
    </span>`;
  }

  function drillMenu() {
    return `
    <div class="menu" role="menu" aria-describedby="drill-rule" style="left:0; top:34px">
      <div class="menu-label">Components (lowest readiness first)</div>
      ${[...D.components]
        .sort((a, b) => a.readiness - b.readiness)
        .map(
          (c) => `<button class="menu-item" role="menuitem" data-action="drill" data-id="${c.id}">
            <span><strong>${c.label}</strong><small>${fmt(c.members)} members</small></span>
            ${componentFigure(c.readiness)}
          </button>`
        )
        .join("")}
      <div class="menu-footer" id="drill-rule">Target ${D.enterprise.target}% · Critical under ${CRITICAL_BELOW}%</div>
    </div>`;
  }

  /* ---------------- Agency leader ---------------- */
  /* Wide screens put the action (decisions) in its own column beside the information. */
  const wide = window.matchMedia("(min-width: 1024px)");

  /* Sits on the title row, ending where the forecast card ends. */
  function horizonSelect() {
    return `
    <div class="horizon">
      <span class="control-label">Horizon</span>
      <div style="position:relative">
        <button class="btn btn-outline select-trigger" data-action="menu" data-menu="horizon" aria-haspopup="menu" aria-expanded="${state.menu === "horizon"}" aria-label="Horizon: ${hz().label}">
          ${hz().label}<i class="ph ph-caret-down" aria-hidden="true"></i>
        </button>
        ${state.menu === "horizon" ? horizonMenu() : ""}
      </div>
    </div>`;
  }

  function horizonMenu() {
    return `
    <div class="menu menu-select" role="menu" aria-label="Horizon" style="right:0; top:38px">
      ${D.horizons
        .map(
          (h, i) => `<button class="menu-item" role="menuitemradio" aria-checked="${i === state.horizon}" data-action="horizon" data-index="${i}">
            ${h.label}${i === state.horizon ? '<i class="ph-bold ph-check check" aria-hidden="true"></i>' : ""}
          </button>`
        )
        .join("")}
    </div>`;
  }

  function agencyView() {
    const rail = wide.matches;
    const queue = explainable("decisions", decisionCard());
    const signals = `
      <div class="grid-hero">
        ${explainable("readiness", heroCard())}
        ${explainable("trend", trendCard())}
      </div>

      <section aria-label="Other enterprise signals" class="tiles">
        ${D.tiles.map((t) => explainable(t.id, tile(t))).join("")}
      </section>`;
    return `
    <div class="page ${rail ? "has-rail" : ""}">
      <div class="page-head">
        <div>
          <h1>Force readiness</h1>
          <p>All components · ${fmt(D.enterprise.members)} service members · Data as of ${D.asOf}</p>
        </div>
        ${horizonSelect()}
      </div>
      ${
        rail
          ? `<div class="page-main">${signals}${explainable("drivers", driversCard())}</div>
             <div class="action-rail">${queue}</div>`
          : `${signals}${queue}${explainable("drivers", driversCard())}`
      }
    </div>`;
  }

  /* Names the decisions path by what's approved, pending or dismissed. */
  function decisionScenarioLabel() {
    const count = (s) => D.decisions.filter((d) => state.decisions[d.id] === s).length;
    const pending = count("pending"), approved = count("approved");
    const plural = (n) => (n > 1 ? "s" : "");
    if (!pending && !approved) return "All decisions dismissed";
    if (!pending) return `With ${approved} approved decision${plural(approved)}`;
    if (!approved) return `If you approve ${pending} decision${plural(pending)}`;
    return `${approved} approved + ${pending} pending`;
  }

  /* One column of the hero's outlook: day-90 value, then whether and when it meets target. */
  function outlookColumn(label, path) {
    const hit = path.findIndex((v) => v >= D.enterprise.target);
    // The shape follows the day-90 value; the words say whether the path reaches target.
    const verdict = status(level(path[3]), hit < 0 ? "Misses target" : `Meets target by ${D.horizons[hit].label.toLowerCase()}`);
    return `<div class="outlook-col"><dt>${label}</dt><dd class="outlook-value num">${pct(path[3])}</dd><dd>${verdict}</dd></div>`;
  }

  function heroCard() {
    const today = readinessAt(0);
    const i = state.horizon;
    const h = hz();
    const target = D.enterprise.target;
    const proj = readinessAt(i);
    const gap = (target - today).toFixed(1);
    const pending = D.decisions.filter((d) => state.decisions[d.id] === "pending").length;
    const lo = 70, hi = 100;
    const x = (v) => ((v - lo) / (hi - lo)) * 100;
    return `
    <article class="card hero" data-ai="true" aria-labelledby="hero-title">
      <div class="card-header">
        <div>
          <h2 class="card-title" id="hero-title">Joint force readiness</h2>
          <p class="card-subtitle">Members deployable today (MRC 1–2)</p>
        </div>
        <div class="card-actions">${explainBtn("readiness")}</div>
      </div>
      <div class="card-body hero-body">
        <div class="hero-primary">
          <span class="hero-value num">${pct(today)}</span>
          <div class="hero-context">
            ${status(level(today), `${gap} pts below target`)}
            <span>${delta(D.enterprise.lastMonthDelta)} <span class="muted">vs last month</span></span>
          </div>
        </div>
        <div>
          <div class="meter" role="img" aria-label="Today ${pct(today)}, ${h.label} projection ${pct(proj)}, target ${target}%">
            <div class="meter-fill" style="width:${x(today)}%"></div>
            ${i > 0 ? `<div class="meter-proj" style="left:${x(today)}%; width:${Math.max(0, x(proj) - x(today))}%"></div>` : ""}
            <div class="meter-target" style="left:${x(target)}%"></div>
          </div>
          <div class="meter-scale"><span>${lo}%</span><span class="meter-target-label" style="left:${x(target)}%">Target ${target}%</span><span>${hi}%</span></div>
          ${i > 0 ? `<p class="meter-note"><span class="meter-key" aria-hidden="true"></span>Projected ${h.label.toLowerCase()}: <b>${pct(proj)}</b> (${state.scenario === "current" ? "current path" : "if decisions approved"})</p>` : ""}
        </div>
        <section class="outlook" aria-labelledby="outlook-title">
          <h3 class="eyebrow" id="outlook-title">Outlook at day 90</h3>
          <dl class="outlook-grid">
            ${outlookColumn("Current path", series("current"))}
            ${outlookColumn(decisionScenarioLabel(), series("decisions"))}
          </dl>
        </section>
        <button class="btn btn-primary hero-cta" data-action="goto" data-target="decisions"><i class="ph ph-list-checks" aria-hidden="true"></i>${pending ? `Review ${pending} decision${pending === 1 ? "" : "s"}` : "View decisions"}</button>
      </div>
    </article>`;
  }

  function trendCard() {
    const shown = state.scenario === "decisions";
    const allDismissed = D.decisions.every((d) => state.decisions[d.id] === "dismissed");
    const subtitle = !shown
      ? "Next 120 days on the current path"
      : allDismissed
        ? "Next 120 days. Every decision is dismissed, so both paths match"
        : "Next 120 days: current path vs. approved and pending decisions";
    return `
    <article class="card" data-ai="true" aria-labelledby="trend-title">
      <div class="card-header">
        <div>
          <h2 class="card-title" id="trend-title">Readiness forecast <span class="badge badge-ai"><i class="ph ph-sparkle" aria-hidden="true"></i>AI forecast</span></h2>
          <p class="card-subtitle">${subtitle}</p>
        </div>
        <div class="card-actions">${explainBtn("trend")}</div>
      </div>
      <div class="card-body">
        <div class="chart-wrap" id="trend-chart"></div>
        <div class="chart-legend">
          ${shown ? '<span><span class="legend-line is-dotted" style="color:var(--series-1)"></span>If decisions approved</span>' : ""}
          <span><span class="legend-line" style="background:var(--series-neutral)"></span>Current path</span>
          <span><span class="legend-line" style="background:var(--ink-2);height:1px"></span>Target</span>
        </div>
      </div>
    </article>`;
  }

  function tile(t) {
    return `
    <article class="tile" aria-labelledby="tile-${t.id}">
      <div class="tile-head">
        <h2 class="tile-label" id="tile-${t.id}"><i class="ph ${t.icon}" aria-hidden="true"></i>${t.label}</h2>
        ${explainBtn(t.id)}
      </div>
      <span class="tile-value">${t.value}</span>
      <span class="tile-meta">${t.meta}</span>
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">${status(t.status, t.statusLabel)}<span class="tile-meta">${t.note}</span></div>
    </article>`;
  }

  /* A setting for how the queue is drafted, so it lives on the queue, not in the page controls. */
  function bundlingSetting() {
    const now = D.bundling.find((b) => b.id === state.bundling);
    return `
    <div class="queue-setting">
      <span class="control-label">Bundling aggressiveness</span>
      <div style="position:relative">
        <button class="btn btn-outline btn-sm select-trigger select-wide" data-action="menu" data-menu="bundle" aria-haspopup="menu" aria-expanded="${state.menu === "bundle"}" aria-label="Bundling aggressiveness: ${now.name}">
          ${now.name}<i class="ph ph-caret-down" aria-hidden="true"></i>
        </button>
        ${
          state.menu === "bundle"
            ? `<div class="menu menu-setting" role="menu" aria-label="Bundling aggressiveness" style="right:0; top:34px">
                ${D.bundling
                  .map(
                    (b) => `<button class="menu-item" role="menuitemradio" aria-checked="${b.id === now.id}" data-action="bundling" data-value="${b.id}">
                      <span>${b.name}<small>${b.note}</small></span>${b.id === now.id ? '<i class="ph-bold ph-check check" aria-hidden="true"></i>' : ""}
                    </button>`
                  )
                  .join("")}
              </div>`
            : ""
        }
      </div>
    </div>`;
  }

  /* The one place on the page that asks for action, laid out as a checklist. */
  function decisionCard() {
    const total = D.decisions.length;
    const pending = D.decisions.filter((d) => state.decisions[d.id] === "pending");
    const done = total - pending.length;
    const totalImpact = pending.reduce((s, d) => s + d.impact, 0);
    return `
    <article class="card queue" id="decisions" data-ai="true" aria-labelledby="dq-title">
      <div class="card-header">
        <div>
          <h2 class="card-title" id="dq-title">Decision queue <span class="badge badge-brand">${pending.length} pending</span></h2>
          <p class="card-subtitle">${pending.length ? `Together worth <b style="color:var(--ink)">+${totalImpact.toFixed(1)} pts</b> by day 90. Ranked by readiness gained per dollar.` : "Nothing waiting on you."}</p>
        </div>
        <div class="card-actions">${explainBtn("decisions")}</div>
      </div>
      ${bundlingSetting()}
      <div class="queue-progress">
        <span class="queue-track" aria-hidden="true"><span style="width:${(done / total) * 100}%"></span></span>
        <span class="num">${done} of ${total} decided</span>
      </div>
      <ol class="decision-list">
        ${rankedDecisions().map(decisionItem).join("")}
      </ol>
    </article>`;
  }

  /* The step being worked on: the one picked, otherwise the top-ranked one still pending.
     Closing the open step leaves every step closed. */
  function openDecisionId() {
    if (state.openDecision === "none") return;
    const pending = queueList().filter((d) => state.decisions[d.id] === "pending");
    return (pending.find((d) => d.id === state.openDecision) || pending[0])?.id;
  }

  /* What a step says about itself. Each persona's decisions carry different figures. */
  function decisionFigures(d) {
    if (state.persona === "unit") {
      return {
        worth: `<span class="num"><b>+${d.expected.toFixed(1)} pts</b> expected by day 90</span>`,
        stats: [["expected", `+${d.expected.toFixed(1)} pts`], ["ideal", `+${d.ideal.toFixed(1)} pts`], ["no-show", `${d.noShow}%`]],
        facts: [["Owner", d.owner], ["Members", `${d.red} with an overdue item today`], ["Forecast", "Included"]],
        drafted: "AI-drafted",
        result: `+${d.expected.toFixed(1)} pts expected${state.decisions[d.id] === "dismissed" ? " · not in forecast" : ""}`,
      };
    }
    const driver = D.drivers.find((x) => x.id === d.driver);
    return {
      worth: `<span class="num"><b>+${d.impact.toFixed(1)} pts</b> by day 90</span><span class="num"><b>$${d.costM.toFixed(1)}M</b> est. cost</span>`,
      stats: [["by day 90", `+${d.impact.toFixed(1)} pts`], ["est. cost", `$${d.costM.toFixed(1)}M`], ["pts per $1M", perMillion(d).toFixed(1)]],
      facts: [["Scope", d.scope], ["Owner", d.owner], ["Members", `${fmt(d.members)} · ${d.noShow}% forecast no-show`], ["Driver", driver.name]],
      drafted: `AI-drafted · ${d.confidence} confidence`,
      result: `+${d.impact.toFixed(1)} pts · $${d.costM.toFixed(1)}M`,
    };
  }

  /* Reading order: what it is and how urgent. A closed step adds one line on what it's worth.
     The open step lays out its numbers, then its facts, who drafted it, and the action. */
  function decisionItem(d, k) {
    const st = state.decisions[d.id];
    const open = d.id === openDecisionId();
    const figures = decisionFigures(d);
    const step =
      st === "pending" ? k + 1 : `<i class="ph-bold ${st === "approved" ? "ph-check" : "ph-minus"}"></i>`;
    const name = `<span id="decision-title-${d.id}">${d.title}</span>`;
    const title =
      st === "pending"
        ? `<button class="decision-toggle" data-action="open-decision" data-id="${d.id}" aria-expanded="${open}">${name}<i class="ph ${open ? "ph-caret-up" : "ph-caret-down"}" aria-hidden="true"></i></button>`
        : name;
    const pair = ([term, value]) => `<div><dt>${term}</dt><dd class="num">${value}</dd></div>`;
    const detail = `
      <dl class="decision-stats">
        ${figures.stats.map(pair).join("")}
      </dl>
      <dl class="decision-facts">
        ${figures.facts.map(pair).join("")}
      </dl>
      <p class="decision-meta"><span class="badge badge-ai"><i class="ph ph-sparkle" aria-hidden="true"></i>${figures.drafted}</span></p>
      <div class="decision-actions">
        <button class="btn btn-outline" data-action="decide" data-id="${d.id}" data-value="dismissed"><i class="ph ph-x" aria-hidden="true"></i>Dismiss</button>
        <button class="btn btn-primary" data-action="decide" data-id="${d.id}" data-value="approved"><i class="ph ph-check" aria-hidden="true"></i>Approve</button>
      </div>`;
    const body =
      st === "pending"
        ? `<p class="decision-summary">${status(d.priority)}${open ? "" : figures.worth}</p>${open ? detail : ""}`
        : `<div class="decision-result">
             <span class="status ${st === "approved" ? "status-good" : ""}">${st === "approved" ? '<i class="ph-bold ph-check" aria-hidden="true"></i>Approved' : "Dismissed"}</span>
             <span class="decision-meta num">${figures.result}</span>
             <button class="btn btn-ghost btn-sm" data-action="decide" data-id="${d.id}" data-value="pending">Undo</button>
           </div>`;
    return `
    <li class="decision ${st} ${open ? "is-open" : ""}" id="decision-${d.id}" tabindex="-1" aria-labelledby="decision-title-${d.id}">
      <span class="decision-step num" aria-hidden="true">${step}</span>
      <div class="decision-body">
        <h3 class="decision-title">${title}</h3>
        ${body}
      </div>
    </li>`;
  }

  /* Brings a decision (or the first one still open) into view and moves focus to it. */
  function showDecision(id) {
    if (id && state.decisions[id] === "pending") { state.openDecision = id; render(); }
    else if (state.openDecision === "none") { state.openDecision = null; render(); } // asked to review, so open the top one
    const card = $("#decisions", root);
    if (!card) return;
    const item = (id && $(`#decision-${id}`, card)) || $(".decision.pending", card) || $(".decision", card);
    if (wide.matches && !$(".action-rail.is-flowing", root)) {
      // The panel stays put; only nudge the page if it hasn't reached its resting spot yet.
      const rail = $(".action-rail", root);
      const offset = rail.getBoundingClientRect().top - parseFloat(getComputedStyle(rail).top);
      if (offset > 1) window.scrollBy({ top: offset, behavior: "smooth" });
      const list = $(".decision-list", card);
      list.scrollTo({ top: item.offsetTop, behavior: "smooth" });
    } else {
      item.scrollIntoView({ behavior: "smooth", block: "center" });
    }
    item.focus({ preventScroll: true });
    item.classList.add("is-flagged");
    setTimeout(() => item.classList.remove("is-flagged"), 3200);
  }

  /* ---------------- Proof point 1: drivers (replaces the 9-slice pie) ---------------- */
  /* The selected view's icon is filled, so the choice shows by shape and not only by its edge. */
  const viewButton = (view, icon, label) => {
    const on = state.driverView === view;
    return `<button aria-pressed="${on}" data-action="driver-view" data-value="${view}"><i class="${on ? "ph-fill" : "ph"} ${icon}" aria-hidden="true"></i><span class="sr-only">${label}</span></button>`;
  };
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
            <span class="driver-name"><span>${r.name}</span>${r.decision ? '<i class="ph-fill ph-lightning" style="color:var(--brand-strong);font-size:12px" aria-hidden="true" title="Has a pending decision"></i>' : ""}</span>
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
        <span><i class="ph-fill ph-lightning" style="color:var(--brand-strong)" aria-hidden="true"></i> has a pending decision</span>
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
          <div class="segmented segmented-neutral" role="group" aria-label="Display as">
            ${viewButton("chart", "ph-chart-bar-horizontal", "Chart")}
            ${viewButton("table", "ph-table", "Table")}
          </div>
          ${explainBtn("drivers")}
        </div>
      </div>
      <div class="card-body drivers-body" id="drivers-body">
        <div>${state.driverView === "chart" ? chart : table}</div>
        ${driverDetail(sel, nonReady)}
      </div>
    </article>`;
  }

  /* The selected data group, shared by the side panel and its expanded dialog. */
  function driverParts(d, nonReady) {
    const i = state.horizon;
    const members = Math.round((d.share / 100) * nonReady);
    const dec = d.decision && D.decisions.find((x) => x.id === d.decision);
    const decState = dec && state.decisions[dec.id];
    const stats = `
      <div class="detail-stats">
        <div><b class="num">${d.share}%</b><span>of non-readiness</span></div>
        <div><b class="num">≈ ${fmt(members)}</b><span>members</span></div>
        ${i > 0 ? `<div><b>${delta(d.change, { goodWhenUp: false, unit: " pts", digits: 0 })}</b><span>vs today</span></div>` : ""}
      </div>`;
    const regions = `
      <div>
        <p class="eyebrow" style="margin-bottom:8px">Where it concentrates</p>
        <div class="region-bars">
          ${d.regions
            .map(
              ([name, v], k) => `<div class="region-row"><span>${name}</span><span class="region-track" aria-hidden="true"><span class="region-fill" style="width:${(v / d.regions[0][1]) * 100}%;${k ? "background:var(--series-1-mid)" : ""}"></span></span><span class="num" style="text-align:right">${v}%</span></div>`
            )
            .join("")}
        </div>
      </div>`;
    // The side panel stacks the action; the dialog puts the text on the left and the control on the right.
    const control = (btnClass) =>
      decState === "pending"
        ? `<button class="btn ${btnClass}" data-action="goto" data-target="decisions" data-id="${dec.id}"><i class="ph ph-list-checks" aria-hidden="true"></i>Review in decision queue</button>`
        : `<span class="status ${decState === "approved" ? "status-good" : ""}">${decState === "approved" ? '<i class="ph-bold ph-check" aria-hidden="true"></i>Approved' : "Dismissed"}</span>`;
    const noAction = `<p class="eyebrow">Recommended action</p>
      <p>No pending decision. Program managers can bundle this into a service request.</p>`;
    const action = dec
      ? `<p class="eyebrow">Recommended action</p>
         <p class="detail-action">${dec.title} <span class="muted" style="font-weight:400">· +${dec.impact.toFixed(1)} pts</span></p>
         ${control("btn-outline btn-sm")}`
      : noAction;
    const callout = dec
      ? `<div class="action-callout">
           <div>
             <p class="eyebrow">Recommended action</p>
             <p class="detail-action">${dec.title}</p>
             <p class="num">+${dec.impact.toFixed(1)} pts by day 90 · $${dec.costM.toFixed(1)}M est. cost</p>
           </div>
           ${control("btn-primary")}
         </div>`
      : `<div class="action-callout"><div>${noAction}</div></div>`;
    return { stats, why: `<p>${d.why}</p>`, regions, action, callout };
  }

  /* Side panel: matches the height of the chart or table beside it and scrolls inside. */
  function driverDetail(d, nonReady) {
    const part = driverParts(d, nonReady);
    return `
    <aside class="driver-detail" aria-live="polite" aria-label="${d.name} details">
      <div class="detail-box detail-content">
        <div class="detail-head">
          <div><p class="eyebrow">Selected data group</p><h4>${d.name}</h4></div>
          <button class="btn btn-ghost btn-icon" data-action="expand-detail" aria-haspopup="dialog" aria-label="Expand details for ${d.name}" title="Expand"><i class="ph ph-arrows-out-simple" aria-hidden="true"></i></button>
        </div>
        <div class="detail-scroll" tabindex="0" role="region" aria-label="Why and where: ${d.name}">${part.stats}${part.why}${part.regions}</div>
        <div class="detail-foot">${part.action}</div>
      </div>
    </aside>`;
  }

  /* Expanded dialog: the same content with room for the 120-day run of the same numbers. */
  function driverModal() {
    if (!state.modal) return "";
    const i = state.horizon;
    const base = D.drivers.find((x) => x.id === state.driver);
    const d = { ...base, share: base.shares[i], change: base.shares[i] - base.shares[0] };
    const part = driverParts(d, nonReadyAt(i));
    return `
    <div class="scrim modal-scrim open" data-action="close-modal"></div>
    <div class="modal detail-content" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <div class="sheet-header">
        <h2 id="modal-title">${d.name}</h2>
        <button class="btn btn-ghost btn-icon" data-action="close-modal" aria-label="Close"><i class="ph ph-x" aria-hidden="true"></i></button>
      </div>
      <div class="modal-body">
        ${part.stats}
        ${part.why}
        <div>
          <p class="eyebrow" style="margin-bottom:8px">Share of non-readiness over 120 days</p>
          <dl class="horizon-strip">
            ${D.horizons
              .map(
                (h, k) => `<div ${k === i ? 'class="is-selected"' : ""}><dt>${h.label}${k === i ? '<span class="sr-only"> (selected)</span>' : ""}</dt><dd class="num"><b>${d.shares[k]}%</b><span>≈ ${fmt(Math.round((d.shares[k] / 100) * nonReadyAt(k)))}</span></dd></div>`
              )
              .join("")}
          </dl>
        </div>
        ${part.regions}
        ${part.callout}
      </div>
    </div>`;
  }

  /* ---------------- Unit commander ---------------- */
  /* The card heading shared by the battalion's cards. */
  const cardHead = (key, id, title, subtitle, badge = "", tools = "") => `
    <div class="card-header">
      <div>
        <h2 class="card-title" id="${id}">${title}${badge}</h2>
        <p class="card-subtitle">${subtitle}</p>
      </div>
      ${tools}
      <div class="card-actions">${explainBtn(key)}</div>
    </div>`;
  const aiBadge = (label) => ` <span class="badge badge-ai"><i class="ph ph-sparkle" aria-hidden="true"></i>${label}</span>`;

  /* First look: ready today, and what happens by day 90 if nothing is approved. */
  function unitHeroCard() {
    const u = D.unit;
    const target = D.enterprise.target;
    const gap = u.readyToday - target;
    const pending = u.decisions.filter((d) => state.decisions[d.id] === "pending").length;
    const lo = 70, hi = 100;
    const x = (v) => ((v - lo) / (hi - lo)) * 100;
    return `
    <article class="card hero" aria-labelledby="unit-hero-title">
      ${cardHead("unitReadiness", "unit-hero-title", "Unit readiness", "Medically ready today (MRC 1–2)")}
      <div class="card-body hero-body">
        <div class="hero-primary">
          <span class="hero-value num">${pct(u.readyToday)}</span>
          <div class="hero-context">
            ${status(level(u.readyToday), `${Math.abs(gap).toFixed(1)} pts ${gap < 0 ? "below" : "above"} target`)}
            <span class="muted">${u.sample}-member sample of ${u.members}</span>
          </div>
        </div>
        <div>
          <div class="meter" role="img" aria-label="Today ${pct(u.readyToday)}, target ${target}%">
            <div class="meter-fill is-${level(u.readyToday)}" style="width:${x(u.readyToday)}%"></div>
            <div class="meter-target" style="left:${x(target)}%"></div>
          </div>
          <div class="meter-scale"><span>${lo}%</span><span class="meter-target-label" style="left:${x(target)}%">Target ${target}%</span><span>${hi}%</span></div>
        </div>
        <section class="outlook" aria-labelledby="unit-outlook-title">
          <h3 class="eyebrow" id="unit-outlook-title">If nothing is approved</h3>
          <p class="hero-warning">${status(level(u.day90.none), `<span class="num">${pct(u.day90.none)}</span> by day 90`)}<span class="muted">${STATUS[level(u.day90.none)].label}, ${(target - u.day90.none).toFixed(1)} pts below target</span></p>
        </section>
        <button class="btn btn-primary hero-cta" data-action="goto" data-target="decisions"><i class="ph ph-list-checks" aria-hidden="true"></i>${pending ? `Review ${pending} decision${pending === 1 ? "" : "s"}` : "View decisions"}</button>
      </div>
    </article>`;
  }

  /* Day-90 comparison. Bars start at zero; the vertical line is the target. */
  function unitImpactCard() {
    const u = D.unit;
    const target = D.enterprise.target;
    const yours = unitAt90((s) => s === "approved");
    const rest = unitAt90((s) => s !== "dismissed");
    const dismissed = u.decisions.some((d) => state.decisions[d.id] === "dismissed");
    const more = unitExtraMembers(rest);
    const rows = [
      { label: "Today", note: "Measured", value: u.readyToday },
      { label: "Day 90, none approved", note: "Current path", value: u.day90.none },
      { label: "Day 90, your approvals", note: "As the queue stands", value: yours, projected: true },
      { label: dismissed ? "Day 90, rest approved" : "Day 90, all approved", note: "After expected no-shows", value: rest, projected: true },
    ];
    const ticks = [0, 25, 50, 75, 100];
    return `
    <article class="card" data-ai="true" aria-labelledby="unit-impact-title">
      ${cardHead("unitForecast", "unit-impact-title", "Impact by day 90", "Medically ready, with and without approval", aiBadge("AI forecast"))}
      <div class="card-body impact-body">
        <div class="impact" style="--target:${target}%">
          <ul class="impact-rows">
            ${rows
              .map(
                (r) => `<li class="impact-row">
                  <span class="impact-label">${r.label}<small>${r.note}</small></span>
                  <span class="impact-track" aria-hidden="true">${ticks.map((t) => `<i class="impact-grid" style="left:${t}%"></i>`).join("")}<span class="impact-bar ${r.projected ? "is-projected" : ""}" style="width:${r.value}%"></span><i class="impact-target"></i></span>
                  <span class="impact-value num">${status(level(r.value), `${pct(r.value)}<span class="sr-only"> ${STATUS[level(r.value)].label}</span>`)}</span>
                </li>`
              )
              .join("")}
          </ul>
          <div class="impact-row impact-axis" aria-hidden="true"><span></span><span class="impact-ticks">${ticks.map((t) => `<span style="left:${t}%">${t}%</span>`).join("")}</span><span></span></div>
        </div>
        <div class="chart-legend"><span><span class="legend-line" style="background:var(--ink);height:12px;width:2px"></span>Target ${target}%</span><span>Status: ${status("good", "On track")} ${status("warning", "At risk")} ${status("critical", "Critical")}</span></div>
        <p class="impact-takeaway">${
          more
            ? `${
                !u.decisions.some((d) => state.decisions[d.id] === "pending")
                  ? "Your approvals reach"
                  : `Approving ${dismissed ? "what you haven't dismissed" : "everything outstanding"} reaches`
              } <b>${pct(rest)}</b> by day 90, moving <b>${more} more members</b> to ready.`
            : "With every decision dismissed, day 90 stays on the current path."
        }</p>
      </div>
    </article>`;
  }

  function unitDecisionCard() {
    const list = D.unit.decisions;
    const pending = list.filter((d) => state.decisions[d.id] === "pending");
    const done = list.length - pending.length;
    return `
    <article class="card queue" id="decisions" data-ai="true" aria-labelledby="dq-title">
      ${cardHead("unitDecisions", "dq-title", "Decision queue", pending.length ? "For this battalion, most urgent first." : "Nothing waiting on you.", ` <span class="badge badge-brand">${pending.length} pending</span>`)}
      <div class="queue-progress">
        <span class="queue-track" aria-hidden="true"><span style="width:${(done / list.length) * 100}%"></span></span>
        <span class="num">${done} of ${list.length} decided</span>
      </div>
      <ol class="decision-list">
        ${list.map(decisionItem).join("")}
      </ol>
    </article>`;
  }

  function unitWatchCard() {
    return `
    <article class="card watch-card" data-ai="true" aria-labelledby="unit-watch-title">
      ${cardHead("unitWatch", "unit-watch-title", "What to watch", "Generated from this view. Each item shows why it surfaced.", aiBadge("AI-surfaced"))}
      <div class="watch-scroll" tabindex="0" role="region" aria-label="What to watch list">
      <ul class="watch-list">
        ${D.unit.watch
          .map(
            (w) => `<li class="watch ${STATUS[w.status].cls}">
              <span class="status ${STATUS[w.status].cls}"><i class="ph-fill ${STATUS[w.status].icon}" aria-hidden="true"></i><span class="sr-only">${STATUS[w.status].label}:</span></span>
              <div>
                <h3>${w.title}</h3>
                <p>${w.detail}</p>
                <p class="watch-why"><b>Why:</b> ${w.why}</p>
              </div>
            </li>`
          )
          .join("")}
      </ul>
      </div>
    </article>`;
  }

  /* The first rows are the ones needing attention: those about to lose ready status, then
     those not ready today. The rest follow by risk, the order they're stored in. */
  const ROSTER_VISIBLE = 5; // rows in view; the rest scroll
  const isReady = (mrc) => mrc <= 2;

  function rosterRows() {
    const q = state.memberSearch.trim().toLowerCase();
    return D.unit.roster.filter(
      (m) =>
        (state.memberColor === "all" || m.color === state.memberColor) &&
        (!q || `${m.rank} ${m.name} ${m.subunit} ${m.id}`.toLowerCase().includes(q))
    );
  }

  function rosterTable() {
    const found = rosterRows();
    if (!found.length) return `<p class="members-empty" role="status"><i class="ph ph-magnifying-glass" aria-hidden="true"></i>No members match.</p>`;
    const why = (kind) => D.unit.indicators.find((c) => c.status === kind).short;
    const row = (m) => {
      const next = (state.guided && m.guided) || m;
      const was = next.mrc90 !== m.mrc90 ? `<small>was MRC ${m.mrc90}</small>` : "";
      const wasRisk = next.risk !== m.risk ? `<small>was ${m.risk}%</small>` : "";
      return `<tr>
        <th scope="row"><span>${m.rank} ${m.name}</span><small>******${m.id} · ${m.subunit}</small></th>
        <td>${status(m.color)}<small>MRC ${m.mrc} · ${why(m.color)}</small></td>
        <td class="roster-items">${m.items || '<span class="muted">Nothing due</span>'}</td>
        <td>${status(isReady(next.mrc90) ? "good" : "critical", `MRC ${next.mrc90}<span class="sr-only">, ${isReady(next.mrc90) ? "ready" : "not ready"}</span>`)}${was}</td>
        <td class="right num">${next.risk === null ? '<span class="muted" title="Not ready today">—</span><span class="sr-only">Not ready today</span>' : `${next.risk}%${wasRisk}`}</td>
        <td>${next.request || '<span class="muted">Not needed</span>'}</td>
      </tr>`;
    };
    return `
      <div class="roster-scroll" tabindex="0" role="region" aria-label="Service member list">
        <table class="table roster">
          <thead><tr>
            <th scope="col">Member</th><th scope="col">Today</th><th scope="col">Needs attention</th>
            <th scope="col">Day 90</th><th scope="col" class="right" title="90-day risk of MRC 3 or 4">Risk</th><th scope="col">Service request</th>
          </tr></thead>
          <tbody>${found.map(row).join("")}</tbody>
        </table>
      </div>
      <p class="roster-foot num" role="status">${found.length} member${found.length === 1 ? "" : "s"}${found.length > ROSTER_VISIBLE ? ". Scroll the list to see all." : ""}</p>`;
  }

  /* Rows differ in height as text wraps, so the list is measured to end exactly after the fifth. */
  function sizeRoster() {
    const box = $(".roster-scroll", root);
    if (!box) return;
    box.style.maxHeight = "";
    const last = box.querySelectorAll("tbody tr")[ROSTER_VISIBLE - 1];
    if (!last || !last.offsetHeight || !last.nextElementSibling) return;
    const height = last.getBoundingClientRect().bottom - box.querySelector("table").getBoundingClientRect().top;
    box.style.maxHeight = `${Math.ceil(height + box.offsetHeight - box.clientHeight)}px`; // plus borders and any scrollbar
  }

  function unitMembersCard() {
    const u = D.unit;
    const ready90 = u.roster.filter((m) => isReady(((state.guided && m.guided) || m).mrc90)).length;
    const count = (kind, label, n, title) =>
      `<button class="count" data-action="member-color" data-value="${kind}" aria-pressed="${state.memberColor === kind}" title="${title}">${label}<span class="num">${n}</span></button>`;
    const tools = `
      <div class="members-tools">
        <label class="search"><i class="ph ph-magnifying-glass" aria-hidden="true"></i><span class="sr-only">Search service members</span><input type="search" placeholder="Search name, unit or DoD ID" value="${state.memberSearch.replace(/&/g, "&amp;").replace(/"/g, "&quot;")}" /></label>
        <button class="btn btn-outline" data-action="new-request"><i class="ph ph-plus" aria-hidden="true"></i>New service request</button>
      </div>`;
    return `
    <article class="card members-card" data-ai="true" aria-labelledby="unit-members-title">
      ${cardHead("unitMembers", "unit-members-title", "My service members", `${pct(u.readyToday)} medically ready today. ${u.sample}-member sample of ${u.members}.`, ' <span class="badge">Sample members</span>', tools)}
      <div class="card-body members-body">
        <div class="counts" role="group" aria-label="Filter by indicator status">
          ${count("all", "<span>All service members</span>", u.sample, "Show everyone in the sample")}
          ${u.indicators.map((c) => count(c.status, `${status(c.status)}<small>${c.reason}</small>`, c.count, `${c.color}: ${c.means}`)).join("")}
        </div>
        <div class="members-bar">
          <p class="members-outlook" role="status">Day 90 ${state.guided ? "with AI-guided action" : "on the current path"}: <b>${ready90} of ${u.sample} ready</b> (${pct((ready90 / u.sample) * 100)})</p>
          <span class="members-note">${u.guidedNote}</span>
          ${checkOption("guided", state.guided, "AI-guided action", u.guidedNote)}
        </div>
        <div id="roster">${rosterTable()}</div>
      </div>
    </article>`;
  }

  function unitNoShowCard() {
    const u = D.unit;
    return `
    <article class="card" data-ai="true" aria-labelledby="unit-noshow-title">
      ${cardHead("unitNoShow", "unit-noshow-title", "No-show forecast", "Expected no-shows and cancellations, by visit type", aiBadge("AI forecast"))}
      <div class="card-body">
        <ul class="noshow-list">
          ${u.noShow
            .map(
              (n) => `<li class="noshow">
                <span class="noshow-rate num">${n.rate}%</span>
                <span class="noshow-label">${n.label}</span>
                <span class="noshow-track" aria-hidden="true"><span style="width:${n.rate}%"></span></span>
                <h3>${n.name}</h3>
                <p>${n.detail}</p>
              </li>`
            )
            .join("")}
        </ul>
        <p class="noshow-cost">${u.noShowCost}</p>
      </div>
    </article>`;
  }

  /* Same skeleton as the Agency leader view: answer, then signals, with decisions beside them. */
  function unitView() {
    const rail = wide.matches;
    const queue = explainable("unitDecisions", unitDecisionCard());
    const answer = `
      <div class="grid-hero">
        ${explainable("unitReadiness", unitHeroCard())}
        ${explainable("unitForecast", unitImpactCard())}
      </div>`;
    const watch = explainable("unitWatch", unitWatchCard());
    const rest = `
      ${explainable("unitMembers", unitMembersCard())}
      ${explainable("unitNoShow", unitNoShowCard())}`;
    // What to watch sits under the queue. Two cards are too tall to pin, so this column scrolls
    // with the page.
    return `
    <div class="page ${rail ? "has-rail" : ""}">
      <div class="page-head">
        <div>
          <h1>${D.scopeNodes["1-901"].label}</h1>
          <p>Army National Guard · Texas · ${D.unit.members} service members · Data as of ${D.asOf}</p>
        </div>
      </div>
      ${
        rail
          ? `<div class="page-main">${answer}${rest}</div>
             <div class="action-rail is-flowing">${queue}<div class="rail-fill">${watch}</div></div>`
          : `${answer}${queue}${watch}${rest}`
      }
    </div>`;
  }

  function stubView(node) {
    const level = node.level.toLowerCase();
    return `
    <div class="page">
      <div class="card stub"><i class="ph ph-stack" aria-hidden="true"></i><h2>${node.label}</h2><p>The ${level} level is outside this prototype. It uses the same layout as the enterprise view, scoped to one ${level}.</p>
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
              <div><span class="badge"><i class="ph ph-function" aria-hidden="true"></i>How it's calculated</span><h2 id="sheet-title">${e.title}</h2></div>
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
    // Set only on the redraw that follows ticking Projections, so later redraws don't replay it.
    const reveal = state.revealProjection;
    const W = host.clientWidth, H = host.clientHeight;
    // On narrow screens the end labels keep only their values (the legend names the lines),
    // which leaves the day labels room to sit apart.
    const compact = W < 420;
    const m = { t: 12, r: compact ? 48 : 128, b: 26, l: compact ? 36 : 44 };
    const iw = W - m.l - m.r, ih = H - m.t - m.b;
    if (iw <= 0) return; // pane still too narrow to plot; the resize handler redraws
    state.revealProjection = false;
    const yMin = 80, yMax = 98; // the x-axis sits on the lowest labelled value
    const xs = D.horizons.map((h) => h.key);
    const inset = 20; // keeps Today and its highlight clear of the y-axis
    const x = (d) => m.l + inset + (d / 120) * (iw - inset);
    const y = (v) => m.t + (1 - (v - yMin) / (yMax - yMin)) * ih;
    const cur = series("current"), dec = series("decisions");
    const path = (arr) => arr.map((v, i) => `${i ? "L" : "M"}${x(xs[i]).toFixed(1)},${y(v).toFixed(1)}`).join("");
    const sel = state.horizon;
    const shown = state.scenario === "decisions"; // the Projections checkbox adds the with-decisions line
    const ticks = [80, 85, 90, 95];
    const target = D.enterprise.target;
    // End labels share one column with the target label, so keep them at least 14px apart.
    const gapY = 14;
    const clearOfTarget = (v) => (v >= target ? Math.min(y(v), y(target) - gapY) : Math.max(y(v), y(target) + gapY));
    const decLabelY = clearOfTarget(dec[4]);
    const curLabelY = shown ? Math.max(y(cur[4]), decLabelY + gapY) : clearOfTarget(cur[4]);
    // The current path always shows; the decisions line is drawn over it when ticked.
    const lines = [[cur, "var(--series-neutral)"], ...(shown ? [[dec, "var(--series-1)", "trend-projection"]] : [])];
    const spoken = (name, arr) => `${name}: ${arr.map((v, i) => `${D.horizons[i].label} ${v}%`).join(", ")}.`;
    const endLabel = (v, labelY, name, cls = "") =>
      `<text class="${cls}" x="${x(120) + 10}" y="${labelY + 4}" font-size="11" fill="var(--ink)" font-weight="600">${v}%${compact ? "" : `<tspan fill="var(--ink-3)" font-weight="400" dx="5">${name}</tspan>`}</text>`;

    host.innerHTML = `
    <svg class="${reveal ? "trend-reveal" : ""}" width="${W}" height="${H}" role="img" aria-label="Readiness forecast. ${spoken("Current path", cur)} ${shown ? `${spoken("If decisions approved", dec)} ` : ""}Target ${target}%.">
      ${ticks.map((t) => `<line x1="${m.l}" x2="${m.l + iw}" y1="${y(t)}" y2="${y(t)}" stroke="var(--grid)" stroke-width="1"/><text x="${m.l - 8}" y="${y(t) + 4}" text-anchor="end" font-size="11" fill="var(--ink-3)" class="num">${t}%</text>`).join("")}
      ${xs.map((d) => `<line x1="${x(d)}" x2="${x(d)}" y1="${m.t}" y2="${m.t + ih}" stroke="var(--grid)" stroke-width="1"/><line x1="${x(d)}" x2="${x(d)}" y1="${m.t + ih}" y2="${m.t + ih + 4}" stroke="var(--axis)" stroke-width="1"/>`).join("")}
      <path class="trend-axes" d="M${m.l},${m.t}V${m.t + ih}H${m.l + iw}" fill="none" stroke="var(--axis)" stroke-width="1"/>
      ${xs.map((d, i) => `<text x="${x(d)}" y="${H - 6}" text-anchor="middle" font-size="11" fill="${i === sel ? "var(--brand-ink)" : "var(--ink-3)"}" font-weight="${i === sel ? 600 : 400}">${D.horizons[i].label}</text>`).join("")}
      <line x1="${m.l}" x2="${m.l + iw}" y1="${y(target)}" y2="${y(target)}" stroke="var(--ink-2)" stroke-width="1"/>
      ${compact ? "" : `<text x="${m.l + iw + 8}" y="${y(target) + 4}" font-size="11" fill="var(--ink-2)">Target ${target}%</text>`}
      <line class="trend-selected" x1="${x(xs[sel])}" x2="${x(xs[sel])}" y1="${m.t}" y2="${m.t + ih}" stroke="var(--brand-strong)" stroke-width="2" stroke-linecap="round" stroke-dasharray="0.1 5"/>
      ${reveal ? `<clipPath id="trend-wipe"><rect class="trend-wipe" x="${x(0) - 4}" y="0" width="${x(120) - x(0) + 8}" height="${H}"/></clipPath>` : ""}
      ${lines.map(([arr, c, cls]) => `<path class="trend-line ${cls || ""}" d="${path(arr)}" fill="none" stroke="${c}" stroke-linejoin="round" stroke-linecap="round" ${
        // The projection is dotted, so it reads as "not yet" without relying on its color.
        cls ? `stroke-width="3" stroke-dasharray="0.1 6" ${reveal ? 'clip-path="url(#trend-wipe)"' : ""}` : 'stroke-width="2"'
      }/>`).join("")}
      ${lines.map(([arr, c, cls]) => `<circle class="${cls && sel ? "trend-projection-mark" : ""}" cx="${x(xs[sel])}" cy="${y(arr[sel])}" r="4.5" fill="${c}" stroke="var(--surface)" stroke-width="2"/>`).join("")}
      ${shown ? endLabel(dec[4], decLabelY, "with decisions", "trend-projection-mark") : ""}
      ${endLabel(cur[4], curLabelY, "current path")}
      <line id="trend-cross" x1="0" x2="0" y1="${m.t}" y2="${m.t + ih}" stroke="var(--ink-3)" stroke-width="1" opacity="0"/>
      <rect id="trend-hit" x="${m.l}" y="${m.t}" width="${iw}" height="${ih}" fill="transparent" style="cursor:crosshair"/>
    </svg>`;

    const hit = $("#trend-hit", host), cross = $("#trend-cross", host);
    // Nearest horizon to the pointer.
    const nearest = (ev) => {
      const d = ((ev.clientX - hit.getBoundingClientRect().left - inset) / (iw - inset)) * 120;
      return Math.max(0, Math.min(4, Math.round(d / 30)));
    };
    hit.addEventListener("mousemove", (ev) => {
      const i = nearest(ev);
      cross.setAttribute("x1", x(xs[i])); cross.setAttribute("x2", x(xs[i])); cross.setAttribute("opacity", 1);
      showTip(ev, `<b>${D.horizons[i].label}</b>
        ${shown ? `<div class="tt-row"><span class="tt-key is-dotted" style="color:var(--series-1-mid)"></span>If decisions approved: <b>${dec[i]}%</b></div>` : ""}
        <div class="tt-row"><span class="tt-key" style="background:var(--series-neutral)"></span>Current path: <b>${cur[i]}%</b></div>`);
    });
    hit.addEventListener("mouseleave", () => { cross.setAttribute("opacity", 0); hideTip(); });
    hit.addEventListener("click", (ev) => {
      state.horizon = nearest(ev);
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

  /* ---------------- toast ---------------- */
  // Lives outside #app so redraws don't remove it; role="status" announces each message.
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.innerHTML = `<span class="toast-message" role="status"></span>
    <button class="toast-close" aria-label="Dismiss message" title="Dismiss">
      <svg viewBox="0 0 28 28" aria-hidden="true"><circle class="toast-track" cx="14" cy="14" r="12"/><circle class="toast-ring" cx="14" cy="14" r="12" pathLength="100"/></svg>
      <i class="ph ph-x" aria-hidden="true"></i>
    </button>`;
  document.body.appendChild(toast);
  const hideToast = () => toast.classList.remove("show");
  // The countdown ring is the timer: the message goes when the ring is empty.
  $(".toast-ring", toast).addEventListener("animationend", hideToast);
  $(".toast-close", toast).addEventListener("click", () => {
    hideToast();
    $('[data-action="toggle-explain"]', root)?.focus({ preventScroll: true });
  });
  function showToast(message, icon) {
    $(".toast-message", toast).innerHTML = `<i class="ph ${icon}" aria-hidden="true"></i>${message}`;
    hideToast();
    toast.offsetWidth; // restarts the countdown if the message was already showing
    toast.classList.add("show");
  }

  /* ---------------- focus ---------------- */
  // render() rebuilds the DOM, so controls are re-found by their data attributes.
  const FOCUS_KEYS = ["action", "explain", "menu", "persona", "id", "index", "value", "target", "key"];
  const selectorFor = (el) =>
    el
      ? FOCUS_KEYS.filter((k) => el.dataset?.[k] !== undefined)
          .map((k) => `[data-${k}="${el.dataset[k]}"]`)
          .join("")
      : "";
  let sheetOpener = ""; // control to return to when the explain drawer closes

  function closeOverlays() {
    const returnTo = state.sheet ? sheetOpener : state.menu ? `[data-menu="${state.menu}"]` : state.modal ? '[data-action="expand-detail"]' : "";
    state.modal = false;
    state.sheet = null;
    state.menu = null;
    render(returnTo);
  }

  /* Takes everything behind the open drawer or dialog, or around the focused card, out of the tab order. */
  function applyInert() {
    root.querySelectorAll("[data-held]").forEach((el) => { el.inert = false; el.removeAttribute("data-held"); });
    const overlay = ".focus-veil, .scrim, .sheet, .modal";
    const hold = (el) => { el.inert = true; el.dataset.held = ""; };
    if (state.sheet) { root.querySelectorAll(":scope > :not(.sheet):not(.scrim)").forEach(hold); return; }
    if (state.modal) { root.querySelectorAll(":scope > :not(.modal):not(.modal-scrim)").forEach(hold); return; }
    if (!state.focus) return;
    for (let node = $(`[data-card="${state.focus}"]`, root); node && node !== root; node = node.parentElement) {
      [...node.parentElement.children].filter((el) => el !== node && !el.matches(overlay)).forEach(hold);
    }
  }

  /* Lift one card (or none). Classes are changed in place so the transitions play. */
  let revealTimer;
  function setFocus(key) {
    const previous = state.focus;
    if (state.menu) { state.menu = null; render(); root.offsetHeight; }
    state.focus = key;
    root.classList.toggle("focus-on", Boolean(key));
    root.querySelectorAll(".explainable").forEach((w) => w.classList.toggle("is-focused", w.dataset.card === key));
    root.querySelectorAll('[data-action="focus"]').forEach((b) => b.setAttribute("aria-expanded", b.dataset.key === key));
    applyInert();
    $(`[data-action="focus"][data-key="${key || previous}"]`, root)?.focus({ preventScroll: true });
    clearTimeout(revealTimer);
    if (key) revealTimer = setTimeout(() => reveal(key), 360);
  }

  /* Once the panel has opened, scroll so the explanation is on screen. */
  function reveal(key) {
    const box = $(`[data-card="${key}"]`, root)?.getBoundingClientRect();
    if (!box) return;
    const below = box.bottom - window.innerHeight + 16;
    const above = box.top - 16;
    if (below > 0) window.scrollBy({ top: below, behavior: "smooth" });
    else if (above < 0) window.scrollBy({ top: above, behavior: "smooth" });
  }

  /* ---------------- render ---------------- */
  const root = document.getElementById("app");
  function render(focusTarget) {
    const target = focusTarget || selectorFor(root.contains(document.activeElement) ? document.activeElement : null);
    let body;
    if (state.page === "stub") body = stubView(D.scopeNodes[state.scope[state.scope.length - 1]]);
    else body = state.persona === "unit" ? unitView() : agencyView();
    root.className = [state.explain && "explain-on", state.focus && "focus-on"].filter(Boolean).join(" ");
    const rosterAt = $(".roster-scroll", root)?.scrollTop || 0;
    const watchAt = $(".watch-scroll", root)?.scrollTop || 0;
    root.innerHTML = header() + contextBar() + `<main>${body}</main>` + `<div class="focus-veil" data-action="close-focus"></div>` + sheet() + driverModal();
    drawTrend();
    sizeRoster();
    const roster = $(".roster-scroll", root);
    if (roster) roster.scrollTop = rosterAt; // redraws keep your place in the member list
    const watch = $(".watch-scroll", root);
    if (watch) watch.scrollTop = watchAt;
    applyInert();
    const next = state.sheet ? $(".sheet .btn-icon") : target ? $(target, root) : null;
    next?.focus({ preventScroll: true });
  }

  root.addEventListener("click", (ev) => {
    const el = ev.target.closest("[data-action], [data-explain]");
    if (!el) { if (state.menu) { state.menu = null; render(); } return; }
    if (el.dataset.explain && !el.dataset.action) { sheetOpener = selectorFor(el); state.sheet = el.dataset.explain; state.menu = null; render(); return; }
    const a = el.dataset.action;
    let focusTarget = selectorFor(el);
    // Using any other control closes an open dropdown.
    if (a !== "menu" && state.menu) { state.menu = null; $(".menu", root)?.remove(); }
    switch (a) {
      case "toggle-explain":
        // Toggled in place (no redraw) so the panels can animate both ways.
        state.explain = !state.explain;
        root.classList.toggle("explain-on", state.explain);
        el.setAttribute("aria-checked", state.explain);
        showToast(`Explain mode ${state.explain ? "on" : "off"}`, "ph-function");
        return;
      case "menu":
        state.menu = state.menu === el.dataset.menu ? null : el.dataset.menu;
        // Open on the current choice where there is one, otherwise the first item.
        render(!state.menu ? focusTarget : state.menu === "drill" ? ".menu .menu-item:not([disabled])" : '.menu [aria-checked="true"]');
        return;
      case "persona": {
        const p = D.personas.find((x) => x.id === el.dataset.persona);
        state.persona = p.id; state.scope = [...p.scope]; state.page = "dashboard"; state.menu = null;
        state.openDecision = null; // each queue starts with its top step open
        focusTarget = '[data-menu="avatar"]'; break;
      }
      case "horizon": state.horizon = +el.dataset.index; focusTarget = '[data-menu="horizon"]'; break;
      case "scenario":
        state.scenario = state.scenario === "decisions" ? "current" : "decisions";
        state.revealProjection = state.scenario === "decisions";
        break;
      case "bundling": state.bundling = el.dataset.value; focusTarget = '[data-menu="bundle"]'; break;
      case "guided": state.guided = !state.guided; break;
      case "member-color":
        state.memberColor = el.dataset.value;
        $(".roster-scroll", root)?.scrollTo(0, 0); // a new list starts at the top
        break;
      case "new-request": showToast("Service requests aren't built yet", "ph-plus"); return;
      case "driver": state.driver = el.dataset.id; break;
      case "driver-view": state.driverView = el.dataset.value; break;
      case "open-decision": state.openDecision = openDecisionId() === el.dataset.id ? "none" : el.dataset.id; break;
      case "decide":
        state.decisions[el.dataset.id] = el.dataset.value;
        // Undo reopens that step; deciding moves the checklist on to the next pending one.
        state.openDecision = el.dataset.value === "pending" ? el.dataset.id : null;
        // The clicked button is replaced, so move to the first action left on that row.
        focusTarget = `[data-action="decide"][data-id="${el.dataset.id}"]`; break;
      case "close-sheet":
      case "close-modal": closeOverlays(); return;
      case "expand-detail": state.modal = true; focusTarget = ".modal .btn-icon"; break;
      case "focus": setFocus(state.focus === el.dataset.key ? null : el.dataset.key); return;
      case "close-focus": setFocus(null); return;
      case "home": ev.preventDefault(); state.page = "dashboard"; break;
      case "goto": {
        if (state.focus) setFocus(null);
        if (state.modal) { state.modal = false; render(); }
        showDecision(el.dataset.id); return;
      }
      case "crumb": {
        const i = +el.dataset.index;
        if (i === state.scope.length - 1 && state.page !== "stub") return;
        state.scope = state.scope.slice(0, i + 1);
        state.page = "dashboard";
        if (state.scope.length === 1 && state.persona !== "agency") { state.persona = "agency"; state.openDecision = null; }
        if (state.scope.length > 1 && state.scope.length < 4) state.page = "stub";
        break;
      }
      case "drill": {
        const c = D.components.find((x) => x.id === el.dataset.id);
        D.scopeNodes[c.id] = D.scopeNodes[c.id] || { label: c.label, level: "Component" };
        state.scope = ["enterprise", c.id]; state.page = "stub"; state.menu = null;
        focusTarget = '.breadcrumb [aria-current="page"]'; break;
      }
    }
    render(focusTarget);
    if (a === "decide" || a === "open-decision") showOpenStep();
  });

  /* Redrawing puts the decision list back at the top; scroll just enough to show the open step. */
  function showOpenStep() {
    const list = $(".decision-list", root), step = $(".decision.is-open", root);
    if (!list || !step) return;
    const hidden = step.offsetTop + step.offsetHeight - list.scrollTop - list.clientHeight;
    if (hidden > 0) list.scrollTop += Math.min(hidden, step.offsetTop - list.scrollTop);
  }

  // Only the list is redrawn while typing, so the search box keeps focus and the caret.
  root.addEventListener("input", (ev) => {
    if (!ev.target.closest(".search")) return;
    state.memberSearch = ev.target.value;
    $("#roster", root).innerHTML = rosterTable();
    sizeRoster();
  });

  root.addEventListener("mouseover", (ev) => {
    const el = ev.target.closest("[data-tip]");
    if (!el) return;
    const [t, ...rest] = el.dataset.tip.split("|");
    el.onmousemove = (e) => showTip(e, `<b>${t}</b>${rest.map((r) => `<div>${r}</div>`).join("")}`);
    el.onmouseleave = hideTip;
  });

  document.addEventListener("keydown", (ev) => {
    if (state.menu && (ev.key === "ArrowDown" || ev.key === "ArrowUp")) {
      const items = [...root.querySelectorAll(".menu .menu-item:not([disabled])")];
      const step = ev.key === "ArrowDown" ? 1 : -1;
      const at = items.indexOf(document.activeElement);
      items[at < 0 ? 0 : (at + step + items.length) % items.length]?.focus();
      ev.preventDefault();
      return;
    }
    if (ev.key !== "Escape") return;
    if (state.sheet || state.menu || state.modal) closeOverlays();
    else if (state.focus) setFocus(null);
  });
  // Lets a zoomed or narrow desktop window past the small-screen message.
  $("#show-anyway").addEventListener("click", () => {
    document.documentElement.classList.add("allow-small");
    drawTrend(); // the chart couldn't measure itself while hidden
    sizeRoster();
    $(".brand", root)?.focus({ preventScroll: true });
  });
  wide.addEventListener("change", () => render());
  let rt;
  window.addEventListener("resize", () => { clearTimeout(rt); rt = setTimeout(() => { drawTrend(); sizeRoster(); }, 120); });
  document.fonts?.ready.then(sizeRoster); // row heights settle once Inter has loaded

  render();
})();
