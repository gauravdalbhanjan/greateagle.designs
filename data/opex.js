/* Project data: OPEX Allocation Tool Redesign (Amazon)
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js).
   The previous content is kept in data/opex.legacy.js.

   Callout positions are x / y as a percentage of the image, plus `dir`
   (n, ne, e, se, s, sw, w, nw): the direction the leader line runs to its
   numbered button. Adjust them here without touching the renderer. */
window.CASE_STUDY = {
  __file: "opex.js",
  layout: "sketchbook",
  name: "OPEX Allocation Tool Redesign",
  logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
  back: { label: "All work", href: "../index.html#work" },

  /* Colour keys. One definition, reused by the Fig. 6.3 legend, its callouts and the
     decision notes (write [key:id] in any text to drop in a swatch chip).
     Layer 1 is exclusion status (traffic signals); layer 2 is request type. */
  colorKeys: {
    groups: [
      { id: "signal",  label: "Exclusion status", items: [
        { id: "red",    label: "red",    name: "excluded" },
        { id: "yellow", label: "yellow", name: "needs review" },
        { id: "green",  label: "green",  name: "clear" }
      ] },
      { id: "request", label: "Request type", items: [
        { id: "deploy", label: "Deploy", hue: "amber", name: "amber" },
        { id: "online", label: "Online", hue: "blue",  name: "blue" },
        { id: "delete", label: "Delete", hue: "red",   name: "red" }
      ] }
    ]
  },

  sheets: [

    /* ── SHEET 01 · Title block ───────────────────────────────────────── */
    {
      type: "titleBlock",
      nav: "Title block",
      label: "Title block",
      headline: "9.7 hours \u2192 about 33 minutes per change request.",
      cells: {
        project: "OPEX Allocation Tool Redesign",
        client: "Amazon",
        role: "UX Researcher, Designer, Product Lead",
        team: "Cross-functional team: PM, UX, engineering, finance",
        dates: "Nov 2025 \u2013 Mar 2026",
        tools: "Figma, Amazon Analytics, Amazon Pulse, Kiro",
        status: "LIVE"
      },
      stat: {
        from: { value: "9.7", unit: "hrs", amount: 582 },   // 9.7 hours = 582 minutes, so the lines are to scale
        to:   { value: "33",  unit: "min", amount: 33 },
        caption: "about 94% less time, estimated"
      },
      hero: {
        id: "1",
        title: "The redesigned review dashboard",
        img: { src: "../assets/opex-allocation/web/after-poster.webp", alt: "The redesigned allocation review dashboard", w: 1200, h: 750 },
        loop: "../assets/opex-allocation/web/after.webp"
      }
    },

    /* ── SHEET 02 · The job ───────────────────────────────────────────── */
    {
      nav: "The job",
      label: "The job",
      heading: "Thousands of requests a quarter, in a tool built for storage.",
      text: "Finance managers processed thousands of allocation change requests a quarter in Cognos, a tool built to store data, not to make decisions with it.",
      blocks: [
        { type: "fieldNote", text: "You will make our life a lot easier if this puzzle could be solved.", cite: "Finance Manager, stakeholder" }
      ]
    },

    /* ── SHEET 03 · Feel it ───────────────────────────────────────────── */
    {
      nav: "Feel it",
      label: "Feel it",
      heading: "One number at a time, thirty-five seconds each",
      blocks: [
        {
          type: "reenactment", wide: true,
          flow: {
            ids: "1234;4567;42664;6246;24;246246;2462;246246;34757;46764;657;35634;3462;24624;2353;24362347;347;457;457;347;347;46745;747;574577;5578;576456;35652;2424242;42423;46335;4657;35;6346;3555321;5421;51245;5412;54124;5412;1524;542;524;1254;1245;5421;5421;541;1524;5124;1542;12;512;1245;46;2462462;624624;24624;246246;",
            targetId: "42664",
            latencySeconds: 35,
            retrievalsPerCycle: 1000,
            tabs: 4,
            beats: [
              { key: "list",   caption: "It starts as a wall of 4-digit CostPool IDs. Each one has to be looked up individually." },
              { key: "copy",   caption: "Copy one ID\u2026 then paste it into the legacy query studio." },
              { key: "search", caption: "Run the search \u2014 and wait. Each retrieval takes about 35 seconds of latency." },
              { key: "tabs",   caption: "To keep pace, managers run several tabs at once, each mid-search." },
              { key: "load",   caption: "Then drill down and eyeball the result by hand \u2014 \u00d71,000 retrievals a cycle. That\u2019s the cognitive load." }
            ]
          }
        },
        {
          type: "stat",
          items: [
            { value: "1,000", label: "Retrievals per cycle" },
            { times: "\u00d7" },
            { value: "~35 s", label: "Each" }
          ],
          footnote: "9.7 hours \u2192 about 33 minutes per change request (about 94% less time, estimated). Per person. Before: about 1,000 IDs \u00d7 35 seconds of manual lookup. After: the new workflow eliminates manual lookup. 33 minutes is a conservative estimate for pulling and processing the data, based on observing one user across 4 sessions and confirmed with engineers."
        }
      ]
    },

    /* ── SHEET 04 · What I saw ────────────────────────────────────────── */
    {
      nav: "What I saw",
      label: "What I saw",
      heading: "Three methods, five findings.",
      blocks: [
        {
          type: "methods", title: "Methods", wide: true,
          items: [
            { title: "Contextual inquiry", body: "Shadowed 4 finance managers and 2 product managers during peak quarterly review, observing where the workflow actually broke down versus where they said it broke down." },
            { title: "Friction mapping", body: "Logged every pause, tab-switch, and spreadsheet detour." },
            { title: "Decision-trigger interviews", body: "Asked stakeholders what specific data points are required to approve or deny a request, defining the minimum viable information surface." }
          ]
        },
        {
          type: "findings", title: "Findings",
          items: [
            { title: "Manual ID lookup with high latency", body: "Every CostPool item required a manual ID lookup." },
            { title: "Context scattered across tabs and spreadsheets", body: "Multiple tabs and spreadsheets were required to assemble context for one approval." },
            { title: "Cryptic codes with no plain-language meaning", body: "Codes had no natural-language translation, which made them cognitively heavy to read." },
            { title: "Exclusions hidden until cross-checked by hand", body: "Exclusions were buried or invisible until manually cross-checked." },
            { title: "Experts treated as investigators, not decision-makers", body: "The system treated expert users as investigators, which delayed action." }
          ]
        }
      ]
    },

    /* ── SHEET 05 · The turn ──────────────────────────────────────────── */
    {
      nav: "The turn",
      label: "The turn",
      heading: "What they asked for, and what it needed.",
      blocks: [
        {
          type: "turn", wide: true,
          asked:  { label: "They asked for", text: "~~All values in a separate window~~" },
          needed: {
            label: "What it needed",
            text: "An {{accordion}} per row",
            because: "Each number was tied to a specific row that managers then copied into the legacy system for retrieval. The UI had to keep that row-to-data link, not just expose the numbers."
          },
          bottom: "Stop making managers search. Put everything needed to approve or reject a request in one view."
        }
      ]
    },

    /* ── SHEET 06 · The design ────────────────────────────────────────── */
    {
      nav: "The design",
      label: "The design",
      heading: "Everything needed to decide, on one screen.",
      blocks: [
        {
          type: "beforeAfter", wide: true,
          id: "6.0",
          caption: "Old multi-tab legacy lookup versus a single-screen dashboard.",
          beforeLabel: "Before", afterLabel: "After",
          before: { poster: "../assets/opex-allocation/web/before-poster.webp", loop: "../assets/opex-allocation/web/before.webp", alt: "Old Cognos multi-tab lookup flow with manual ID lookup and tab-switching", w: 1200, h: 750 },
          after:  { poster: "../assets/opex-allocation/web/after-poster.webp",  loop: "../assets/opex-allocation/web/after.webp",  alt: "New single-screen allocation dashboard", w: 1200, h: 750 }
        },
        {
          type: "figures", wide: true,
          items: [
            {
              id: "6.1", title: "Metadata pre-computed and surfaced",
              text: "No manual lookup. Everything needed appears up front.",
              img: { src: "../assets/opex-allocation/web/metadata-sharp.webp", alt: "Budget Planner screen listing the changed values, the new particular and region values, and the owner, category and request type for each row", w: 905, h: 579 }, maxw: 566,
              callouts: [
                { x: 64.5, y: 17.5, dir: "e", label: "Values with changes, listed on the request itself" },
                { x: 64.5, y: 56, dir: "e",  label: "New particular and region values beside them" },
                { x: 82, y: 39, dir: "n",  label: "Owner, category and request type on the same row" }
              ]
            },
            {
              id: "6.2", title: "Natural-language labels",
              text: "Cryptic numeric IDs replaced with natural-language labels, aiding accuracy and consistency.",
              img: { src: "../assets/opex-allocation/web/natural-language-sharp.webp", alt: "A table with Sub ID, Field and Category columns whose values are plain words such as Grocery budget, Emergency fund and Mortgage", w: 663, h: 456 }, maxw: 560,
              table: { caption: "Sub ID, Field and Category, with every value in plain words",
                cols: ["Sub ID", "Field", "Category"],
                rows: [["ABD-001","Product","Business"],["ABD-001","Shop","Shop"],["ABD-001","Product","Grocery budget"],["ABD-001","Product","Transport"],["ABD-001","Product","Shop"],["ABD-001","Field","Emergency fund"],["ABD-001","Product","Market"],["ABD-001","Medium","Mortgage"],["ABD-001","Product","Market"],["ABD-001","Medium","Transport"],["ABD-001","Product","Rent"],["ABD-001","Product","Shop"],["ABD-001","Product","Market"]] },
              callouts: [
                { x: 62, y: 4.1, dir: "e", label: "Category named in plain words" },
                { x: 82, y: 47.1, dir: "e", label: "\u201CEmergency fund\u201D instead of a numeric code" },
                { x: 48, y: 61.2, dir: "e", label: "Field values read as words too" }
              ]
            },
            {
              id: "6.3", title: "Exclusions surfaced inline, color-coded like traffic signals",
              text: "Exclusions appear color-coded, inline, during review, not after. The color logic is modeled on traffic signals so status reads instantly without a key. Request type adds a second layer of color in the same view.",
              img: { src: "../assets/opex-allocation/web/exclusions-sharp.webp", alt: "Account IDs with request types shown in amber for Deploy, blue for Online and red for Delete", w: 360, h: 320 }, maxw: 340,
              table: { caption: "Account IDs with their request type, colour-coded", chev: true, link: 0,
                cols: ["Account ID", "Request Type"],
                rows: [["GRD-001","Deploy"],["GRD-002","Online"],["GRD-003","Deploy"],["GRD-004","Online"],["GRD-005","Deploy"],["GRD-006","Delete"],["GRD-007","Deploy"]],
                colors: { 1: { Deploy: "amber", Online: "blue", Delete: "red" } } },
              legend: true,
              callouts: [
                { x: 78, y: 20.5, dir: "e", key: "deploy", label: "Request type Deploy: amber" },
                { x: 78, y: 32.7, dir: "e", key: "online", label: "Request type Online: blue" },
                { x: 78, y: 81.7, dir: "e", key: "delete", label: "Request type Delete: red" }
              ]
            },
            {
              id: "6.4", title: "Vendor and Owner on every line, a built-in audit trail",
              text: "Vendor and Owner on every line, each a clickable alias link that opens that person\u2019s profile. A built-in audit trail: you can see who owns a line and reach them in one click.",
              img: { src: "../assets/opex-allocation/web/audit-sharp.webp", alt: "Allocation table where every line carries its account ID, request type, name, frequency, code, variance, vendor and owner, with the vendor and owner aliases underlined as links", w: 1097, h: 563 }, maxw: 686,
              /* The names in the screenshot are plain text, so the underlines are drawn on top. cols = x and width (% of the image) of the
                 Vendor and Owner cells; rows = y (% of the image) of each line's text baseline. */
              links: {
                cols: [{ x: 75.5, w: 2.7 }, { x: 86.1, w: 2.1 }],
                rows: [19.7, 24.9, 30, 35.3, 40.7, 45.8, 51, 56.3, 61.5, 66.8, 71.9, 77.3]
              },
              callouts: [
                { x: 80.6, y: 14,   dir: "n", label: "Vendor on every line" },
                { x: 90.7, y: 14,   dir: "e", len: 14, label: "Owner on every line" },
                { x: 89.3, y: 29.2, dir: "e", len: 16, label: "Clickable alias: opens the person\u2019s profile" },
                { x: 4.7,  y: 23.8, dir: "n", label: "An accordion per row keeps each number anchored to its line" }
              ]
            }
          ]
        }
      ]
    },

    /* ── SHEET 07 · Decisions ─────────────────────────────────────────── */
    {
      nav: "Decisions",
      label: "Decisions",
      heading: "Five decisions, and what I gave up.",
      blocks: [
        {
          type: "decisions", wide: true,
          items: [
            { title: "Information architecture",
              chose: "Reorganized the data hierarchy so Channel, Exclusions, Ownership, and Product type appear {{together}}.",
              insteadOf: "Keeping separate views",
              because: "Separate views felt cleaner per screen, but they forced toggling between views for a single decision, the exact friction we were removing." },
            { title: "Natural-language normalization",
              chose: "Replaced {{numeric IDs}} to reduce mental-translation load per row.",
              insteadOf: "Tooltips on hover",
              because: "Tooltips still leave a lookup step on every row." },
            { title: "Proactive exclusion surfacing",
              chose: "Turned a reactive error-catch into a built-in quality check. Color logic modeled on {{traffic signals}}: [key:red] = excluded, [key:yellow] = needs review, [key:green] = clear, so status reads instantly without requiring a key. Request type adds a second layer of color: [key:deploy] in amber, [key:online] in blue, [key:delete] in red.",
              insteadOf: "A validation warning at submit time",
              because: "A warning at submit time catches errors late; surfacing exclusions during review prevents them." },
            { title: "Audit trail by design",
              chose: "Vendor and Owner on every line as a structural feature, not an add-on: built-in compliance readiness.",
              insteadOf: "A separate audit export",
              because: "An export would satisfy compliance but not help the reviewer in the moment." },
            { title: "Accordion over flat display",
              chose: "Preserves the row-to-data relationship that managers depended on to act. Each number stays {{anchored}} to the line item it belongs to.",
              insteadOf: "A separate results window",
              because: "It was the original request and would have shipped faster, but it broke the link between each number and the row it belonged to, which managers needed to act on the data at all." }
          ]
        }
      ]
    },

    /* ── SHEET 08 · Results ───────────────────────────────────────────── */
    {
      nav: "Results",
      label: "Results",
      heading: "What changed, for three audiences.",
      blocks: [
        {
          type: "results", wide: true,
          items: [
            { segment: "User",     stat: "94% \u2191",   line: "9.7 hours \u2192 about 33 minutes per change request." },
            { segment: "Business", stat: "Higher volume", line: "Same headcount, higher volume, fewer misallocations." },
            { segment: "Org",      stat: "Audit-ready",   line: "Built-in compliance guardrail through exclusion visibility, with Vendor and Owner on every line. Audit-ready by default." }
          ]
        },
        { type: "fieldNote", text: "We really needed this. This will help us a lot. This is more than what we could have asked for.", cite: "Finance Manager, stakeholder" }
      ]
    },

    /* ── SHEET 09 · Reflection ────────────────────────────────────────── */
    {
      nav: "Reflection",
      label: "Reflection",
      heading: "What I took from it.",
      blocks: [
        {
          type: "reflection",
          principle: "Opaque data is the real barrier. Surfacing context changes the experience without changing the data. Cognitive load is a mechanical constraint that can be engineered out, same as physical friction. It\u2019s a human behind the screen, not AI.",
          next: [
            "Move toward predictive and anomaly-flagging insights.",
            "More formal usability A/B testing during the design phase.",
            "Change-management and onboarding documentation for the legacy-tool transition."
          ],
          nextSheet: { label: "Alexa as a Scalable Customer Assistant", href: "alexa-virtual-assistant.html" }
        }
      ]
    }
  ]
};
