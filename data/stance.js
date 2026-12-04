/* Project data: Stance, sustainable origami chair (concept)
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js).
   The previous page is kept in home/origami-chair.legacy.html.

   Source numbers run 1-9 in order of first appearance. Superscripts are written [^n] in any text and link to the
   strip on the same sheet; the full list is at the end of sheet 07.
   Callout positions are x / y as a percentage of the image, plus `dir` (n, ne, e, se, s, sw, w, nw) and `len` in px. */
(function () {
  var IMG = "../assets/origami-chair/web/";

  /* Every source, once. Sheets pick the ones they cite. */
  var SRC = {
    1: { n: 1, text: "Trading Economics / UN COMTRADE, US imports from China of plastics.", url: "https://tradingeconomics.com/united-states/imports/china/plastics" },
    2: { n: 2, text: "Certified Renewable Polycarbonate brochure (61% CO\u2082 reduction per kg).", url: "https://group.nagase.com/th/plastics/en/wp-content/uploads/2022/08/Certified%20Renewable%20Polycarbonate%20Brochure.pdf" },
    3: { n: 3, text: "EPA, Durable Goods: Product-Specific Data.", url: "https://www.epa.gov/facts-and-figures-about-materials-waste-and-recycling/durable-goods-product-specific-data" },
    4: { n: 4, text: "EPA, National Overview: Facts and Figures on Materials, Wastes and Recycling.", url: "https://www.epa.gov/facts-and-figures-about-materials-waste-and-recycling/national-overview-facts-and-figures-materials" },
    5: { n: 5, text: "Isosorbide, Wikipedia.", url: "https://en.wikipedia.org/wiki/Isosorbide" },
    6: { n: 6, text: "Plant-starch bio-based feedstock, Adhesives & Sealants Industry.", url: "https://www.adhesivesmag.com/articles/98515-exploring-a-high-performance-bio-based-feedstock-for-adhesives-and-sealants" },
    7: { n: 7, text: "DURABIO bio-based polycarbonate, Mitsubishi Chemical.", url: "https://www.m-chemical.co.jp/en/products/departments/mcc/pc/product/1201026_9368.html" },
    8: { n: 8, text: "EPA, Packaging Reduction for Shippers (2019).", url: "https://19january2021snapshot.epa.gov/sites/static/files/2019-07/documents/420f19015.pdf" },
    9: { n: 9, text: "MarketsandMarkets, Bioplastics & Biopolymers Market 2025\u20132030.", url: "https://www.marketsandmarkets.com/PressReleases/biopolymers-bioplastics.asp" }
  };
  function pick() { return Array.prototype.slice.call(arguments).map(function (n) { return SRC[n]; }); }
  var ALL = pick(1, 2, 3, 4, 5, 6, 7, 8, 9);

  window.CASE_STUDY = {
    __file: "stance.js",
    layout: "sketchbook",
    name: "Stance, sustainable origami chair",
    logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
    back: { label: "All work", href: "../index.html#work" },

    sheets: [

      /* ── SHEET 01 · Title block ─────────────────────────────────────── */
      {
        type: "titleBlock",
        nav: "Title block",
        label: "Title block",
        headline: "One sheet, folded into a seat.",
        sub: "De-clutter your space, de-noise your mind.",
        labels: { client: "Type", role: "Disciplines", dates: "Dates", tools: "Status", team: "Note" },
        stamp: "tools",
        cells: {
          project: "Stance, sustainable origami chair",
          client: "Industrial design \u00b7 bio-based polycarbonate",
          role: "Industrial design, material science, manufacturing optimisation, systems thinking",
          dates: "Jul 2025 \u2013 Sep 2025",
          tools: "CONCEPT",
          team: "Impact figures are a projection, not a measured outcome."
        },
        stat: {
          variant: "plain", value: "\u2248 $1.4B", label: "in plastic imports cut",
          sub: "\u2248 8.3% of US plastic imports from China ($16.87B, 2025)[^1] \u00B7 projected"
        },
        stat2: [
          { value: "up to 61%", label: "less CO\u2082 per kg (material)[^2]" },
          { value: "~90%", label: "less offcut waste (by design)" }
        ],
        hero: {
          id: "1", title: "Stance in an exhibition space", fineOnly: true,
          img: { src: "../assets/thumbnails/origami-opening.webp", alt: "A transparent Stance chair on a gallery floor in front of a large framed painting, almost invisible against the room", w: 760, h: 480 },
          loop: "../assets/thumbnails/origami-chair-opening.webp"
        },
        blocks: [
          { type: "sources", items: pick(1, 2) }
        ]
      },

      /* ── SHEET 02 · The problem ─────────────────────────────────────── */
      {
        nav: "The problem",
        label: "The problem",
        heading: "A heavy footprint, and a tiring place to sit.",
        text: "Conventional plastic furniture carries a heavy carbon and waste footprint. The US generated 57.1 million tons of durable-goods waste in 2018, and about half of all municipal waste goes to landfill.[^3][^4]",
        blocks: [
          {
            type: "stat",
            items: [
              { value: "57.1M tons", label: "of US durable-goods waste, 2018[^3]" },
              { value: "~50%", label: "of municipal waste goes to landfill[^4]" }
            ]
          },
          { type: "text", text: "In public spaces, seating can also add stress and cognitive load, which takes the joy out of a weekend outing." },
          { type: "sources", items: pick(3, 4) }
        ]
      },

      /* ── SHEET 03 · The material ────────────────────────────────────── */
      {
        nav: "The material",
        label: "The material",
        heading: "A plastic made from plants, still clear.",
        text: "Stance is made from bio-based polycarbonate. Its main building block, isosorbide, comes from plant starch such as corn.[^5][^6] It stays transparent like conventional polycarbonate, which is what lets the chair disappear into a room.[^7] Local material, less exposure to tariff tensions, and it supports agriculture.",
        blocks: [
          {
            type: "flowLine", label: "From corn to chair",
            steps: ["corn starch", "glucose", "sorbitol", "isosorbide", "bio-polycarbonate sheet", "Stance"]
          },
          { type: "sources", items: pick(5, 6, 7) }
        ]
      },

      /* ── SHEET 04 · The fold (SIGNATURE: FoldDiagram) ───────────────── */
      {
        nav: "The fold",
        label: "The fold",
        heading: "One flat sheet. Three folds.",
        text: "One flat sheet folds into the backrest and legs, with minimal manufacturing complexity and no extra parts.",
        blocks: [
          {
            type: "foldDiagram", wide: true, id: "4",
            title: "Fold logic, schematic: one flat sheet, three folds. Positions and proportions are illustrative.",
            alt: "A flat rectangular sheet with a U-shaped cut near one end. Two mountain folds cross the sheet, one near each end panel, and a short valley fold sits at the base of the cut tab. Red arrows show each fold direction.",
            w: 360, h: 330,
            outline: "M110 30H250V300H110Z",
            cuts: ["M140 80V42H220V80"],
            folds: [
              { n: 1, type: "mountain", x1: 110, y1: 118, x2: 250, y2: 118, bx: 84, by: 118, tx: 262, ty: 123 },
              { n: 2, type: "mountain", x1: 110, y1: 232, x2: 250, y2: 232, bx: 84, by: 232, tx: 262, ty: 237 },
              { n: 3, type: "valley",   x1: 140, y1: 80,  x2: 220, y2: 80,  bx: 84, by: 80,  tx: 262, ty: 85 }
            ],
            arrows: [
              "M180 100C206 106 206 130 180 136",
              "M180 250C206 244 206 220 180 214",
              "M150 68C156 50 204 50 210 68"
            ],
            steps: [
              { n: 1, kind: "Mountain fold", text: "One end panel folds down and back along fold 1 and becomes a leg." },
              { n: 2, kind: "Mountain fold", text: "The other end panel folds down along fold 2 and becomes the second leg." },
              { n: 3, kind: "Valley fold", text: "The cut tab lifts along fold 3 and becomes the backrest." }
            ],
            result: {
              src: IMG + "folded-result.webp", w: 340, h: 272,
              alt: "Render of the folded Stance chair in white: a seat bent down into two legs, with a rounded backrest rising from the back edge",
              caption: "Result: the folded chair (concept render)"
            }
          },
          {
            type: "figures", wide: true,
            items: [
              { id: "4.1", title: "Concept development: folding a single sheet into backrest and legs", maxw: 760,
                img: { src: IMG + "concept-development.webp", alt: "Concept development board: reference chairs, hand sketches of a base sheet and a cut sheet, sketches of the folded seat, translucent renders and a CAD model", w: 1600, h: 900 } },
              { id: "4.2", title: "Orthographic specification: dimensions and fold geometry (feet)", maxw: 760,
                img: { src: IMG + "orthographic-specification.webp", alt: "Orthographic views of the chair, side, front and top, with dimensions of 2.04 ft, 2.46 ft, 1.67 ft, 3.02 ft and 1.87 ft", w: 1600, h: 900 },
                callouts: [
                  { x: 41, y: 24, dir: "ne", len: 40, label: "**Backrest**: lifted from the same sheet." },
                  { x: 22, y: 44.5, dir: "sw", len: 36, label: "**Legs**: the sheet\u2019s ends folded down." },
                  { x: 23.6, y: 31, dir: "nw", len: 40, label: "**Fold line**: seat to front leg." },
                  { x: 41, y: 31, dir: "se", len: 40, label: "**Fold line**: seat to rear leg." }
                ] }
            ]
          }
        ]
      },

      /* ── SHEET 05 · Form + colour ───────────────────────────────────── */
      {
        nav: "Form + colour",
        label: "Form + colour",
        heading: "Quiet in a room, available in a range of tints.",
        text: "Transparent, so it stays visually quiet in offices, libraries and exhibitions.",
        blocks: [
          {
            type: "figures", wide: true,
            items: [
              { id: "5.1", title: "Colours of the chair: bio-polycarbonate in a range of tints, with the chairs stacked in the centre", maxw: 760,
                img: { src: IMG + "colors-of-the-chair.webp", alt: "Seven Stance chairs on a dark stage in cream, white, grey, red, green and gold, with a stack of clear grey chairs in the centre", w: 1600, h: 900 } }
            ]
          },
          {
            type: "swatches", title: "Tints",
            items: [
              { label: "Tint 01", hex: "#D5D5C4", color: "#D5D5C4" },
              { label: "Tint 02", hex: "#BDBFC2", color: "#BDBFC2" },
              { label: "Tint 03", hex: "#4C4C4C", color: "#4C4C4C" },
              { label: "Tint 04", hex: "#8B1E2B", color: "#8B1E2B" },
              { label: "Tint 05", hex: "#4E9A4B", color: "#4E9A4B" },
              { label: "Tint 06", hex: "#C2A55C", color: "#C2A55C" },
              { label: "Tint 07", hex: "#9A9DA1", color: "#9A9DA1" }
            ],
            note: "Approximated from the render."
          }
        ]
      },

      /* ── SHEET 06 · Impact ──────────────────────────────────────────── */
      {
        nav: "Impact",
        label: "Impact",
        heading: "Impact, in separate groups.",
        text: "The material, the design and the market are measured or sourced. The last group is my own projection model, with its assumptions marked.",
        blocks: [
          {
            type: "results", wide: true,
            items: [
              { segment: "A \u00B7 The material", stat: "up to 61%", line: "less CO\u2082 per kg than fossil-based polycarbonate (certified renewable feedstock).[^2]" },
              { segment: "B \u00B7 The design", stat: "~90%", line: "less offcut waste by design: one sheet, no extra parts. It ships flat, so more chairs per truck, fewer trucks and fewer miles.[^8]" },
              { segment: "C \u00B7 The market", stat: "$45B", line: "bioplastics market in 2030, up from $17.6B in 2025.[^9]" }
            ]
          },
          {
            type: "calcSheet", wide: true, title: "D \u00B7 At scale (my projection model)",
            rows: [
              { head: "Imports replaced" },
              { label: "US imports from China of plastics, 2025[^1]", op: "", value: "$16.87B" },
              { label: "Share replaced (headline case)", op: "\u00D7", value: "8.3%" },
              { label: "Plastic imports cut", op: "=", value: "\u2248 $1.4B", result: true },
              { head: "Economic impact" },
              { label: "Plastic imports cut", op: "", value: "\u2248 $1.4B" },
              { label: "Output multiplier", op: "\u00D7", value: "~2.07", assumed: true, note: "Covers suppliers, logistics, materials, farming and wage spending." },
              { label: "Economic impact", op: "=", value: "\u2248 $2.9B", result: true },
              { head: "Direct manufacturing jobs" },
              { label: "Plastic imports cut", op: "", value: "\u2248 $1.4B" },
              { label: "Output per manufacturing job", op: "\u00F7", value: "~$280k", assumed: true },
              { label: "Direct manufacturing jobs", op: "=", value: "\u2248 5,000", result: true }
            ],
            scenarios: {
              title: "Scenarios",
              cols: ["Share replaced", "Plastic imports cut", "Economic impact", "Direct manufacturing jobs"],
              rows: [
                ["1%", "\u2248 $169M", "\u2248 $350M", "\u2248 600"],
                ["5%", "\u2248 $844M", "\u2248 $1.75B", "\u2248 3,000"],
                ["8.3%", "\u2248 $1.4B", "\u2248 $2.9B", "\u2248 5,000"]
              ],
              highlight: 2
            },
            notes: [
              "Jobs count direct manufacturing only. Logistics, material and farming effects are inside the economic-impact figure.",
              "A projection, not a measured outcome. Assumptions are marked.",
              "Jobs = plastic imports cut \u00F7 output per job, so domestic output is taken to replace imports dollar for dollar."
            ]
          },
          {
            type: "columns", wide: true, title: "E \u00B7 Jobs it could create",
            cols: [
              { name: "Direct", badge: "counted", items: ["Sheet extrusion and quality control", "Cutting, forming and finishing", "Manufacturing, tooling and polymer engineers", "Maintenance and robotics technicians", "Flat-pack packing and dispatch"] },
              { name: "Knock-on", badge: "in the $ impact, not counted", marker: "dash", items: ["Corn farming and grain handling", "Biorefinery and resin chemistry", "Trucking and warehousing", "Recycling and regrind", "Design, sales and installation"] }
            ],
            foot: "Mostly near Midwest corn supply and existing plastics plants. Higher automation would mean fewer, more technical plant jobs."
          },
          { type: "sources", items: pick(1, 2, 8, 9) }
        ]
      },

      /* ── SHEET 07 · Reflection ──────────────────────────────────────── */
      {
        nav: "Reflection",
        label: "Reflection",
        heading: "A start, a beginning, a step forward.",
        blocks: [
          {
            type: "reflection",
            principle: "Stance aims to cut carbon emissions, reduce manufacturing complexity, use locally available material, encourage agriculture and create a circular economy. A chair could be a start, a beginning, a step forward.",
            nextSheet: { label: "OPEX Allocation Tool", href: "opex-allocation.html" }
          },
          { type: "sources", all: true, title: "All sources", items: ALL }
        ]
      }
    ]
  };
})();
