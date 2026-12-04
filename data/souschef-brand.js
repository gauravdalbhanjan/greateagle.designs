/* Project data: Keep the speed. Fix the rest. (the SousChef product line, from research to a business model)
   ONE case study. It replaces the separate research page (data/fast-food-research.js, now a redirect) and the old brand page.
   Previous versions are kept as data/souschef-brand.legacy.js, data/souschef-brand.legacy-v1.js and data/fast-food-research.legacy.js.
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js + assets/sketchbook-extra.js).
   The magazine pages (alt text, "Read as text") live in data/souschef-magazine.js and must load first.

   STORY: Hook "Keep the speed. Fix the rest."  Bridge: fast food wins on ease and loses on care and trust.
   Foundation: the 2023 team study mapped what works, what hurts, and what people want, need and desire. Each product answers part of that map.

   PRIVACY: participants are only ever referred to by code (G1, G2, S1, R1). Quotes are lightly edited for spelling only.
   The working files (assets/fast-food-research/source/) are never linked or deployed.
   CLAIMS: the two kiosks are "pitch concepts designed for Amazon Go + Rivian and Tesla". Nothing here says they were presented to, approved by, or made with those companies.
   Sources [S1] to [S5] are numbered in order of first appearance and listed in full at the end.
   Callout positions are x / y as a percentage of the image, plus `dir` (n, ne, e, se, s, sw, w, nw) and `len` in px. */
(function () {
  var A = "../assets/souschef-brand/";
  var F = "../assets/fast-food-research/";
  var MARK = A + "souschef-mark.svg";
  var ALT_MARK = "The SousChef mark: a chef in a toque, face lifted, giving the chef\u2019s kiss, in light amber on portfolio orange";
  var MAG = window.SOUSCHEF_MAG || { pages: [], printedTotal: 54, credits: [] };

  var SRC = {
    1: { n: 1, text: "Technomic via Investopedia: kiosk order size at quick-service and fast-casual restaurants.", url: "https://www.investopedia.com/why-ordering-food-at-a-kiosk-can-be-smooth-easy-and-more-expensive-than-you-realize-11716597" },
    2: { n: 2, text: "BMJ, 2013: calorie underestimation at fast-food restaurants.", url: "https://www.bmj.com/content/346/bmj.f2907" },
    3: { n: 3, text: "Self-perceived cooking skills in emerging adulthood: a longitudinal study.", url: "https://pubmed.ncbi.nlm.nih.gov/29525525/" },
    4: { n: 4, text: "Colour constancy across the life span (PLOS ONE).", url: "https://pubmed.ncbi.nlm.nih.gov/23667689" },
    5: { n: 5, text: "Food colour and trichromatic vision.", url: "https://pubmed.ncbi.nlm.nih.gov/27841327/" }
  };

  /* answers for the wheel: which product answers which part of the map */
  var K1 = { label: "Kiosk concept 1", href: "#sheet-05" }, K2 = { label: "Kiosk concept 2", href: "#sheet-05" },
      CH = { label: "Chef device", href: "#sheet-05" }, LT = { label: "SousChef Lite", href: "#sheet-05" };

  window.CASE_STUDY = {
    __file: "souschef-brand.js",
    layout: "sketchbook",
    name: "Keep the speed. Fix the rest.",
    logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
    back: { label: "All work", href: "../index.html#work" },
    sheets: [

      /* ── SHEET 01 · The pitch ─────────────────────────────────────────── */
      {
        type: "titleBlock",
        nav: "The pitch",
        label: "The pitch",
        headline: "Keep the speed. Fix the rest.",
        sub: "Fast food wins because it\u2019s easy and close by. It loses on care and trust. So I designed a product line that keeps the ease and adds what\u2019s missing.",
        labels: { client: "Type", role: "Role" },
        cells: {
          project: "SousChef product line",
          client: "Personal product line",
          role: "Dec 2026 \u00B7 Automated kiosk concepts: Amazon Go + Rivian, Tesla\n2026 \u00B7 SousChef Lite app, brand values and logo (solo)\n2023 \u00B7 Chef countertop device (industrial designer + mechanical engineer, team of 4)\nJan \u2013 Apr 2023 \u00B7 Research, SCAD team: interviews, observation, cultural probes, the framework, magazine layout and writing",
          status: "LIVE"
        },
        blocks: [
          {
            type: "spectrum", id: "1", wide: true,
            title: "The product line on one axis, from fast food made better to cooking made easy",
            ends: [
              { label: "On the go \u00B7 done for you", sub: "Fast food, made better" },
              { label: "At home \u00B7 you cook", sub: "Cooking, made easy" }
            ],
            items: [
              { name: "Kiosk concept 1: Amazon Go + Rivian", status: "CONCEPT",
                img: { src: A + "web/kiosk-concept-1-render.webp", alt: "Kiosk concept 1: an automated pick-and-go food kiosk on a Rivian van", w: 1600, h: 693 },
                text: "Pick-and-go food on wheels: palm-scan checkout and sealed bento boxes." },
              { name: "Kiosk concept 2: Tesla", status: "CONCEPT",
                img: { src: A + "web/kiosk-concept-2-render.webp", alt: "Kiosk concept 2: a cyber kiosk inspired by the Tesla Cybercab", w: 1600, h: 716 },
                text: "The same pick-and-go system as a cyber kiosk, inspired by the Cybercab." },
              { name: "Chef countertop device", status: "PROTOTYPE", href: "sous-chef-device.html",
                img: { src: "../assets/sous-chef/web/sous-chef-physical-product-prototype-heroshot.webp", alt: "The Chef countertop device prototype", w: 1600, h: 1200 },
                text: "Hands-free guidance on the counter. You cook; it guides." },
              { name: "SousChef Lite app", status: "LIVE", href: "sous-chef-device.html",
                img: { src: "../assets/sous-chef/2026/menu-ask.webp", alt: "The SousChef Lite app home screen with Ask Sous Chef", w: 780, h: 1688, pos: "top" },
                text: "Pantry-first and private, with every safety number sourced." }
            ],
            brand: { logo: MARK, text: "One brand runs along the whole line: the chef\u2019s kiss." }
          },
          { type: "foot", lines: ["Left to right: the kiosks keep fast food\u2019s ease and fix its trust; the device and the app make cooking at home as easy as ordering out."] }
        ]
      },

      /* ── SHEET 02 · What fast food gets right ─────────────────────────── */
      {
        nav: "What it gets right",
        label: "What fast food gets right",
        heading: "What fast food gets right.",
        text: "Speed, convenience, comfort and nostalgia. People want food that\u2019s easy and close by.",
        blocks: [
          {
            type: "stat", items: [
              { value: "8 of 10", label: "people ordered at the kiosk, not the counter. Self-serve is already normal." }
            ],
            footnote: "McDonald\u2019s, Montgomery St, Savannah. One hour of observation."
          },
          { type: "text", text: "Kiosk orders can run higher than counter orders: about 8% at quick-service and 15% at fast-casual restaurants (Technomic).[^1]" },
          { type: "fieldNote", text: "I rely on fast food because I can't cook daily.", cite: "G1, sensory kit" },
          { type: "sources", title: "Source", items: [SRC[1]] }
        ]
      },

      /* ── SHEET 03 · Where it fails ────────────────────────────────────── */
      {
        nav: "Where it fails",
        label: "Where it fails",
        heading: "Where it fails.",
        text: "Care and trust are missing, and people who can\u2019t cook have nowhere else to turn.",
        blocks: [
          {
            type: "evidence", wide: true, note: "Quotes lightly edited for spelling.",
            groups: [
              { title: "No care",
                quotes: [
                  { text: "There is not any humanization or some wow factor.", code: "G1" },
                  { text: "\u2026designed to make it feel less comfortable\u2026 pick up the food and get out.", code: "G1", where: "on the seating" }
                ],
                facts: ["No seating for people waiting.", "Staff couldn\u2019t hear drive-thru orders.", "A person with a disability struggled with the door and the ramp."] },
              { title: "No trust",
                quotes: [
                  { text: "\u2026a joke\u2026 even if they mention it, it's not true.", code: "G1", where: "on nutrition labels" },
                  { text: "Quantity should match the amount we are paying.", code: "G2" }
                ],
                source: "Adults underestimated the calories in their fast-food meal by 175 on average, teens by 259 (BMJ, 2013).[^2]" },
              { title: "Can\u2019t cook",
                quotes: [{ text: "I don't have to think what to cook.", code: "G1" }],
                source: "Only about a quarter of 18\u201323-year-olds rated their cooking skills as very adequate, and good cooking skills at that age predicted a better diet 10 years later.[^3]" }
            ]
          },
          { type: "sources", title: "Sources", items: [SRC[2], SRC[3]] }
        ]
      },

      /* ── SHEET 04 · The brief (FrameworkWheel) ────────────────────────── */
      {
        nav: "The brief",
        label: "What people want, need and desire",
        heading: "What people want, need and desire.",
        text: "In 2023 our team study mapped what works, what hurts, and what people want, need and desire. Tap a part of the wheel to see which product answers it.",
        blocks: [
          {
            type: "frameworkWheel", wide: true, id: "4.1",
            label: "Framework wheel: I want, I need and I desire around It is, around I feel satisfied",
            caption: "The framework wheel from the 2023 magazine.",
            groups: { want: "I want", need: "I need", desire: "I desire" },
            groupOrder: ["want", "need", "desire"],
            answersLabel: "Answered by",
            center: { label: "I feel satisfied", text: "When the experience is pleasing, delicious and convenient, people leave satisfied." },
            how: [
              "**Outer ring:** what people **want**, **need** and **desire**.",
              "**Middle ring:** what the experience **is**: pleasing, delicious, convenient.",
              "**Centre:** how they feel when it adds up: **satisfied**."
            ],
            outer: [
              { id: "friendly", group: "want", kicker: "I want \u00B7 outer ring", fs: 10.5, label: "friendly environment", text: "Clean, well-lit and inviting, with comfortable seating and a welcoming atmosphere.", answers: [] },
              { id: "personal", group: "want", kicker: "I want \u00B7 outer ring", label: "personalisation", text: "Customers can customise an order to suit their preferences and dietary needs.", answers: [CH] },
              { id: "service", group: "want", kicker: "I want \u00B7 outer ring", label: "good service", text: "Friendly, efficient ordering, accurate orders and prompt, courteous communication.", answers: [CH] },
              { id: "nostalgia", group: "want", kicker: "I want \u00B7 outer ring", label: "nostalgia", text: "An emotional connection to brands and menu items from childhood.", answers: [] },
              { id: "efficiency", group: "need", kicker: "I need \u00B7 outer ring", label: "efficiency", text: "Speed of ordering and of service, through kiosks, mobile ordering or streamlined staff processes.", answers: [K1, K2] },
              { id: "clean", group: "need", kicker: "I need \u00B7 outer ring", label: "cleanliness", text: "Hygiene in the kitchen, dining areas and restrooms, which also protects food safety.", answers: [K1] },
              { id: "access", group: "need", kicker: "I need \u00B7 outer ring", label: "accessibility", text: "Access to the place and its menu for people of different physical or cognitive abilities.", answers: [K2] },
              { id: "afford", group: "need", kicker: "I need \u00B7 outer ring", label: "affordability", text: "Price and perceived value for money, including deals and loyalty programmes.", answers: [LT] },
              { id: "quality", group: "desire", kicker: "I desire \u00B7 outer ring", label: "quality of food", text: "High-quality ingredients, fresh and flavourful items, prepared with care.", answers: [K1] },
              { id: "nutrition", group: "desire", kicker: "I desire \u00B7 outer ring", label: "nutrition", text: "Healthier options, lower in calories, fat and sodium.", answers: [K1, LT] },
              { id: "variety", group: "desire", kicker: "I desire \u00B7 outer ring", label: "variety", text: "A diverse range of menu items, including vegetarian and vegan options.", answers: [LT] },
              { id: "consistency", group: "desire", kicker: "I desire \u00B7 outer ring", label: "consistency", text: "The same quality and taste, across locations and over time.", answers: [K1, K2] }
            ],
            inner: [
              { id: "pleasing", kicker: "It is \u00B7 middle ring", label: "pleasing", text: "The sensory appeal of the food and the place: how it looks, smells and feels.", note: "It adds up from the wants, needs and desires around it." },
              { id: "delicious", kicker: "It is \u00B7 middle ring", label: "delicious", text: "The taste and flavour of the food, and the ability to customise it.", note: "It adds up from the wants, needs and desires around it." },
              { id: "convenient", kicker: "It is \u00B7 middle ring", label: "convenient", text: "Speed and efficiency: readily available, easy to reach and quick to pay.", note: "It adds up from the wants, needs and desires around it." }
            ]
          },
          { type: "mono", lines: ["Built with Lextant\u2019s research framework and training."] },
          { type: "callout", text: "This became the brief for every product that follows." }
        ]
      },

      /* ── SHEET 05 · The product line (SIGNATURE) ──────────────────────── */
      {
        nav: "The product line",
        label: "The product line",
        heading: "Four products and one brand, each answering part of the map.",
        text: "On the go with automated kiosks. At home with the Chef device and the SousChef Lite app. One set of values and one logo tie them together.",
        blocks: [
          {
            type: "productLine", wide: true,
            rows: [
              { title: "On the go", cards: [
                { name: "Automated food kiosk, concept 1: Amazon Go + Rivian", status: "CONCEPT", when: "Dec 2026",
                  img: { src: A + "web/kiosk-concept-1-render.webp", w: 1600, h: 693, ratio: "2 / 1", pos: "0% 50%",
                    alt: "A pitch concept render: a dark blue van-shaped automated kiosk on a city plaza, with an open hatch showing meals in lit compartments, a palm-scan reader and a queue of customers." },
                  text: "A mobile, automated pick-and-go kiosk. Pay with a palm scan, pick your meal directly, and walk away with a sealed bento-style box with flight-meal-inspired portions.",
                  answers: ["efficiency", "consistency", "quality", "cleanliness", "nutrition"],
                  note: "Trust fix: sealed boxes with honest portions." },
                { name: "Automated food kiosk, concept 2: Tesla", status: "CONCEPT", when: "Dec 2026",
                  img: { src: A + "web/kiosk-concept-2-render.webp", w: 1600, h: 716, ratio: "2 / 1", pos: "100% 50%",
                    alt: "A pitch concept render: a silver, enclosed, driverless van-shaped kiosk with a solar awning over a serving hatch and a robot handing out a box, at dusk." },
                  text: "The same pick-and-go system as a cyber kiosk, inspired by the Cybercab.",
                  answers: ["efficiency", "accessibility", "consistency"] }
              ] },
              { title: "At home", cards: [
                { name: "Chef countertop device", status: "PROTOTYPE", when: "2023 \u00B7 piloted with 25 people",
                  img: { src: "../assets/sous-chef/web/sous-chef-physical-product-prototype-heroshot.webp", w: 1600, h: 1200,
                    alt: "The Chef countertop device prototype: a cream cylindrical base holding an upright screen with recipe tiles, beside a brass-coloured stand." },
                  text: "Hands-free guidance on the counter: projector, magnetic base, a stand that tilts up to 125\u00B0.",
                  answers: ["good service", "personalisation"],
                  note: "Fixes the missing care.",
                  link: { label: "The Chef device", href: "sous-chef-device.html" } },
                { name: "SousChef Lite app", status: "LIVE", when: "2026",
                  img: { src: "../assets/sous-chef/2026/tablet-browse.webp", w: 1536, h: 1152,
                    alt: "SousChef Lite on a tablet: All recipes, 3,090 recipes with the best pantry match first, filters for time, protein, category, cuisine and allergies, and a grid of recipe cards." },
                  text: "Pantry-first and private. 3,090 recipes, and every safety number comes from a source.",
                  answers: ["affordability", "nutrition", "variety"],
                  note: "Fixes the missing trust.",
                  link: { label: "SousChef Lite", href: "sous-chef-device.html" } }
              ] }
            ],
            brand: {
              title: "Brand",
              values: { title: "Values", items: ["Recognisable", "Care", "Warm", "Calm", "Honest", "Easy"] },
              logo: { title: "Logo: the chef\u2019s-kiss mark", status: "LIVE", src: MARK, alt: ALT_MARK, link: { label: "Values and the mark", href: "#sheet-07" } }
            },
            lineage: "Our 2023 team named four opportunities: mobile kiosks, personalised codes, contactless ordering and healthy menus. The 2026 kiosk takes all four forward: a mobile kiosk on a vehicle, palm-scan checkout, pick-and-go, and bento portions."
          }
        ]
      },

      /* ── SHEET 06 · Business model ────────────────────────────────────── */
      {
        nav: "Business model",
        label: "Business model",
        heading: "How the line could earn.",
        text: "No invented numbers. These are the directions I would test first.",
        blocks: [
          {
            type: "bizModel", label: "Directions, not projections",
            rows: [
              { k: "Kiosks", model: "B2B",
                direction: "Combine a checkout technology partner with a vehicle partner, as in the Amazon Go + Rivian and Tesla pitch concepts. Place them at campuses, offices and events. Revenue per meal, with no counter staff and sealed, consistent portions." },
              { k: "Chef device", model: "Hardware sale", direction: "SousChef Pro as the upgrade." },
              { k: "SousChef Lite to Pro", model: "Free, then paid",
                direction: "A free app brings people in. Pro features are locked, with an early-signup form that measures demand before anything is built." },
              { k: "Brand", model: "One brand", direction: "One recognisable brand, from the street to the kitchen." }
            ],
            line: "Same brief, same brand, two places people eat."
          }
        ]
      },

      /* ── SHEET 07 · Values, logo and proof ────────────────────────────── */
      {
        nav: "Values and proof",
        label: "Values, logo and proof",
        heading: "One mark, six values, and the proof.",
        text: "Recognisable \u00B7 Care \u00B7 Warm \u00B7 Calm \u00B7 Honest \u00B7 Easy.",
        blocks: [
          { type: "subhead", label: "How the mark evolved", text: "Six versions, from a placeholder to a two-colour mark." },
          { type: "text", text: "Every change answered a problem I could see or measure: what the research asked for, a trademark risk, a failed contrast check, or a mark that wouldn\u2019t hold up at 32 px." },
          { type: "fieldNote", text: "Our hands can cook beautiful meals, but only if we know how. That knowing is a chef\u2019s Midas touch on a dish: the chef\u2019s kiss. That is the story behind the mark.", cite: "The idea behind the logo" },
          {
            type: "strip", title: "The six versions, left to right",
            items: [
              { src: A + "evolution/v0-cloche.webp", alt: "Version 0: an amber serving cloche on a dark square, the first app icon", w: 480, h: 480, caption: "v0 \u00B7 Cloche placeholder" },
              { src: A + "evolution/v1-ideation-full.webp", alt: "Version 1: the initial ideation, a yellow chef giving the chef\u2019s kiss on a red field, with the name Sous Chef set underneath", w: 600, h: 647, caption: "v1 \u00B7 The gesture is found" },
              { src: A + "evolution/v2-tomato.webp", alt: "Version 2: a cream chef on tomato red, with tan shading and a soft shadow", w: 480, h: 480, caption: "v2 \u00B7 Tomato and cream" },
              { src: A + "evolution/v3a-exact-amber.webp", alt: "Version 3a: the chef in exact SousChef amber on portfolio orange; the figure blends into the field", w: 480, h: 480, caption: "v3a \u00B7 Exact amber (rejected)" },
              { src: A + "evolution/v3-light-amber.webp", alt: "Version 3: a light amber chef on portfolio orange, with two deeper ambers for shading", w: 480, h: 480, caption: "v3 \u00B7 Light amber, four colours" },
              { src: A + "evolution/v4-final.webp", alt: "Version 4: the final mark, a light amber chef on portfolio orange in two colours, drawn with seam lines", w: 480, h: 480, caption: "v4 \u00B7 Two colours (final)" }
            ]
          },
          {
            type: "revisions", wide: true, caption: "How the mark evolved: what each version was, what replaced it, and why",
            items: [
              { rev: "v0", was: "An amber serving cloche on a dark square", now: "A chef giving the chef\u2019s kiss", why: "A dish cover didn\u2019t connect with what SousChef does. Cooking is in the hands: a chef\u2019s **Midas touch** on a dish, the chef\u2019s kiss. So the mark became a person and a gesture, not a piece of tableware." },
              { rev: "v1", was: "Bright yellow on red, with the name set underneath", now: "Tomato and cream, no lettering", why: "Red and yellow read as a fast-food brand, the habit SousChef replaces. The name couldn\u2019t be read at icon size, so the gesture carries it." },
              { rev: "v2", was: "Tomato field, cream figure, tan shading", now: "The maker\u2019s orange and the product\u2019s amber", why: "The mark should join my portfolio colour (#FF2A00) and the app\u2019s amber (#F59E0B), so the brand matches the product people use." },
              { rev: "v3a", was: "The figure in exact SousChef amber", now: "A lighter amber figure (#FFE7A3)", why: "Exact amber on orange is **1.75 : 1** and the chef disappears. Light amber is **3.08 : 1**, which passes WCAG AA for graphics." },
              { rev: "v3", was: "Four colours: shading, a soft shadow, a cape", now: "**Two colours**, drawn with seam lines", why: "Shading blurs at 32 px and can\u2019t be printed, embroidered or stamped. Orange seam lines separate the arm, back and collar, so two colours are enough." }
            ]
          },
          { type: "callout", text: "What stayed the same through every version: one gesture, the chef\u2019s kiss, and no lettering inside the mark." },
          {
            type: "figures", wide: true,
            items: [
              { id: "7.1", title: "Construction of the mark", maxw: 460, img: { src: MARK, alt: ALT_MARK, w: 512, h: 512 },
                downloads: [
                  { label: "Download SVG", href: A + "souschef-mark.svg" },
                  { label: "Download PNG, 1024 px", href: A + "souschef-mark-1024.png" }
                ],
                callouts: [
                  { x: 46, y: 9, dir: "nw", len: 38, label: "**Toque**: one silhouette, with a single fold crease cut in orange." },
                  { x: 60, y: 27, dir: "ne", len: 40, label: "**Profile**: face lifted, a closed happy eye, lips puckered for the kiss." },
                  { x: 85, y: 21, dir: "ne", len: 30, label: "**Chef\u2019s kiss hand**: fingers open, flung up from the lips." },
                  { x: 62, y: 58, dir: "e", len: 50, label: "**Raised arm**: carries the eye from the face to the hand." },
                  { x: 51, y: 38, dir: "w", len: 46, label: "**Collar**: a clean orange gap separates the neck from the coat." },
                  { x: 33, y: 73, dir: "w", len: 40, label: "**Buttons**: three tilted ovals, cut out in the background orange." },
                  { x: 13, y: 70, dir: "n", len: 36, label: "**Seams, not shading**: orange stroke lines separate the arm and back, so two colours are enough." }
                ] }
            ]
          },
          {
            type: "quoteGroups", note: "Quotes lightly edited for spelling.",
            groups: [
              { title: "Why warm colours", items: [
                { text: "Colours that pop out, like yellow and red, are visible from far\u2026 Red is the last colour you lose.", code: "G1" },
                { text: "\u2026are not attractive.", code: "G1", where: "on fast-food dining rooms: colours chosen so people eat and leave" },
                { text: "Even colour can engage the human eyes.", code: "G2" }
              ] }
            ]
          },
          { type: "text", text: "As the eye\u2019s lens yellows with age, it filters short-wavelength (blue) light most, so warm colours hold up better.[^4] In food images, brighter red goes with higher arousal.[^5]" },
          { type: "callout", text: "So the field is warm and seen from far, the figure is a person (care), and the colours invite you to stay, the opposite of \u201Ceat and leave\u201D." },
          {
            type: "swatches", title: "Palette: two colours",
            items: [
              { label: "Portfolio orange", hex: "#FF2A00", color: "#FF2A00" },
              { label: "Light SousChef amber", hex: "#FFE7A3", color: "#FFE7A3" }
            ],
            note: "Orange from my portfolio, amber from the SousChef app: the maker\u2019s colour and the product\u2019s colour. Two colours only, so it works for print, embroidery, packaging and stamps."
          },
          {
            type: "rows", title: "Contrast",
            items: [
              { k: "Light amber on orange", v: "3.08 : 1. Passes WCAG AA for graphics (3 : 1). The whole figure." },
              { k: "Why not pure SousChef amber", v: "#F59E0B on #FF2A00 is only 1.75 : 1, so the chef would disappear. The figure uses the lighter amber instead." }
            ]
          },
          { type: "subhead", label: "Small sizes", text: "The same vector at real icon sizes." },
          { type: "iconSizes", sizes: [96, 60, 40, 32], src: MARK, alt: "The SousChef mark",
            note: "At 32 px, the size of a browser tab, the toque, the profile and the open hand still read as one silhouette, with no shading to lose." },

          { type: "subhead", label: "Proof", text: "From concept to execution." },
          {
            type: "proofLine", label: "From concept to execution",
            items: [
              { stamp: "RESEARCHED", when: "2023", text: "Team study, published as a magazine" },
              { stamp: "PROTOTYPED", when: "2023", text: "Chef device, 25-person pilot" },
              { stamp: "SHIPPED", kind: "live", when: "2026", text: "SousChef Lite and the logo" },
              { stamp: "CONCEPTED", kind: "concept", when: "Dec 2026", text: "Two kiosk pitches" }
            ]
          },
          { type: "text", text: "We published the 2023 study as a magazine. Pages 41\u201348 show where it led." },
          {
            type: "magazine", wide: true,
            label: "The Ideal Fast Food Experience, the magazine, 54 pages",
            storageKey: "souschef-product-line",
            pageBase: F + "pages/", thumbBase: F + "pages/",
            pdf: F + "fast-food-magazine.pdf",
            pageW: 1236, pageH: 1600, printedTotal: MAG.printedTotal,
            pages: MAG.pages, credits: MAG.credits
          },
          {
            type: "sources", all: true, title: "Sources, in order of first appearance",
            items: [SRC[1], SRC[2], SRC[3], SRC[4], SRC[5]]
          },
          {
            type: "reflection",
            principle: "Studying the habit a product has to replace told me more than studying the product would have. People don\u2019t need more recipes. They need the ease of fast food, with the care it leaves out.",
            actions: [
              { label: "SousChef Lite", href: "sous-chef-device.html", arrow: "\u2192" },
              { label: "The Chef device", href: "sous-chef-device.html", arrow: "\u2192" }
            ],
            nextSheet: { label: "SousChef Lite", href: "sous-chef-device.html" }
          }
        ]
      }
    ]
  };
})();
