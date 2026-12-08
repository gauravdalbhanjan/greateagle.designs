/* Project data: Executive Metrics Dashboard (Amazon)
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js).
   Told plainly: a hiring manager skimming this, or a grandmother reading
   over their shoulder, should get what the project was and why it mattered. */
window.CASE_STUDY = {
  __file: "executive-metrics.js",
  layout: "sketchbook",
  name: "Executive Metrics Dashboard",
  logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
  back: { label: "All work", href: "../index.html#work" },

  sheets: [

    /* ── SHEET 01 · Title block ───────────────────────────────────────── */
    {
      type: "titleBlock",
      nav: "Title block",
      label: "Title block",
      headline: "1 month of waiting turned into a glance of direction.",
      cells: {
        project: "Executive Metrics Dashboard",
        client: "Amazon",
        role: "Lead researcher and concept designer",
        team: "Designer (me), senior designer, UX designer, PM, senior PM, engineer, developers, director",
        dates: "3 months",
        tools: "Figma, prototyping tools",
        status: "LIVE"
      },
      stat: {
        from: { value: "1", unit: "month", amount: 720 },
        to:   { value: "2",  unit: "sec", amount: 1 },
        caption: "A monthly report became a live number"
      },
      hero: {
        id: "1",
        title: "The dashboard executives check every day",
        img: { src: "../assets/product-metrics-dashboard/opening-thumbnail-dashboard.gif", alt: "The executive metrics dashboard, showing product health at a glance with color-coded status", w: 1127, h: 640 },
        loop: "../assets/product-metrics-dashboard/opening-thumbnail-dashboard.gif"
      }
    },

    /* ── SHEET 02 · The job ───────────────────────────────────────────── */
    {
      nav: "The job",
      label: "The job",
      heading: "Leaders were flying on intuition and judgment for weeks at a time.",
      blocks: [
        {
          type: "problemOpp", leftLabel: "What was going wrong", rightLabel: "How I turned it into an opportunity",
          items: [
            { problem: { title: "10 hours a month, per manager, on one deck", body: "Project, product and senior product managers each built the monthly PDF report by hand." },
              opp:     { title: "Reports that build themselves", body: "APIs and connectors pull the numbers in. Nobody builds a deck." } },
            { problem: { title: "Every team reported in its own format and language", body: "No two reports looked alike, so products couldn\u2019t be compared." },
              opp:     { title: "One format, one language", body: "The same metrics, defined the same way, on every product card." } },
            { problem: { title: "The VP and CFO waited weeks for action", body: "By the time a report was read, the moment to act had passed." },
              opp:     { title: "Clear direction and faster reaction", body: "Thresholds and traffic-light color show what needs action now." } },
            { problem: { title: "No single source of truth", body: "Stakeholders had no shared view to check performance and plan from." },
              opp:     { title: "One place to look", body: "One dashboard where everyone sees the same numbers and plans for efficiency, accuracy and value." } },
            { problem: { title: "Every AI dashboard started from a blank prompt", body: "Teams uploaded reports to AWS Quick, and each dashboard had to be prompted again from scratch." },
              opp:     { title: "Engineered once, reused every month", body: "The step people prompted for is built in, so the dashboard appears on its own." } }
          ]
        },
        {
          /* directorCard: rendered by assets/metric-card.js (page-only). **text** = red highlight. */
          type: "directorCard", role: "Director", kicker: "TEAM\u2019S MISSION",
          img: { src: "../assets/product-metrics-dashboard/enablers-and-business-partners.webp", alt: "Two air traffic controllers with headsets, seen from behind in a control tower at dusk, looking out over a lit runway", w: 1600, h: 893 },
          quote: "Financial systems are the **flight deck**. **AI** is navigation. Infrastructure is the **runway & control tower**."
        }
      ]
    },

    /* ── SHEET 03 · What I saw ────────────────────────────────────────── */
    {
      nav: "What I saw",
      label: "What I saw",
      heading: "Borrow from a cockpit: the one view that can't wait.",
      text: "A pilot can't flip through ten reports mid-flight. The instruments that matter most stay in view, always, and everything else is a glance away. That became the model: put the few numbers a leader needs to act on front and center, and let the detail live one click deeper.",
      blocks: [
        {
          /* methodGrid: rendered by assets/metric-card.js (page-only). */
          type: "methodGrid",
          labels: ["How we got there", "Figures", "What I turned those methods into"],
          rows: [
            {
              method: { tag: "Method 01", title: "Cockpit research", body: "Looked at how aviation dashboards surface dense, high-stakes information to one decision-maker who has to act immediately, not browse." },
              fig: {
                id: "3.1", title: "Built like a cockpit",
                text: "The most decision-critical numbers stay always in view. Everything else is a glance away.",
                img: { src: "../assets/product-metrics-dashboard/inspiration-of-a-cockpit.jpg", alt: "A photograph of an aircraft cockpit, used as the layout reference for the dashboard", w: 1252, h: 834 }
              },
              principle: { tag: "Principle 01", title: "Mission criticality", body: "The numbers a leader must act on come first and stay in view." }
            },
            {
              method: { tag: "Method 02", title: "Ideation sketches", body: "Worked out what mattered most and where it should sit, on paper, before any screen design started." },
              fig: {
                id: "3.2", title: "Translating automotive dashboard into product dashboard",
                text: "Early sketches worked out what mattered and where it should live, before any pixels.",
                img: { src: "../assets/product-metrics-dashboard/ideation-sketches.jpg", alt: "Hand-drawn ideation sketches mapping out the dashboard's information hierarchy", w: 2500, h: 1875 }
              },
              principle: { tag: "Principle 02", title: "Scalability", body: "The same layout works for every product, with up to 7 relevant metrics each." }
            },
            {
              method: { tag: "Method 03", title: "Threshold and colors", body: "Set a threshold on each metric and color-coded how severe the performance is, in basic traffic-light colors, also inspired by the aviation cockpit." },
              /* Recreated from the "Products requiring attention" donut in the dashboard prototype. */
              dial: {
                id: "3.3", title: "Products requiring attention",
                text: "Hover over, focus or tap a color to see its share and the threshold behind it.",
                heading: "Products requiring attention",
                segments: [
                  { label: "At risk",  zone: "red",   count: 2, attention: true, rule: "Success score below 50%." },
                  { label: "On watch", zone: "amber", count: 2, attention: true, rule: "Score 50\u201369%, or declining for two periods in a row." },
                  { label: "Good",     zone: "green", count: 1, rule: "Score 70% or higher." }
                ]
              },
              principle: { tag: "Principle 03", title: "Clear vision", body: "One glance shows what is healthy, what is at risk and what needs action now." }
            }
          ]
        }
      ]
    },

    /* ── SHEET 04 · The design ────────────────────────────────────────── */
    {
      nav: "The design",
      label: "The design",
      heading: "Status at a glance. Investigation one click away.",
      blocks: [
        {
          type: "productCard", id: "4.1", title: "One product card, live",
          alt: "An animated product card for FinHome. Its three metrics, total unique users, active users and total hits, fall below their targets one after another, turning from green to amber to red, while the status badge changes from Good to On watch to At risk and the on-target count drops from 3 of 3 to 0 of 3.",
          card: {
            name: "FinHome",
            /* Each metric's own path, one value per step. Color comes from the
               threshold: green at or above target, amber within 10%, red below. */
            metrics: [
              { label: "Total Unique Users", target: 350, steps: [372, 366, 355, 338, 322, 296, 234] },
              { label: "Active Users",       target: 800, steps: [846, 812, 790, 742, 700, 640, 512] },
              { label: "Total Hits",         target: 90, unit: "%", steps: [96, 89, 84, 80, 76, 73, 71] }
            ]
          },
          notes: [
            { at: "edge", label: "Status edge: health before you read a word" },
            { at: "name", label: "One card per product" },
            { at: "badge", label: "Status badge, set by thresholds" },
            { at: "ontarget", label: "Metrics on target, up to 7 per product" },
            { at: "label", metric: 2, label: "Same metric names across the org" },
            { at: "current", metric: 0, label: "Live value, via APIs and connectors" },
            { at: "target", metric: 0, label: "Target, set by the team" },
            { at: "dot", metric: 1, label: "Traffic-light signal" },
            { at: "details", label: "Drill down for detail" },
            { at: "favorite", label: "Pin to favorites" }
          ]
        },
        { type: "subhead", text: "Triage indicator." },
        {
          type: "figures", wide: true,
          items: [
            {
              id: "4.2", title: "Threshold-based priority, chronology, status and color",
              text: "Thresholds drive the color automatically, so a product's status reads at a glance, with no manual formatting and no stale numbers.",
              img: { src: "../assets/product-metrics-dashboard/how-auto-population-color-code-works.gif", alt: "An animation showing dashboard metrics being auto-populated and color-coded against a threshold", w: 1605, h: 570 }, maxw: 620
            }
          ]
        },
        { type: "subhead", text: "Aesthetic personalization." },
        {
          type: "figures", wide: true,
          items: [
            {
              id: "4.3", title: "Light in the darkness",
              text: "Any number on the dashboard expands into the detail behind it \u2014 the two-second answer to \u201Cwhy is this red?\u201D",
              img: { src: "../assets/product-metrics-dashboard/metrics-drill-down.gif", alt: "An animation showing a metric expanding to reveal its underlying detail", w: 1759, h: 1077 }, maxw: 620
            }
          ]
        }
      ]
    },

    /* ── SHEET 05 · Decisions ─────────────────────────────────────────── */
    {
      nav: "Decisions",
      label: "Decisions",
      heading: "Key customer values.",
      blocks: [
        {
          type: "decisions", wide: true,
          items: [
            { title: "From chaos to order",
              chose: "Built a single dashboard every leader checks, with the same metrics defined the same way across every product.",
              insteadOf: "Letting each product keep its own report format",
              because: "Different formats were the whole problem: leaders couldn\u2019t compare products or trust that a number meant the same thing twice." },
            { title: "Abstract to dependable",
              chose: "Tied color directly to a threshold, so status updates itself the moment a number changes.",
              insteadOf: "A person manually marking rows as healthy or at-risk",
              because: "Manual flags are exactly the hand-built process we were trying to remove, and they go stale the moment someone forgets to update them." },
            { title: "From curiosity to detailed investigation",
              chose: "Kept the top view short and let anyone open a number to see its detail underneath.",
              insteadOf: "Showing every underlying metric all at once",
              because: "A wall of numbers is what a monthly report already was. The goal was an answer in two seconds, not a bigger report." }
          ]
        }
      ]
    },

    /* ── SHEET 06 · Results ───────────────────────────────────────────── */
    {
      nav: "Results",
      label: "Results",
      heading: "What changed, for three audiences.",
      blocks: [
        {
          type: "results", wide: true,
          items: [
            { segment: "User",         stat: "10 hrs",     line: "Saved every month, per manager. No more building decks by hand." },
            { segment: "Business",     stat: "One dashboard", line: "Every team reports with the same metrics, defined the same way, in the same place." },
            { segment: "Organization", stat: "One truth",     line: "One source of truth for the whole org, with the same numbers for everyone." }
          ]
        },
        { type: "fieldNote", text: "This is the key that connects our organization to an intuitive experience.", cite: "Senior project manager" }
      ]
    },

    /* ── SHEET 07 · Reflection ────────────────────────────────────────── */
    {
      nav: "Reflection",
      label: "Reflection",
      heading: "What I took from it.",
      blocks: [
        {
          type: "reflection",
          principle: "A leader doesn\u2019t need more data. They need visibility into the problem, the friction, the issues and the tickets. Clear visibility promises opportunities for increased efficiency.",
          next: [
            "Run a formal competitor analysis of other executive dashboards to validate the cockpit direction further.",
            "Add predictive flags, so a metric trending toward trouble shows up before it turns red.",
            "Write onboarding guidance so new leaders read the dashboard the same way from day one."
          ],
          nextSheet: { label: "Stance: one sheet, folded into a seat", href: "origami-chair.html" }
        }
      ]
    }
  ]
};
