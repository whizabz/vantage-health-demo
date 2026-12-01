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
    enterprise: { label: "All components", level: "Enterprise" },
    arng: { label: "Army National Guard", level: "Component" },
    ang: { label: "Air National Guard", level: "Component" },
    usar: { label: "Army Reserve", level: "Component" },
    usnr: { label: "Navy Reserve", level: "Component" },
    // SAMPLE DATA: the case study gives no figures for Texas. These are invented to sit between the
    // Army National Guard (81.1% of 21,480) and the battalion below (91.7% of 508).
    tx: { label: "Texas", level: "Region", members: 6240, readiness: 83.6 },
    "1-901": { label: "1-901st Infantry Battalion", level: "Unit" },
    ortiz: { label: "SSG Ortiz", level: "Service member" },
    // Example levels: they can be chosen, but open a "not built in this demo" page and
    // carry no figures. The two divisions are named in the case-study decisions.
    "usar-81": { label: "81st Readiness Division (Southeast)", level: "Region", placeholder: true },
    "usar-88": { label: "88th Readiness Division (Midwest)", level: "Region", placeholder: true },
    "arng-ca": { label: "California", level: "Region", placeholder: true },
    "arng-fl": { label: "Florida", level: "Region", placeholder: true },
    "ang-oh": { label: "Ohio", level: "Region", placeholder: true },
    "ang-fl": { label: "Florida", level: "Region", placeholder: true },
    "usnr-se": { label: "Southeast", level: "Region", placeholder: true },
    "usnr-mw": { label: "Midwest", level: "Region", placeholder: true },
    "tx-example": { label: "Example battalion", level: "Unit", placeholder: true },
  },
  // What opens below each level. The case study gives one full path to a member
  // (arng, tx, 1-901, ortiz); the other entries are examples and carry no figures.
  children: {
    enterprise: ["arng", "ang", "usar", "usnr"],
    arng: ["tx", "arng-ca", "arng-fl"],
    ang: ["ang-oh", "ang-fl"],
    usar: ["usar-81", "usar-88"],
    usnr: ["usnr-se", "usnr-mw"],
    tx: ["1-901", "tx-example"],
    "1-901": ["ortiz"],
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
      meter: { value: 70.9, min: 0, max: 100, mark: 74 },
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
      meter: { value: 96.2, min: 90, max: 100, mark: 95 },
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
      parts: [["Safety", 1], ["System downtime", 1]],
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
    { id: "d1", priority: "critical", title: "Authorize mobile dental events", covers: ["usar"],
      scope: "81st Readiness Division (Southeast), Army Reserve", owner: "Readiness system operations",
      impact: 3.8, members: 1681, noShow: 9, costM: 1.2, driver: "dental", confidence: "High" },
    { id: "d2", priority: "warning", title: "Shift PHA capacity before December drill", covers: ["usar"],
      scope: "88th Readiness Division (Midwest), Army Reserve", owner: "Program office",
      impact: 2.1, members: 695, noShow: 13, costM: 0.4, driver: "annual", confidence: "Medium" },
    { id: "d3", priority: "warning", title: "Bundle immunizations and labs at drill weekends", covers: ["arng", "tx"],
      scope: "Texas Army National Guard, 4 battalions", owner: "State surgeon's office",
      impact: 1.5, members: 512, noShow: 11, costM: 0.3, driver: "imm", confidence: "High" },
  ],

  // Unit commander: 1-901st Infantry Battalion, taken from the case-study screen. Percentages are
  // of the 24-member roster sample. The screen mentions three drafted requests but shows two.
  unit: {
    members: 508,
    sample: 24,
    readyToday: 91.7,
    day90: { none: 75.0, approved: 83.3, moreMembers: 42 },
    // The case-study screen says Red, Amber and Green. The meanings are our assumption.
    indicators: [
      { reason: "Overdue item", short: "overdue", color: "Red", status: "critical", count: 3, means: "a required item is overdue or missing" },
      { reason: "Item due soon", short: "due soon", color: "Amber", status: "warning", count: 10, means: "an item falls due soon" },
      { reason: "Nothing due", short: "none due", color: "Green", status: "good", count: 11, means: "nothing is due" },
    ],
    /* SAMPLE DATA, invented for this prototype. The case-study screen has no member rows; only
       SSG Ortiz's name, ID, unit, MRC, risk and due items come from it. The set is built to agree
       with the screen: 3 Red, 10 Amber, 11 Green; 22 of 24 ready today; 4 more not ready by day 90
       (3 of them Amber today, 3 with no request underway); 20 of 24 ready with AI-guided action.
       Fields: rank, name, DoD ID ending, subunit, indicator color, MRC today, indicators needing
       attention, MRC at day 90, 90-day risk of MRC 3 or 4 (null if already not ready), request. */
    roster: [
      ["SSG", "Daniel Ortiz", "4217", "2nd Plt, B Co", "warning", 1, "PHA, Dental (DRC 2), Immunization", 3, 68, "Orthopedic referral open", { mrc90: 3, risk: 52, request: "Referral follow-up" }, "ortiz"],
      ["SGT", "Alicia Moreno", "8052", "1st Plt, A Co", "warning", 2, "PHA, Dental (DRC 2)", 3, 61, "Drafted, not sent", { mrc90: 2, risk: 19, request: "Bundled request" }],
      ["SPC", "Marcus Webb", "3391", "3rd Plt, C Co", "warning", 1, "Immunization, Hearing", 3, 57, "Drafted, not sent", { mrc90: 1, risk: 16, request: "Bundled request" }],
      ["PFC", "Jordan Hale", "6674", "HHC", "critical", 2, "Dental, PHA", 3, 54, "Drafted, not sent", { mrc90: 3, risk: 31, request: "Bundled request" }],
      ["SGT", "Priya Raman", "1128", "2nd Plt, A Co", "critical", 3, "PHA", 3, null, "Booked"],
      ["CPL", "Andre Lucas", "9406", "1st Plt, C Co", "critical", 4, "Dental", 4, null, "Booked"],
      ["1LT", "Hannah Cole", "2750", "HHC", "warning", 2, "Vision", 2, 29, "Booked"],
      ["SSG", "Luis Herrera", "5583", "3rd Plt, A Co", "warning", 2, "Dental (DRC 2)", 2, 26, "None"],
      ["SPC", "Mei Tanaka", "0942", "1st Plt, B Co", "warning", 1, "Immunization", 1, 22, "Booked"],
      ["SGT", "Omar Haddad", "7316", "2nd Plt, C Co", "warning", 2, "Hearing", 2, 21, "None"],
      ["PFC", "Kayla Dunn", "4869", "3rd Plt, B Co", "warning", 1, "HIV", 1, 18, "Booked"],
      ["SPC", "Tyrell Banks", "1604", "1st Plt, A Co", "warning", 1, "NCAT", 1, 15, "None"],
      ["CPL", "Ryan Novak", "8237", "2nd Plt, B Co", "warning", 1, "PHA", 1, 14, "Booked"],
      ["SFC", "Carla Jimenez", "3058", "HHC", "good", 1, "", 1, 11, ""],
      ["SPC", "Noah Fischer", "6492", "3rd Plt, C Co", "good", 1, "", 1, 9, ""],
      ["PFC", "Aiden Park", "2175", "2nd Plt, A Co", "good", 1, "", 1, 9, ""],
      ["SGT", "Renee Dupree", "7730", "1st Plt, B Co", "good", 2, "", 2, 8, ""],
      ["2LT", "Samuel Okafor", "5941", "1st Plt, C Co", "good", 1, "", 1, 7, ""],
      ["SPC", "Grace Lin", "0386", "3rd Plt, A Co", "good", 1, "", 1, 6, ""],
      ["PV2", "Eli Ward", "9123", "2nd Plt, C Co", "good", 1, "", 1, 6, ""],
      ["SSG", "Nadia Petrov", "4508", "HHC", "good", 1, "", 1, 5, ""],
      ["SPC", "Diego Salas", "8861", "3rd Plt, B Co", "good", 1, "", 1, 4, ""],
      ["PFC", "Hunter Boyd", "1397", "1st Plt, A Co", "good", 1, "", 1, 3, ""],
      ["SGT", "Ivy Castillo", "6025", "2nd Plt, B Co", "good", 1, "", 1, 2, ""],
    ].map(([rank, name, id, subunit, color, mrc, items, mrc90, risk, request, guided, record]) => ({ rank, name, id, subunit, color, mrc, items, mrc90, risk, request, guided, record })),
    decisions: [
      { id: "u1", priority: "critical", title: "Authorize a mobile dental event for 1-901st Infantry Battalion",
        owner: "Battalion medical readiness NCO", expected: 8.3, ideal: 12.5, red: "3 of 8 members", noShow: 9 },
      { id: "u2", priority: "warning", title: "Schedule a group PHA follow-up before the next drill",
        owner: "Battalion surgeon", expected: 4.2, ideal: 4.2, red: "1 of 7 members", noShow: 13 },
    ],
    noShowCost: "A no-show costs three appointment opportunities: the missed visit, another member's lost slot, and the rebooking.",
    noShow: [
      { rate: 9, name: "Dental", detail: "Mobile event, unit-run and supervised during drill", label: "Lowest risk" },
      { rate: 13, name: "PHA follow-up", detail: "Group event at drill, but not everyone in the room needs it", label: "Moderate risk" },
      { rate: 26, name: "Virtual PHA follow-up", detail: "Highest risk, consistent with telehealth no-show trends", label: "Highest risk" },
    ],
    watch: [
      { status: "critical", title: "4 members medically ready today, MRC 3 or 4 by day 90",
        detail: "3 of them have no service request underway. Today's portal shows most of them as due soon, not overdue.",
        why: "Individual forecast for each member of the roster sample." },
      { status: "warning", title: "3 bundled service requests drafted",
        detail: "Members with two or more indicators due within 60 days and nothing booked. Review them in the decision queue.",
        why: "Same-visit bundling of PHA, dental, labs and immunizations." },
      { status: "warning", title: "Indicators cluster in days 91–120",
        detail: "20 unscheduled indicators fall due in that window. One group event before drill would close most of them.",
        why: "Due dates across PHA, dental, HIV, immunization, hearing, vision and NCAT." },
      { status: "warning", title: "3 DRC 2 members likely to progress to DRC 3",
        detail: "DRC 3 at a mobilization station means a dental casualty. Early treatment keeps them deployable.",
        why: "Progression model trained on prior DRC 2 to DRC 3 transitions." },
      { status: "critical", title: "SSG Ortiz: nothing overdue today, highest 90-day risk",
        detail: "Open orthopedic referral plus PHA and dental exam expiring together.",
        why: "Highest risk score in the unit.", record: "ortiz" },
    ],
  },

  /* Member records, from the case-study screen for the individual level. MRC, 90-day risk, day-90
     MRC and the service request are on the member's roster row above. Indicator status is
     "critical", "warning", "good" or "none" (not due); the screen says Red, Amber and Green. */
  records: {
    ortiz: {
      name: "SSG Daniel Ortiz",
      detail: "DoD ID ******4217 · 11B Infantryman · 2nd Platoon, B Company",
      headline: "Ready today, at risk before mobilization",
      indicators: [
        { name: "Dental", fields: "DentExDate, DRC, Panograph", status: "warning", due: "12/31/26" },
        { name: "Immunization", fields: "INJ, TDA, HPA, HB3, MMR, VAR, IPV", status: "warning", due: "12/1/26" },
        { name: "PHA", fields: "Row not visible; named in the member list", status: "warning", due: null },
        { name: "NCAT", fields: "NCAT baseline date", status: "good", due: "7/11/28" },
        { name: "DLC", fields: "TempProfile, ProfileCodes, PULHES, DL1–DL7", status: "good", due: "No limiting condition" },
        { name: "DNA", fields: "DNA", status: "good", due: "On file" },
        { name: "Hearing", fields: "HearingExamDate, HRC", status: "good", due: "4/25/27" },
        { name: "HIV", fields: "HIV, HIVTestDate", status: "good", due: "2/14/27" },
        { name: "One more indicator", fields: "Name not visible in the case-study screen", status: "good", due: null },
        { name: "PDHRA", fields: "PDHRA, PDHRAStatus", status: "none", due: null },
      ],
      cutOff: "The case-study screen cuts off after PDHRA. PHA is named in the member list; the name of the other hidden indicator isn't visible.",
      fields: [
        ["MRC", "1, fully ready"], ["DRC", "2, progression risk"], ["VRC / HRC", "1 / 1"], ["PULHES", "111111"],
        ["TempProfile", "None"], ["DNA / HIV", "On file / test 14 Feb 2025"], ["G6PD / Blood type", "Non-Deficient / O+"],
        ["IME", "Green"], ["Immunizations", "INJ due 12/1/26; TDA, HPA, HB3, MMR, VAR, IPV current; ANT, JEV, TYV, YEL, MEN not due"],
      ],
    },
  },

  // Explain-mode content: one consistent structure for every widget.
  explain: {
    level: {
      title: "Readiness at this level",
      summary: "Share of this level's members who are MRC 1 or 2 today, compared with the 90% target and the level above. It shows only where this demo has a figure. Texas's figures are sample data, not from the source.",
      formula: "readiness = members at MRC 1 or 2\n            ÷ members at this level\n\ngap = this level − the level above",
      ai: "No AI. Today's value is measured. This demo has no forecast for a component or a region.",
      aiTag: "Measured value",
      sources: [["Individual readiness extract", "Nightly · 06:00"]],
    },
    below: {
      title: "Next level down",
      summary: "What sits one level below. Where there are readiness figures, the lowest comes first. Rows marked Not built are examples that open a placeholder page.",
      formula: "order = readiness, lowest first\n\nCritical: under 85%\nAt risk: 85% to under 90%\nOn track: 90% or more",
      ai: "No AI. Values are measured.",
      aiTag: "Measured value",
      sources: [["Individual readiness extract", "Nightly · 06:00"]],
    },
    scoped: {
      title: "Decisions covering this level",
      summary: "The enterprise decisions whose scope falls here. Each gain is the effect on joint force readiness by day 90, net of forecast no-shows. Approving one here approves it everywhere.",
      formula: "impact = day-90 joint force readiness with the decision\n         − day-90 readiness without it",
      ai: "The bundling engine groups members with 2 or more indicators due within 60 days into a single visit.",
      aiTag: "Bundling engine · Balanced setting",
      sources: [["Contract scheduling system", "Hourly"], ["Historical no-show rates", "Weekly"]],
    },
    record: {
      title: "Member record",
      summary: "One member's readiness today, the forecast at day 90, each medical readiness indicator, the fields behind them, and the battalion's watch items.",
      formula: "risk = forecast chance of MRC 3 or 4\n       within 90 days\n\nready = MRC 1 or 2",
      ai: "Today's MRC, indicators and fields are measured. Day-90 MRC and risk are forecast for this member. AI-guided action means bundled service requests and referral follow-up for flagged members; those figures are sample data. Watch items come from the forecast, due-date bundling and dental progression models.",
      aiTag: "Forecast model v3.2 · individual forecast",
      sources: [["Individual readiness extract", "Nightly · 06:00"], ["Dental classification records", "Nightly"]],
    },
    unitReadiness: {
      title: "Unit readiness",
      summary: "Share of the roster sample who are medically ready (MRC 1 or 2) today, with the day-90 outlook.",
      formula: "readiness = members at MRC 1 or 2 ÷ members in sample\n\n91.7% = 22 ÷ 24",
      ai: "Today's value is measured. Day-90 values come from the individual forecast for each member of the sample.",
      aiTag: "Forecast model v3.2 · individual forecast",
      sources: [["Individual readiness extract", "Nightly · 06:00"], ["Contract scheduling system", "Hourly"]],
    },
    unitForecast: {
      title: "Impact by day 90",
      summary: "Readiness today and at day 90: with no decisions approved, with your approvals, and with the rest approved too, after expected no-shows.",
      formula: "today = measured\nday 90, none approved = 75.0% (current path)\nday 90, fully approved = 83.3%\n\nyour approvals (as the queue stands)\n  = 75.0% + expected gain of those\n    decisions, up to 83.3%\n\nGains are after expected no-shows.\nA dismissed decision is left out.",
      ai: "Each event's expected gain is reduced by its forecast no-show rate. Combined gains never exceed the fully approved forecast.",
      aiTag: "Forecast model v3.2 · scenario simulation",
      sources: [["Individual readiness extract", "Nightly · 06:00"], ["Historical no-show rates", "Weekly"]],
    },
    unitDecisions: {
      title: "Decision queue",
      summary: "AI-drafted actions for this battalion, most urgent first. Expected gain is net of no-shows; ideal assumes everyone attends.",
      formula: "expected = gain after forecast no-shows and cancellations\nideal = gain if every booked member attends",
      ai: "The bundling engine groups members with 2 or more indicators due within 60 days and nothing booked.",
      aiTag: "Bundling engine · Balanced setting",
      sources: [["Contract scheduling system", "Hourly"], ["Historical no-show rates", "Weekly"]],
    },
    unitWatch: {
      title: "What to watch",
      summary: "Items generated from this view. Each one says why it surfaced.",
      formula: "surfaced when a forecast, due-date cluster or risk score\ncrosses its review rule",
      ai: "Individual forecasts, due-date bundling and a dental progression model each raise their own items.",
      aiTag: "Forecast model v3.2 · progression model",
      sources: [["Individual readiness extract", "Nightly · 06:00"], ["Dental classification records", "Nightly"]],
    },
    unitMembers: {
      title: "My service members",
      summary: "Members in the roster sample, grouped by what happens to ready status by day 90, with indicator status today and the forecast. Member rows are sample data.",
      formula: "Critical (red): a required item is overdue or missing\nAt risk (amber): an item falls due soon\nOn track (green): nothing is due\n\n3 + 10 + 11 = 24 members\n\nday 90 ready =\n  members forecast at MRC 1 or 2 ÷ 24\ncurrent path    18 ÷ 24 = 75.0%\nAI-guided       20 ÷ 24 = 83.3%\n\nready = MRC 1 or 2\n\ngroups\nwill lose ready status:\n  ready today, not at day 90\nnot ready today:\n  MRC 3 or 4 today\nstaying ready:\n  ready today and at day 90",
      ai: "Today's status and MRC are measured. Day-90 MRC and risk are forecast for each member. AI-guided action gives flagged members bundled service requests and referral follow-up. Flagged means forecast to lose ready status (assumed for this prototype). Its figures are sample data.",
      aiTag: "Forecast model v3.2 · individual forecast",
      sources: [["Individual readiness extract", "Nightly · 06:00"], ["Contract scheduling system", "Hourly"]],
    },
    unitNoShow: {
      title: "No-show forecast by visit type",
      summary: "Expected share of booked members who miss or cancel, for each way of delivering care.",
      formula: "no-show rate = missed + cancelled ÷ booked",
      ai: "The rate is forecast from past attendance for each visit format.",
      aiTag: "Attendance model · by visit format",
      sources: [["Historical no-show rates", "Weekly"]],
    },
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
      summary: "Each non-ready member is split evenly across the indicators that make them non-ready. The splits are summed per data group, so the shares add up to 100%. The darker groups are the largest ones that together make up at least half; groups tied at the cut-off are all included.",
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
