/* Project data: BMW Workspace Redesign (SCADPro x BMW Group)
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js).
   The previous content is kept in data/bmw.legacy.js.

   Who did what, everywhere on the page: we designed it (research to final design,
   prototype and physical scale models) and delivered the final design, the BOM and
   the logistics plan. BMW is building it, at its own expense, from that BOM and plan.

   Positions (callouts and GradientPlan markers) are x / y as a percentage of the
   image. Callouts also take `dir` (n, ne, e, se, s, sw, w, nw). Adjust them here
   without touching the renderer.

   Under NDA (shown only as "Under NDA", never as figures): budget, floor area,
   each tier's budget / contract level / features, construction completion date.
   Don't mention a budget figure or the training center at Plant Spartanburg
   (a different building). */
window.CASE_STUDY = {
  __file: "bmw.js",
  layout: "sketchbook",
  name: "BMW Workspace Redesign",
  logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
  back: { label: "All work", href: "../index.html#work" },

  sheets: [

    /* ── SHEET 01 · Title block ───────────────────────────────────────── */
    {
      type: "titleBlock",
      nav: "Title block",
      label: "Title block",
      headline: "The office as a machine for collaboration.",
      sub: "BMW\u2019s own idea, \u2018The Ultimate Driving Machine\u2019, applied to a workspace: an office built to make people cross paths, not just hold desks.",
      labels: { tools: "Note" },
      cells: {
        project: "BMW Workspace Redesign",
        client: "BMW Group, via SCADPro",
        role: "Industrial Design UX Intern, the sole industrial designer",
        team: "20-person cross-disciplinary studio: interactive design, graphic design, UX, industrial design",
        dates: "Jan 2024 \u2013 Apr 2024",
        tools: "Design delivered \u00B7 physical build by BMW \u00B7 under NDA",
        status: "Design delivered \u00B7 Physical workspace under construction by BMW.",
        site: "One floor of the BMW IT Research Center (ITRC), Greenville, SC",
        nda: "Budget \u00B7 floor area \u00B7 tier budgets, contract levels and features \u00B7 construction completion date"
      },
      stat: {
        type: "funnel",
        label: "From research to a build direction",
        stages: [
          { value: "6",  label: "Interviews" },
          { value: "8",  label: "Pain points" },
          { value: "10", label: "Space types" },
          { value: "3",  label: "Concepts" },
          { value: "1",  label: "Build direction" }
        ]
      },
      hero: {
        id: "1",
        title: "The redesigned BMW workspace",
        fineOnly: true,
        img: { src: "../assets/BMW/web/hero-poster.webp", alt: "Opening view of the redesigned BMW workspace", w: 773, h: 430 },
        loop: "../assets/BMW/web/hero.webp"
      }
    },

    /* ── SHEET 02 · What we found ─────────────────────────────────────── */
    {
      nav: "What we found",
      label: "What we found",
      heading: "An office people had stopped coming back to.",
      text: "After COVID, people stopped coming back to the office. Engagement, productivity and innovation had all dropped.",
      blocks: [
        {
          type: "note", title: "The building",
          text: "One floor of the BMW IT Research Center (ITRC), Greenville, SC: BMW Group\u2019s IT hub for the Americas, founded 2004. The 84,000 sq ft building was the first on the CU-ICAR campus (2005).[^1][^2][^3]"
        },
        {
          type: "sources", title: "Sources",
          items: [
            { n: 1, text: "BMW Group, Tech Offices: Greenville", url: "https://www.bmwgroup.com/en/innovation/innovation-network/tech-offices/greenville.html" },
            { n: 2, text: "BMW Group Careers, Location Spartanburg", url: "https://www.bmwgroup.jobs/us/en/locations/location-spartanburg.html" },
            { n: 3, text: "Center for Automotive Research, Dr. Joachim Taiber", url: "https://www.cargroup.org/person/dr-joachim-taiber/" }
          ]
        },
        {
          type: "methods", title: "Methods",
          items: [
            { title: "Employee interviews", body: "6 interviews with BMW employees, done with the UX researchers." },
            { title: "On-site observation", body: "Observation inside the existing office, with the UX researchers, noting how the space was really used." }
          ]
        },
        {
          type: "findings", title: "Eight pain points",
          items: [
            { title: "Hybrid-work infrastructure",
              answeredBy: "4 Custom modular furniture \u00B7 9 One-on-one focus rooms" },
            { title: "Acoustics", body: "Loud AC enables noise isolation but hinders proximate conversation.",
              answeredBy: "9 One-on-one focus rooms \u00B7 the focus gradient (Sheet 04)" },
            { title: "Break-time culture", body: "Employees lack communal eating spaces, and the coffee area is uninviting and unsupported.",
              answeredBy: "3 BMW-iconic cafeteria and communal eating \u00B7 8 Snack bar / storage + recharge" },
            { title: "Guest wayfinding",
              answeredBy: "5 Strategic wayfinding and spatial design \u00B7 7 Entry showcase" },
            { title: "Informal gathering spaces",
              answeredBy: "1 Modular meeting areas and pods \u00B7 10 Open collab space" },
            { title: "Dark spaces, no colour", body: "The spaces throughout the office feel dark, with an overall lack of color.",
              answeredBy: "2 Swing-style window seating" },
            { title: "No BMW or team branding", body: "The space lacks BMW and departmental branding.",
              answeredBy: "3 BMW-iconic cafeteria and communal eating \u00B7 7 Entry showcase" },
            { title: "No space to test new tech",
              answeredBy: "6 Innovation lab and VR spatial environment" }
          ]
        },
        {
          type: "pinnedNotes", title: "Raw notes from the site visit",
          cite: "On-site notes, kept in the team\u2019s own words",
          items: [
            { text: "The windows provide natural light and adjustable blinds for light control.", tone: "keep" },
            { text: "The spaces throughout the office feel dark." },
            { text: "Desks should be adaptable yet personalized." },
            { text: "The space lacks BMW and departmental branding." },
            { text: "Employees lack communal eating spaces." },
            { text: "Uninviting, unsupported coffee area." },
            { text: "Loud AC enables noise isolation but hinders proximate conversation." },
            { text: "There is an overall lack of color in the office space." }
          ]
        },
        {
          type: "beforeAfter", wide: true,
          id: "2.1",
          caption: "The old interior, and the redesign. Drag, or use the arrow keys, to compare.",
          beforeLabel: "Old interior", afterLabel: "Redesign",
          before: { poster: "../assets/BMW/web/before.webp", loop: "../assets/BMW/web/before.webp", alt: "The old office interior: rows of grey cubicle desks under exposed ducts and fluorescent lights", w: 1200, h: 750 },
          after:  { poster: "../assets/BMW/web/after-redesign.webp",  loop: "../assets/BMW/web/after-redesign.webp",  alt: "The redesigned workspace from above: people working at white desks on a cork floor, a team table on a terrazzo circle, hanging swing seats, display shelves and folding glass partitions", w: 1200, h: 750 }
        }
      ]
    },

    /* ── SHEET 03 · How we got there ──────────────────────────────────── */
    {
      nav: "How we got there",
      label: "How we got there",
      heading: "Three steps from interviews to a mission.",
      blocks: [
        { type: "flowLine", label: "Process", steps: ["Journey mapping", "Research affinitizing", "Mission statement"] },
        {
          type: "methods",
          items: [
            { tag: "Step 01", title: "Journey mapping", body: "Mapped how employees moved through and experienced the existing space: where energy gathered, and where it died." },
            { tag: "Step 02", title: "Research affinitizing", body: "Grouped stakeholder and customer voices into insight clusters, so patterns rose out of the noise." },
            { tag: "Step 03", title: "Mission statement", body: "Distilled the research into a mission statement that framed every design decision after it." }
          ]
        },
        {
          type: "strip", title: "Process photos",
          items: [
            { src: "../assets/BMW/web/strip-journey-mapping.webp", alt: "Journey map of an employee\u2019s day in the office, with pain points and wishes", w: 862, h: 440, caption: "Journey mapping" },
            { src: "../assets/BMW/web/strip-affinitizing.webp", alt: "Affinity board of sticky notes grouped into insight clusters", w: 782, h: 440, caption: "Research affinitizing" },
            { src: "../assets/BMW/web/strip-stakeholder-thoughts.webp", alt: "Sticky notes of customer and stakeholder thoughts from the site visit", w: 844, h: 440, caption: "Stakeholder thoughts" },
            { src: "../assets/BMW/web/strip-brainstorming.webp", alt: "The team brainstorming around a table of sketches", w: 587, h: 440, caption: "Brainstorming with the team" },
            { src: "../assets/BMW/web/strip-sketch-innovation-lab.webp", alt: "Hand sketches of the innovation lab", w: 335, h: 440, caption: "Innovation lab sketches" },
            { src: "../assets/BMW/web/strip-ideation-sketches.webp", alt: "Concept ideation sketches", w: 330, h: 440, caption: "Concept ideation" },
            { src: "../assets/BMW/web/strip-mission-statement.webp", alt: "The mission statement board", w: 837, h: 440, caption: "Mission statement" }
          ]
        }
      ]
    },

    /* ── SHEET 04 · The focus gradient ────────────────────────────────── */
    {
      nav: "The focus gradient",
      label: "The focus gradient",
      heading: "Where you sit decides how much noise reaches you.",
      text: "High-energy zones near the entry, high-focus zones deeper in the floor plan. Where you sit decides how much noise reaches you.",
      blocks: [
        {
          type: "gradientPlan", wide: true,
          id: "4.1",
          title: "The overall floor plan, from the entry (right) to the back of the floor (left)",
          img: { src: "../assets/BMW/web/floorplan.webp", alt: "Colour floor plan of the workspace: one-on-one meeting rooms and desk clusters on the left, an open collaboration space in the middle, the innovation lab, snack bar and entry showcase on the right", w: 1600, h: 1044 },
          entry: "right",
          energyLabel: "High energy", focusLabel: "High focus",
          /* the drawn floor, as % of the image: the wash covers only this box */
          area: { x: 7, y: 27, w: 83, h: 56 },
          entryMark: { x: 71.5, y: 74, label: "Entry" },
          /* The 9 zones as labelled on the plan. `type` = the Sheet 05 space-type number (badge on the marker). */
          markers: [
            { x: 15.5, y: 48, label: "One-on-one meeting rooms", zone: "Private workspace", type: "9", typeName: "One-on-one focus rooms" },
            { x: 28,   y: 52, label: "Desk clusters", zone: "Private workspace" },
            { x: 30,   y: 72, label: "Storage + recharge", zone: "Recreational space", type: "8", typeName: "Snack bar / storage + recharge" },
            { x: 42,   y: 36, label: "Interactive work areas", zone: "Collaboration space" },
            { x: 44,   y: 72, label: "Meeting room", zone: "Collaboration space", type: "1", typeName: "Modular meeting areas and pods" },
            { x: 49.5, y: 52, label: "Open collab space", zone: "Collaboration space", type: "10", typeName: "Open collab space" },
            { x: 54,   y: 74, label: "Snack bar", zone: "Recreational space", type: "8", typeName: "Snack bar / storage + recharge" },
            { x: 63,   y: 76, label: "Entry showcase", zone: "Recreational space", type: "7", typeName: "Entry showcase" },
            { x: 65,   y: 44, label: "Innovation lab", zone: "Innovation lab", type: "6", typeName: "Innovation lab and VR spatial environment" }
          ],
          note: "Custom modular furniture (4) runs through every zone."
        }
      ]
    },

    /* ── SHEET 05 · Ten space types ───────────────────────────────────── */
    {
      nav: "Ten space types",
      label: "Ten space types",
      heading: "Ten space types, each answering a pain point.",
      blocks: [
        {
          type: "findings",
          items: [
            { title: "Modular meeting areas and pods", body: "Flexible collaboration zones that reconfigure to the moment.",
              answers: "5 Informal gathering spaces" },
            { title: "Swing-style window seating", body: "Biophilic, ergonomic seating that pulls people toward natural light.",
              answers: "6 Dark spaces, no colour" },
            { title: "BMW-iconic cafeteria and communal eating", body: "A brand-integrated social and casual space.",
              answers: "3 Break-time culture \u00B7 7 No BMW or team branding" },
            { title: "Custom modular furniture", body: "Adaptable to varied work modes across the day.",
              answers: "1 Hybrid-work infrastructure" },
            { title: "Strategic wayfinding and spatial design", body: "Encourages spontaneous conversation and idea-sharing by design, not by accident.",
              answers: "4 Guest wayfinding" },
            { title: "Innovation lab and VR spatial environment", body: "An immersive VR / spatial environment where teams test new tech hands-on.",
              answers: "8 No space to test new tech" },
            { title: "Entry showcase",
              answers: "4 Guest wayfinding \u00B7 7 No BMW or team branding" },
            { title: "Snack bar / storage + recharge",
              answers: "3 Break-time culture" },
            { title: "One-on-one focus rooms",
              answers: "1 Hybrid-work infrastructure \u00B7 2 Acoustics" },
            { title: "Open collab space",
              answers: "5 Informal gathering spaces" }
          ]
        },
        {
          type: "figures", wide: true,
          items: [
            {
              id: "5.1", title: "Modular meeting areas and pods",
              img: { src: "../assets/BMW/web/model-2.webp", alt: "Scale model: desk clusters, a row of glass focus booths, a branded mural and a wood slat divider", w: 1400, h: 933 },
              callouts: [
                { x: 52, y: 52, dir: "n", label: "Modular desk clusters" },
                { x: 80, y: 40, dir: "e", len: 26, label: "Glass phone and focus booths" },
                { x: 64, y: 20, dir: "n", len: 26, label: "Mural: \u201CShhh! Creative juices flowing\u201D" },
                { x: 40, y: 62, dir: "s", label: "Wood slat divider" }
              ]
            },
            {
              id: "5.2", title: "Swing-style window seating",
              img: { src: "../assets/BMW/web/model-3.webp", alt: "Scale model: swing seats along the window wall, a triangular collaboration table with planters and folding glass partitions", w: 1400, h: 933 },
              callouts: [
                { x: 11, y: 42, dir: "ne", label: "Swing seats along the windows" },
                { x: 34, y: 64, dir: "s", label: "Triangular collaboration table with planters" },
                { x: 40, y: 34, dir: "n", label: "Folding glass partitions" }
              ]
            },
            {
              id: "5.3", title: "BMW-iconic cafeteria and communal eating",
              img: { src: "../assets/BMW/web/model-4.webp", alt: "Scale model from above: a terrazzo cafeteria with a long table and hexagonal wall panels, beside a collaboration table on cork flooring", w: 1400, h: 1050 },
              callouts: [
                { x: 25, y: 56, dir: "s", label: "Terrazzo cafeteria floor and communal table" },
                { x: 5, y: 33, dir: "e", label: "Hexagonal wall panels" },
                { x: 68, y: 46, dir: "n", label: "Collaboration table with planters" },
                { x: 56, y: 72, dir: "e", label: "Folding glass partitions" }
              ]
            },
            {
              id: "5.4", title: "Custom modular furniture",
              img: { src: "../assets/BMW/web/model-1.webp", alt: "Scale model overview: booths, desk clusters, a mural reading Crafting our legacy, the collaboration area and the cafeteria", w: 1400, h: 933 },
              callouts: [
                { x: 26, y: 30, dir: "n", label: "Mural: \u201CCrafting our legacy / Dream / Create / Connect\u201D" },
                { x: 27, y: 46, dir: "w", label: "Modular desks" },
                { x: 48, y: 50, dir: "s", label: "Collaboration table" }
              ]
            },
            {
              id: "5.5", title: "Strategic wayfinding and spatial design",
              img: { src: "../assets/BMW/web/render-wayfinding.webp", alt: "Render: a branded mural reading Shhh! Creative juices flowing beside a row of glass focus booths", w: 754, h: 399 },
              callouts: [
                { x: 22, y: 40, dir: "n", label: "Branded mural marks the quiet zone" },
                { x: 62, y: 45, dir: "n", label: "Glass focus booths" }
              ]
            },
            {
              id: "5.6", title: "Cafeteria space, floor plan",
              img: { src: "../assets/BMW/web/floorplan-cafeteria.webp", alt: "Floor plan of the cafeteria space", w: 929, h: 499 }
            },
            {
              id: "5.7", title: "Guest and visitor interaction space, floor plan",
              img: { src: "../assets/BMW/web/floorplan-guest.webp", alt: "Floor plan of the guest and visitor interaction space", w: 930, h: 497 }
            },
            {
              id: "5.8", title: "The prototyping process: validating flow and sightlines at human scale",
              img: { src: "../assets/BMW/web/model-process.webp", alt: "Building the physical scale models of the workspace", w: 1400, h: 788 }
            }
          ]
        }
      ]
    },

    /* ── SHEET 06 · Three tiers, one direction ────────────────────────── */
    {
      nav: "Three tiers",
      label: "Three tiers, one direction",
      heading: "Three tiers, one direction.",
      text: "I presented 3 concepts to senior designers, engineers, directors and VPs, each scoped to a different budget and manufacturing-contract tier.",
      blocks: [
        {
          type: "tierCompare", wide: true,
          selected: 0, stamp: "Selected", foldLabel: "Elements folded in",
          tiers: [
            { id: "A", name: "Top tier" },
            { id: "B", name: "Concept B", note: "Elements folded into A at BMW\u2019s request" },
            { id: "C", name: "Concept C", note: "Elements folded into A at BMW\u2019s request" }
          ],
          foot: "Budget, contract level and features: under NDA"
        },
        {
          type: "decisions", wide: true,
          items: [
            { title: "Window-adjacent swing seating with natural light",
              chose: "Pull workspaces toward the existing light, with swing seating by the windows and the greenery outside that employees already went to at lunch.",
              insteadOf: "More artificial lighting",
              because: "It answers \u201Cthe spaces feel dark\u201D while building on \u201Cthe windows provide natural light\u201D. More lights would have added cost and ignored the daylight and view the building already had." },
            { title: "BMW-iconic cafeteria + communal eating space",
              chose: "One brand-integrated cafeteria that is also the communal eating space.",
              insteadOf: "Separate branding and social spaces",
              because: "It resolves \u201Clacks BMW and departmental branding\u201D and \u201Cemployees lack communal eating spaces\u201D in a single move. Two separate spaces would have doubled the footprint and diluted both." },
            { title: "Modular arena for cross-team collisions by design",
              chose: "A shared modular arena that invites other teams and organizations in for spontaneous cross-team brainstorming.",
              insteadOf: "A self-contained space per team",
              because: "Different teams physically overlap in a shared arena, which raises the odds of unplanned idea collisions." }
          ]
        }
      ]
    },

    /* ── SHEET 07 · Outcome + reflection ──────────────────────────────── */
    {
      nav: "Outcome",
      label: "Outcome + reflection",
      heading: "Designed by us, being built by BMW.",
      text: "BMW loved the concept, chose the top-tier direction, and is constructing the physical workspace at its own expense from the BOM and logistics plan we delivered.",
      blocks: [
        { type: "deliverables", title: "What we delivered", items: ["Final design", "BOM", "Logistics plan", "Prototype", "Physical models"] },
        {
          type: "results", wide: true,
          items: [
            { segment: "Selected", line: "Top-tier concept, with elements of the other two folded in" },
            { segment: "Physical build", line: "BMW is constructing the physical workspace from our delivered design, BOM and logistics plan" },
            { segment: "Handover", line: "BOM and logistics plan delivered" }
          ]
        },
        {
          type: "reflection",
          principle: "The real work wasn\u2019t arranging furniture. It was engineering where people would naturally bump into each other, and where they\u2019d be left alone to think. Noise, light and distance became design materials as much as any physical object in the room.",
          nextLabel: "Key learnings",
          next: [
            "Matching individual needs and style increases productivity of a company.",
            "Turning documented research pain points directly into a buildable spatial program kept the concept honest all the way into delivery."
          ]
        },
        {
          type: "strip", title: "The team",
          items: [
            { src: "../assets/BMW/web/team-complete.webp", alt: "The full SCADpro × BMW studio team, about 20 people in matching BMW SCADpro shirts, standing in front of a BMW SUV under live oaks", w: 1000, h: 750, caption: "The full studio team, SCADpro × BMW" }
          ]
        },
        {
          type: "reflection",
          principle: "",
          nextSheet: { label: "FP&A Design System", href: "design-system-comment-panel.html" }
        }
      ]
    }
  ]
};
