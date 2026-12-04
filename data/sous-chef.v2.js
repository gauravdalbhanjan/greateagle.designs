/* Project data: Sous Chef — Countertop Cooking Companion (v2 DRAFT, 2026 rebuild story)
   To publish: review the FLAG comments, then rename this file to sous-chef.js. */
window.CASE_STUDY = {
  __file: "sous-chef.js",
  name: "Sous Chef",

  sectionOrder: ["hook", "hero", "title", "story3d", "metrics", "snapshot", "problem"],

  hook: {
    label: "The moment we designed against",
    headline: "\u201CWish I had that ingredient\u201D mid-cook &mdash; versus knowing [[what's cookable before you start]]."
  },

  title: {
    headline: "AI Sous Chef Assistant",
    tags: ["UX Research", "UI", "Product Design", "Industrial Design", "Front-end Engineering", "Trust & Safety"],
    client: "Personal / team product &mdash; device concept 2023, app rebuilt end to end in 2026",
    // FLAG: the old line said "physical device shipped". The gallery shows a working prototype. Keep "prototyped" unless units actually shipped.
    result: "From recipe search to pantry-based selection &mdash; a countertop device prototyped in 2023, and a private, device-only web app rebuilt in 2026 where [[code, not the model, owns every safety number]]"
  },

  hero: { img: "../assets/sous-chef/hero-shot-product.jpg", alt: "Sous Chef countertop device \u2014 hero shot", demo: "https://souschef-hvj5.vercel.app/" },

  // 2023 pilot numbers (25 participants). Labelled so they aren't read as 2026 app analytics.
  metrics: [
    { num: "85%", label: "Successful pantry management (2023 pilot)" },
    { num: "3,000+", label: "Open-licence recipes matched to your pantry, on the device" },
    { num: "0", label: "Accounts, logins or server databases &mdash; your kitchen stays on your device" }
  ],

  snapshot: {
    "Role": "2023: Industrial Designer & Mechanical Engineer (device). 2026: led the app redesign end to end &mdash; UX, UI, front-end engineering, guardrails, deployment",
    "Team": "2023: Industrial Designer, Mechanical Engineer, UX Designer, Graphic Designer. 2026: solo rebuild",
    "Timeline": "Device concept & pilot 2023 &rarr; full app rebuild 2026 (current version SC_2026_11_V1, \u201CSousChef Lite\u201D)",
    "Scope / Tools": "Figma, physical prototyping, React 19 + Vite, IndexedDB, Tesseract.js OCR, WebLLM (evaluated), USDA FoodData Central, Vercel + AWS Amplify"
  },

  context: "Target users are millennials, students, and migrants living away from home who are still learning to cook &mdash; they get distracted mid-search on their phone and end up spoiling dishes or ordering out. In 2026 a second requirement joined the first: [[a cooking assistant must never be confidently wrong about food safety]].",

  problem: {
    title: "What was breaking down?",
    points: [
      { icon: "target", title: "Decision fatigue", body: "The \u201Cwhat should I cook?\u201D dilemma." },
      { icon: "book", title: "Guideline confusion", body: "Complex instructions, cook-books and distracting internet search results." },
      { icon: "eyeoff", title: "Ingredient wastage", body: "Forgotten items expiring unused." },
      { icon: "tabs", title: "Inefficient shopping", body: "Repeat store trips and impulse purchases." },
      { icon: "moon", title: "Cooking anxiety", body: "Lack of flexible, adaptive instruction &mdash; and no way to tell whether an online or AI recipe is actually safe." }
    ],
    quote: { text: "I would love to have this App. Can I get it, please?", cite: "Pilot user" }
  },

  shift: {
    title: "Flip search to select",
    insight: "Instead of searching for a recipe then checking what's on hand, users [[select directly from meals they can already make]] with their current pantry &mdash; removing the \u201Cwish I had that ingredient\u201D moment entirely.",
    before: "Search a recipe, then check the pantry",
    after: "Select from meals the pantry already supports"
  },

  process: {
    title: "Three research directions",
    steps: [
      { icon: "search", title: "Select options over new search", body: "Variety, dietary preference, allergies, and one-tap access to recipes." },
      { icon: "moon", title: "Distraction-free experience", body: "Mise en place, a step feed with timers, and at-a-glance icon cues so you read less while you cook." },
      { icon: "stack", title: "Pantry support", body: "Receipt scanning, low-stock warnings, \u201Ccheck before using\u201D for items past their shelf life, and a cart." }
    ]
  },

  walkthrough: {
    title: "How it works?",
    portrait: true,
    steps: [
      { title: "Inventory that keeps itself current", body: "Snap a receipt: on-device OCR reads it, a rule parser cleans it, and you confirm each item. Low stock is flagged from quantity, and items past their shelf life get \u201CCheck before using\u201D.", media: { img: "../assets/sous-chef/inventory-tab.jpg", alt: "Inventory tab showing the current pantry" } },
      { title: "A menu ranked by what you can cook now", body: "3,000+ recipes are matched on your device. A recipe only counts if every core protein is in your pantry and at least 60% of ingredients are on hand.", media: { img: "../assets/sous-chef/menu-tab.jpg", alt: "Menu tab ranking meals by ingredients on hand" } },
      { title: "How the algorithm prioritizes suggestions", body: "Pantry match first, then time, protein, cuisine and allergy filters. Ask Chef turns plain requests (\u201Cquick thai, no peanuts\u201D) into removable filter chips you can see.", media: { img: "../assets/sous-chef/how-algorithm-prioritizes-suggestions.jpg", alt: "How the suggestion algorithm prioritizes meals" } },
      { title: "Plan the day around a routine", body: "Breakfast, noon, evening &mdash; the routine tab plans meals ahead so cooking fits your day.", media: { img: "../assets/sous-chef/routine-tab.jpg", alt: "Routine tab planning meals across the day" } },
      { title: "Cook around your events", body: "The events tab ties meals to what's coming up &mdash; parties, guests, or a busy week &mdash; so planning matches real life.", media: { img: "../assets/sous-chef/events-tab.jpg", alt: "Events tab tying meals to upcoming events" } }
    ]
  },

  // Rendered by the existing "Systems contribution" block.
  components: {
    title: "Architecture: [[everything runs in your browser]]",
    lead: "One rule shaped the 2026 rebuild: the app may suggest, but code owns every number, rule, source and link. Each layer below is a separate, tested module.",
    items: [
      "Device store (IndexedDB)",
      "Pantry match engine",
      "Ask Chef \u2192 filter chips",
      "Receipt OCR (self-hosted)",
      "Food-safety guardrails",
      "Allergen & diet rules",
      "USDA nutrition estimates",
      "Source registry",
      "Safe image pipeline",
      "Export / Import (.xlsx)",
      "On-device LLM (parked)"
    ],
    highlight: "Food-safety guardrails",
    lead2: "The only server code is one small image-search function. Security headers (CSP, frame-deny), no secrets in the client, and CI that runs lint, 36 guardrail tests, the build and a secret scan on every push. App shell: 0.93 MB."
  },

  decisions: [
    { icon: "layers", title: "Ranked meal choices", body: "Meals ranked by pantry match, cook time and nutrition &mdash; and a meal only counts if its core protein is actually in the pantry, so \u201C80% match\u201D never means \u201Cmissing the chicken\u201D.", whyNot: "A conventional search box hides the one thing users need most: what they can actually cook right now." },
    { icon: "desk", title: "Device-only: no accounts", body: "I removed login and the cloud database. The pantry, routines and events live in the browser, with Excel export/import as the backup.", whyNot: "A grocery list and allergies are personal data. Accounts added sign-up friction and privacy risk for a single-household tool." },
    { icon: "target", title: "Code owns every safety number", body: "Temperatures come from the FDA table, allergens follow the FDA's 9 major allergens, and nutrition comes from USDA FoodData Central. Recipe steps get \u201CSafety: cook until \u2026 \u00B0F\u201D lines from code. Raw-egg, canning and curing methods are blocked.", whyNot: "Letting a model or a scraped recipe state cooking temperatures means one hallucination can make someone sick." },
    { icon: "rocket", title: "Built on-device AI &mdash; then parked it", body: "I built a fully guarded on-device model (Gemma 3 1B / Qwen 2.5 1.5B via WebGPU, pinned and integrity-checked). On a real laptop GPU one recipe took 2&ndash;4 minutes and a 600&ndash;900 MB download. I switched to 3,000+ open-licence recipes and kept the AI code behind a flag.", whyNot: "Shipping AI because it's impressive would have made the core job &mdash; \u201Cwhat can I cook now?\u201D &mdash; slower and heavier." },
    { icon: "eyeoff", title: "Private receipt scanning", body: "OCR runs on the device, from files hosted on this site (about 7 MB, only on first scan), with a retake prompt when the photo is unreadable.", whyNot: "Cloud OCR is easier, but it sends a photo of what you buy, and where, to a third party." },
    { icon: "headphones", title: "Phone-away step view", body: "Mise en place, a step feed with timers, icon cues for actions, tools, heat and doneness, and fixed kitchen-safety text &mdash; the physical device replaces the screen.", whyNot: "Keeping everything on the phone reintroduces the exact distraction that spoils dishes." },
    { icon: "desk", title: "Physical device housing", body: "Interactive projector, magnetic charging base, and a pop-out stand inclining up to 125\u00B0 &mdash; engineered for counter use, not just screen use.", whyNot: "An app-only product can't survive a wet, cluttered countertop or hands-free cooking." }
  ],

  gallery: [
    { img: "../assets/sous-chef/sous-chef-sketches-and-mood-board.jpg", caption: "Sketches & mood board", wide: true },
    { img: "../assets/sous-chef/sous-chef-storyboard.jpg", caption: "Storyboard" },
    { img: "../assets/sous-chef/sous-chef-orthographic-projection-view.jpg", caption: "Orthographic projection view" },
    { img: "../assets/sous-chef/sous-chef-3D-model_and-technical-drawing.jpg", caption: "3D model & technical drawing" },
    { img: "../assets/sous-chef/physical-product-prototype-making.jpg", caption: "Prototyping the physical device" },
    { img: "../assets/sous-chef/sous-chef-physical-product-prototype-heroshot.jpg", caption: "Physical prototype \u2014 hero shot", wide: true },
    { img: "../assets/sous-chef/physical-product-ui.jpg", caption: "Physical product UI" },
    { img: "../assets/sous-chef/physical-product-ui-1.jpg", caption: "On-device interface" },
    { img: "../assets/sous-chef/physical-product-ui-2.jpg", caption: "On-device interface, in use" }
    // TODO: add 2026 app screenshots — Ask Chef chips, recipe page with Safety line, cook mode cues, Settings/Privacy.
  ],

  impact: [
    { icon: "gauge", segment: "User (2023 pilot)", stat: "62% / 70% / 30%", body: "With 25 pilot participants: 62% higher sense of achievement, 70% felt more organized and in control, 30% less decision fatigue, and 82% task success using the app." },
    { icon: "target", segment: "Trust & safety (2026)", stat: "36 tests", body: "Guardrail tests cover the cases that matter: chicken to 165\u00B0F, allergens hidden, raw egg and canning blocked, injected instructions in receipts, invented sources dropped. Every shown number has a cited source." },
    { icon: "rocket", segment: "Business", stat: "Lite \u2192 Pro", body: "A free SousChef Lite tier is in place. Grocery checkout and email receipts are locked for Pro with an early-signup form, so demand can be measured before building. Longer term: Alexa / Google Home integration and the countertop device." },
    { icon: "stack", segment: "Org / Process", stat: "Repeatable framework", body: "A reusable framework from storyboard to engineering, plus a guardrail pattern (fixed refusals, a source registry, code-owned numbers) that carries over to any AI product." }
  ],

  reflection: {
    principle: "Cooking is nourishment, connection, and comfort. Removing friction (search, distraction, waste) restores the joy of the ritual &mdash; and [[trust is part of that friction]]: a cooking assistant has to be private by default and honest about what it knows.",
    futureTitle: "What's next",
    future: [
      "Test on-device AI on WebGPU phones, and bring it back only if it's fast enough.",
      "A servings stepper and \u201Cfor 8 people\u201D scaling, linked to Events.",
      "Optional accounts in Pro, for family and shared-pantry access.",
      "Gesture interaction on the countertop device."
    ]
  },

  next: { label: "BMW Workspace Redesign", href: "bmw-workspace.html" }
};
