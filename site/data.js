/* Vantage Health: one shared data model for every persona.
   Numbers are taken from the case-study screenshots. Where the screenshots
   disagree with each other, values here are made consistent. */

window.VH = {
  asOf: "29 Nov 2026, 06:00 ET",
  horizons: [
    { key: 0, label: "Today", short: "Today" },
    { key: 30, label: "Day 30", short: "30d" },
    { key: 60, label: "Day 60", short: "60d" },
    { key: 90, label: "Day 90", short: "90d" },
    { key: 120, label: "Day 120", short: "120d" },
  ],

  // How far the bundling engine reaches when it drafts decisions. The case study names the three
  // settings; the one-line meanings are our assumption. All figures here are for Balanced.
  bundling: [
    { id: "conservative", name: "Conservative", note: "Only the most urgent items" },
    { id: "balanced", name: "Balanced", note: "Items due within 60 days" },
    { id: "aggressive", name: "Aggressive", note: "Also pulls in later items" },
  ],

  personas: [
    { id: "agency", name: "Agency leader", person: "Dir. R. Alvarez", initials: "RA", scope: ["enterprise"], built: true },
    { id: "program", name: "Program manager", person: "M. Chen", initials: "MC", built: false },
    { id: "unit", name: "Unit commander", person: "LTC J. Brooks", initials: "JB", scope: ["enterprise", "arng", "tx", "1-901"], built: true },
    { id: "clinical", name: "Clinical reviewer", person: "Dr. A. Okafor", initials: "AO", built: false },
    { id: "member", name: "Service member", person: "SSG D. Ortiz", initials: "DO", built: false },
  ],

  // Drill-down hierarchy: enterprise > component > region/state > unit > individual
  scopeNodes: {
    enterprise: { label: "Enterprise", level: "Enterprise" },
    arng: { label: "Army National Guard", level: "Component" },
    tx: { label: "Texas", level: "Region" },
    "1-901": { label: "1-901st Infantry Battalion", level: "Unit" },
  },
  components: [
    { id: "arng", label: "Army National Guard", members: 21480, readiness: 81.1 },
    { id: "ang", label: "Air National Guard", members: 9310, readiness: 86.9 },
    { id: "usar", label: "Army Reserve", members: 12204, readiness: 79.7 },
    { id: "usnr", label: "Navy Reserve", members: 5242, readiness: 85.1 },
  ],

  enterprise: {
    members: 48236,
    target: 90,
    // Joint force readiness (% MRC 1-2) by horizon
    readiness: {
      current: [82.3, 83.1, 84.1, 85.0, 85.9],
      decisions: [82.3, 85.6, 88.9, 92.4, 95.6],
    },
    lastMonthDelta: 0.6,
  },

  tiles: [
    {
      id: "contract",
      label: "Contract burn",
      icon: "ph-currency-circle-dollar",
      value: "70.9%",
      meta: "$132.2M of $186.4M ceiling",
      status: "good",
      statusLabel: "On pace",
      note: "74% of period elapsed",
    },
    {
      id: "prs",
      label: "PRS compliance index",
      icon: "ph-seal-check",
      value: "96.2%",
      meta: "Target 95% or more",
      status: "good",
      statusLabel: "Above target",
      note: "+0.4 pts vs last month",
    },
    {
      id: "alerts",
      label: "Active critical alerts",
      icon: "ph-siren",
      value: "2",
      meta: "1 safety · 1 system downtime",
      status: "critical",
      statusLabel: "Needs review",
      note: "Oldest opened 6 h ago",
    },
  ],

  // "What feeds this forecast": share of non-readiness by data group, per horizon.
  drivers: [
    { id: "dental", name: "Dental readiness", shares: [19, 20, 21, 22, 23], decision: "d1",
      why: "Dental exams expiring before December drill. DRC 3 members are non-deployable on their own.",
      regions: [["Southeast", 38], ["Midwest", 22], ["Southwest", 18], ["West", 12], ["Northeast", 10]] },
    { id: "annual", name: "Annual health exam (PHA)", shares: [17, 18, 18, 19, 19], decision: "d2",
      why: "PHA appointments are short in the Midwest. 695 members expire before their next drill.",
      regions: [["Midwest", 34], ["Northeast", 21], ["Southeast", 19], ["West", 15], ["Southwest", 11]] },
    { id: "msk", name: "Musculoskeletal", shares: [14, 13, 13, 13, 12], decision: null,
      why: "Temporary profiles from training injuries. Mostly resolves without scheduling.",
      regions: [["West", 27], ["Southwest", 24], ["Southeast", 20], ["Midwest", 17], ["Northeast", 12]] },
    { id: "bh", name: "Behavioral health", shares: [11, 11, 11, 10, 10], decision: null,
      why: "Open referrals awaiting provider review. Not schedulable through group events.",
      regions: [["Northeast", 26], ["Midwest", 22], ["West", 20], ["Southeast", 18], ["Southwest", 14]] },
    { id: "imm", name: "Immunizations", shares: [10, 11, 11, 12, 12], decision: "d3",
      why: "Influenza and Hep B boosters cluster in days 91–120. Bundles well with labs.",
      regions: [["Southwest", 36], ["Southeast", 21], ["Midwest", 18], ["West", 14], ["Northeast", 11]] },
    { id: "chronic", name: "Chronic disease", shares: [10, 10, 9, 9, 9], decision: null,
      why: "Members with conditions needing a specialist review before clearance.",
      regions: [["Southeast", 25], ["Midwest", 23], ["Northeast", 20], ["Southwest", 17], ["West", 15]] },
    { id: "hv", name: "Hearing and vision", shares: [8, 7, 7, 6, 6], decision: null,
      why: "Annual audiograms. Most are already booked at mobile events.",
      regions: [["Midwest", 28], ["West", 22], ["Southeast", 20], ["Northeast", 16], ["Southwest", 14]] },
    { id: "labs", name: "Labs (HIV, DNA, G6PD)", shares: [7, 7, 7, 6, 6], decision: "d3",
      why: "HIV tests due within 24 months of last result. Bundled with immunizations in d3.",
      regions: [["Southwest", 31], ["Southeast", 22], ["Midwest", 19], ["West", 16], ["Northeast", 12]] },
    { id: "ncat", name: "NCAT baseline", shares: [4, 3, 3, 3, 3], decision: null,
      why: "Neurocognitive baseline missing for recent accessions.",
      regions: [["West", 30], ["Midwest", 24], ["Southeast", 20], ["Southwest", 14], ["Northeast", 12]] },
  ],

  decisions: [
    { id: "d1", priority: "critical", title: "Authorize mobile dental events",
      scope: "81st Readiness Division (Southeast), Army Reserve", owner: "Readiness system operations",
      impact: 3.8, members: 1681, noShow: 9, costM: 1.2, driver: "dental", confidence: "High" },
    { id: "d2", priority: "warning", title: "Shift PHA capacity before December drill",
      scope: "88th Readiness Division (Midwest), Army Reserve", owner: "Program office",
      impact: 2.1, members: 695, noShow: 13, costM: 0.4, driver: "annual", confidence: "Medium" },
    { id: "d3", priority: "warning", title: "Bundle immunizations and labs at drill weekends",
      scope: "Texas Army National Guard, 4 battalions", owner: "State surgeon's office",
      impact: 1.5, members: 512, noShow: 11, costM: 0.3, driver: "imm", confidence: "High" },
  ],

  // Explain-mode content: one consistent structure for every widget.
  explain: {
    readiness: {
      title: "Joint force readiness",
      summary: "Share of all assigned members who are MRC 1 or 2 (deployable) today. Projections apply the forecast model.",
      formula: "readiness = members at MRC 1 or 2\n            ÷ all assigned members\n\n82.3% = 39,698 ÷ 48,236",
      ai: "Today's value is measured, not predicted. Future values use the readiness forecast: for each member, the model estimates the chance each indicator lapses before its due date is met, using due dates, booked appointments and historical no-show rates.",
      aiTag: "Forecast model v3.2 · gradient-boosted · back-tested 91% accurate at 90 days",
      sources: [["Individual readiness extract", "Nightly · 06:00"], ["Dental classification records", "Nightly"], ["Contract scheduling system", "Hourly"]],
    },
    trend: {
      title: "Readiness forecast",
      summary: "Two projections from the same model: the current path, and the path if every decision you haven't dismissed is approved and delivered at the expected no-show rate. Turning on Projections adds that second line.",
      formula: "projected(day d) = Σ members P(MRC 1–2 at d)\n                 ÷ assigned members\n\nwith decisions: booked capacity += approved events\n                × (1 − forecast no-show rate)",
      ai: "The model runs for every member, then rolls up to unit, component and enterprise. Decision impact is simulated, not assumed: each approved event adds capacity, reduced by its forecast no-show rate.",
      aiTag: "Forecast model v3.2 · scenario simulation",
      sources: [["Individual readiness extract", "Nightly · 06:00"], ["Contract scheduling system", "Hourly"], ["Historical no-show rates", "Weekly"]],
    },
    drivers: {
      title: "What's driving non-readiness",
      summary: "Each non-ready member is split evenly across the indicators that make them non-ready. The splits are summed per data group, so the shares add up to 100%.",
      formula: "share(group) = Σ members (lapsed indicators in group\n                         ÷ member's lapsed indicators)\n              ÷ non-ready members\n\nDental 19% ≈ 1,622 of 8,538 members",
      ai: "At future horizons, lapsed indicators come from the forecast rather than today's record, so the ranking can change. Rising groups are the ones to act on now.",
      aiTag: "Forecast model v3.2 · attribution is rules-based",
      sources: [["Individual readiness extract", "Nightly · 06:00"], ["Immunization registry", "Daily"], ["Dental classification records", "Nightly"]],
    },
    decisions: {
      title: "Decision queue",
      summary: "AI-drafted actions ranked by readiness gained per dollar. Impact is net of the forecast no-show rate.",
      formula: "impact = day-90 readiness with the decision\n         − day-90 readiness without it\n\nrank = impact ÷ estimated cost (pts per $1M)\n\nall three: 85.0% + 3.8 + 2.1 + 1.5 = 92.4%",
      ai: "The bundling engine groups members with 2 or more indicators due within 60 days into a single visit, then sizes events against open vendor capacity.",
      aiTag: "Bundling engine · Balanced setting",
      sources: [["Contract scheduling system", "Hourly"], ["Vendor capacity inventory", "Daily"], ["Historical no-show rates", "Weekly"]],
    },
    contract: {
      title: "Contract burn",
      summary: "Obligated spend against the contract ceiling, compared with how much of the period has elapsed.",
      formula: "burn = obligated spend ÷ contract ceiling\n70.9% = $132.2M ÷ $186.4M\n\non pace if burn ≤ period elapsed (74%)",
      ai: "No AI. Values come directly from the financial system.",
      aiTag: "Measured value",
      sources: [["Contract financial system", "Daily"]],
    },
    prs: {
      title: "PRS compliance index",
      summary: "Share of required readiness-system reporting fields that are complete and current.",
      formula: "index = complete required fields ÷ required fields",
      ai: "No AI. This is a data-quality measure.",
      aiTag: "Measured value",
      sources: [["Individual readiness extract", "Nightly · 06:00"]],
    },
    alerts: {
      title: "Active critical alerts",
      summary: "Open safety or system alerts that need leadership acknowledgement.",
      formula: "count of alerts where severity = critical and status = open",
      ai: "No AI. Alerts are raised by operations staff and system monitors.",
      aiTag: "Measured value",
      sources: [["Operations alert log", "Real time"]],
    },
  },
};
