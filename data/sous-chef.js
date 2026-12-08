/* Project data: SousChef Lite
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js).
   The previous content is kept in data/sous-chef.legacy.js.
   Only facts from that file, the case-study copy and the product itself are used. */
window.CASE_STUDY = {
  __file: "sous-chef.js",
  layout: "sketchbook",
  name: "SousChef Lite",
  logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
  back: { label: "All work", href: "../index.html#work" },

  sheets: [

    /* ── SHEET 01 · Where it started (2023) ───────────────────────────── */
    {
      type: "titleBlock",
      nav: "Where it started",
      label: "Where it started (2023)",
      headline: "I built the AI, then turned it off.",
      sub: "SousChef Lite: a private, pantry-first cooking companion. No sign-up, nothing stored on a server, and every safety number comes from a source, not a guess.",
      labels: { tools: "Status", team: "Drawing no." },
      stamp: "tools",
      cells: {
        project: "SousChef Lite",
        client: "Personal / team product",
        role: "2023: industrial designer and mechanical engineer (team of 4). 2026: solo designer and engineer.",
        dates: "2023 \u2192 2026",
        tools: "LIVE",
        team: "SC_2026_11_V1"
      },
      blocks: [
        { type: "text", text: "A countertop device, prototyped and piloted with 25 people. The idea that survived: **select what you can cook, don\u2019t search.**" },
        { type: "reflection", actions: [{ label: "Try SousChef Lite \u2014 no account needed", href: "https://souschef.greateagledesigns.com/", external: true }] },
        {
          type: "figures", wide: true,
          items: [
            { id: "1.1", title: "Orthographic views of the 2023 countertop device",
              img: { src: "../assets/sous-chef/web/sous-chef-orthographic-projection-view.webp", alt: "Orthographic views of the countertop device: a front view with the screen up and a side view, and a top view, drawn on white.", w: 1600, h: 900 },
              callouts: [
                { x: 28, y: 79, dir: "ne", len: 46, label: "**Projector**: the interactive projector sits in the rolled body." },
                { x: 28, y: 87.5, dir: "se", len: 36, label: "**Magnetic charging base**." },
                { x: 69.5, y: 62, dir: "w", len: 60, label: "**Pop-out stand**: tilts up to 125\u00B0." }
              ] },
            { id: "1.2", title: "3D model and technical drawing, all dimensions in inches",
              img: { src: "../assets/sous-chef/web/sous-chef-3D-model_and-technical-drawing.webp", alt: "A 3D model of the device in a CAD viewport next to a dimensioned technical drawing: bottom plan, front and side elevations, and A-A and C-C sections.", w: 1600, h: 900 },
              callouts: [
                { x: 51.5, y: 58, dir: "sw", len: 40, label: "**Projector**, seen in the side elevation." },
                { x: 89.5, y: 40, dir: "sw", len: 50, label: "**Pop-out stand**, shown in the A-A section." }
              ] }
          ]
        },
        {
          type: "strip", wide: true, title: "Drawings",
          items: [
            { src: "../assets/sous-chef/web/sous-chef-sketches-and-mood-board.webp", alt: "Hand sketches of the countertop device alongside a kitchen mood board.", w: 1600, h: 457, caption: "Sketches and mood board" },
            { src: "../assets/sous-chef/web/sous-chef-storyboard.webp", alt: "Storyboard of a cook using the countertop device while preparing a meal.", w: 1600, h: 900, caption: "Storyboard" },
            { src: "../assets/sous-chef/web/physical-product-prototype-making.webp", alt: "Building the physical prototype of the device by hand.", w: 1600, h: 900, caption: "Prototype build" },
            { src: "../assets/sous-chef/web/sous-chef-physical-product-prototype-heroshot.webp", alt: "The finished physical prototype of the Sous Chef countertop device.", w: 1600, h: 1200, caption: "Prototype hero shot" },
            { src: "../assets/sous-chef/web/physical-product-ui.webp", alt: "The 2023 device\u2019s on-screen interface.", w: 1236, h: 1620, caption: "Device UI, 1 of 3" },
            { src: "../assets/sous-chef/web/physical-product-ui-1.webp", alt: "The 2023 device\u2019s on-screen interface, second view.", w: 1269, h: 1620, caption: "Device UI, 2 of 3" },
            { src: "../assets/sous-chef/web/physical-product-ui-2.webp", alt: "The 2023 device\u2019s on-screen interface in use on a counter.", w: 1236, h: 1620, caption: "Device UI, 3 of 3" }
          ]
        }
      ]
    },

    /* ── SHEET 02 · The problem ───────────────────────────────────────── */
    {
      nav: "The problem",
      label: "The problem",
      heading: "Cooking at home breaks down in six places.",
      text: "**Who for:** students, young professionals and people living away from home who are still learning to cook.",
      blocks: [
        {
          type: "findings",
          items: [
            { title: "Decision fatigue", body: "\u201CWhat should I cook?\u201D" },
            { title: "Guideline confusion", body: "Cookbooks, ads and endless search results." },
            { title: "Ingredient waste", body: "Forgotten items expire unused." },
            { title: "Inefficient shopping", body: "Repeat trips and impulse buys." },
            { title: "Cooking anxiety", body: "Instructions that don\u2019t adapt to the cook." },
            { title: "Trust", body: "AI and web recipes can be {{confidently wrong}} about cooking temperatures, allergens and unsafe methods, and a new cook can\u2019t tell." }
          ]
        },
        { type: "fieldNote", text: "I would love to have this App. Can I get it, please?", cite: "2023 pilot user" }
      ]
    },

    /* ── SHEET 03 · The shift ─────────────────────────────────────────── */
    {
      nav: "The shift",
      label: "The shift",
      heading: "Select what you can cook, instead of searching.",
      text: "The app narrows the choices and the cook makes the call. Every filter it reads from a request shows as a chip you can remove.",
      blocks: [
        {
          type: "pairs", fromLabel: "Before", toLabel: "Now",
          items: [
            { from: "Search a recipe, then check the pantry", to: "Choose from meals your pantry already supports" },
            { from: "Sign up and hand over your data", to: "Tap **Guest access** and cook" }
          ]
        },
        {
          type: "phones",
          items: [
            { id: "3.1", src: "../assets/sous-chef/2026/menu-ask.webp", w: 780, h: 1688, caption: "Menu: ask in plain words, matches ranked by your pantry.",
              alt: "SousChef Menu tab: \u201CWhat are we cooking tonight?\u201D with the request \u201Cquick chicken\u201D as a removable chip, Time, Protein and Category filters, and recipe cards with pantry-match badges." },
            { id: "3.2", src: "../assets/sous-chef/2026/pantry.webp", w: 780, h: 1688, caption: "Pantry: 24 items, 3 running low.",
              alt: "SousChef Pantry tab: 24 items with 3 running low, category tabs, and Add to cart buttons on low items such as bell pepper, cumin and tomato." }
          ]
        }
      ]
    },

    /* ── SHEET 04 · What I removed (SIGNATURE: RevisionTable) ─────────── */
    {
      nav: "What I removed",
      label: "What I removed",
      heading: "The strongest decisions were the things I removed.",
      text: "The on-device model was pinned and guarded, but too slow on real devices. Turning it off made the core job, \u201Cwhat can I cook now?\u201D, instant. The code is kept for Pro.",
      blocks: [
        {
          type: "revisions", wide: true, caption: "Revisions: what was there, what replaced it, and why",
          items: [
            { rev: "A", was: "Supabase login + cloud database", now: "Device-only IndexedDB", why: "Privacy, $0 storage" },
            { rev: "B", was: "On-device AI (WebLLM, Gemma 3 1B / Qwen2.5 1.5B)", now: "Built, measured, **switched off**", why: "~3 tokens/s, 2\u20134 min per recipe, 600\u2013900 MB download" },
            { rev: "C", was: "AI-written steps", now: "Rule-based step parser, temperatures from code", why: "Instant, testable" },
            { rev: "D", was: "Stock-photo APIs via a server function", now: "Keyless Wikimedia Commons, then an illustration", why: "No keys, no server" },
            { rev: "E", was: "Links to recipe and photo sites", now: "Text-only credits", why: "Credit, don\u2019t redirect" },
            { rev: "F", was: "Google Fonts + embedded form iframes", now: "Bundled fonts + native forms", why: "Privacy; CSP with no frames" },
            { rev: "G", was: "Expiry-based pantry warnings", now: "Quantity-based warnings", why: "Matches how people actually run out" }
          ],
          stat: {
            from: { value: "600\u2013900", unit: "MB model", amount: 750 },
            to:   { value: "0.93", unit: "MB app shell", amount: 0.93 },
            caption: "Drawn to scale, using the middle of the model range"
          }
        }
      ]
    },

    /* ── SHEET 05 · How it works (wiring schematic) ───────────────────── */
    {
      nav: "How it works",
      label: "How it works",
      heading: "No server. The browser does everything.",
      text: "SousChef is a static site. Its \u201CAPI\u201D is a module inside the browser, and data goes to IndexedDB, so there is nothing to breach, scale or pay for. Tap any box for what it does, its rule and its test.",
      blocks: [
        {
          type: "schematic", wide: true,
          data: {
            id: "5.1",
            caption: "Wiring schematic. Everything inside the dashed line runs on your device. The red lines are the only data that leaves it.",
            views: [{ id: "flow", label: "Data flow" }, { id: "leaves", label: "What leaves your device" }, { id: "ship", label: "How it ships" }],
            start: "guardrails",
            device: { label: "YOUR DEVICE", note: "Nothing inside this line leaves your device unless a red line shows it." },
            rows: [
              { nodes: ["you", "screens"] },
              { wire: "requests down, results back up" },
              { nodes: ["guardrails"], band: true },
              { wire: "" },
              { nodes: ["api"] },
              { wire: "" },
              { nodes: ["match", "steps", "images", "ocr"] },
              { wire: "pantry \u2192 Match" },
              { nodes: ["storage", "excel"] }
            ],
            outside: [
              { id: "commons", label: "up to 4 words of a dish name" },
              { id: "meteo", label: "location ~1 km, only if allowed" },
              { id: "forms", label: "only on submit, no cookies" },
              { id: "vercel", label: "page counts" }
            ],
            ship: {
              chain: ["github", "ci", "hosts", "browser"],
              build: ["wikibooks", "build", "recipes"],
              parked: ["ai", "pro"]
            },
            nodes: {
              you: { name: "You", sub: "guest access", what: "Uses SousChef Lite with no account.", rule: "\u201CTry SousChef Lite \u2014 no account needed\u201D is the main button; Pro sign-in sits below it.", test: "The app asks once a day, not on every reload." },
              screens: { name: "Screens", sub: "Menu, Pantry, Scan, Routine, Events, Cart, Settings", what: "A floating tab bar on phones; a side rail from 900 px.", rule: "Suggest, don\u2019t decide: every filter read from your request is shown as a chip you can remove." },
              guardrails: { name: "Guardrails", sub: "every result passes through", what: "A layer every result passes through before it reaches a screen.", rule: "The app never says \u201Csafe\u201D. It gives the official temperature and its source.", test: "Guardrails, images, steps, filters, exports and deployment are tested before every release (92 tests)." },
              api: { name: "Local API", sub: "api.js, runs in the browser", what: "The app\u2019s \u201CAPI\u201D is a module inside the browser.", rule: "No server, so there is nothing to breach, scale or pay for.", test: "Cost to run: $0. It is a static site." },
              match: { name: "Match", sub: "pantry scoring, \u226560%", what: "Ranks recipes by what is in your pantry.", rule: "A suggestion needs at least a 60% match, the main protein and 3 or more main ingredients.", test: "Names are reduced the same way on both sides, so \u201Cgreen onions\u201D matches onion but \u201Cpotato starch\u201D stays its own thing." },
              steps: { name: "Steps", sub: "one action per step", what: "Turns recipe text into one action per step, without AI.", rule: "Multi-action blocks are split and abbreviations expanded at build time; broken recipes are dropped.", test: "When a recipe opens, the app adds \u201CYou\u2019ll need\u201D, \u201CDone when\u201D and the safe temperature." },
              images: { name: "Images", sub: "own photo, Commons, illustration", what: "Finds a picture for each recipe in three tiers.", rule: "The recipe\u2019s own photo, then a keyless Wikimedia Commons search, then a local illustration.", test: "Only about 22% of recipes have their own photo." },
              ocr: { name: "Receipt reader", sub: "Tesseract, ~7 MB on first scan", what: "Reads a photo of your receipt on your device.", rule: "Only camera permission is needed; a rule-based parser cleans the lines, then you confirm each item.", test: "Email receipts are locked for Pro." },
              storage: { name: "IndexedDB", sub: "pantry, cart, routines, events, allergies", what: "Stores your kitchen in this browser, on this device.", rule: "No account and no database server.", test: "\u201CErase everything\u201D asks for confirmation." },
              excel: { name: "Excel export / import", sub: "readable sheets + backup sheet", what: "Readable sheets plus a hidden backup sheet that Import uses.", rule: "Imports are size-limited and validated, all-or-nothing.", test: "The export button shows the file size." },

              commons: { name: "Wikimedia Commons", sub: "image search", what: "Image search for recipes without their own photo.", rule: "Receives up to 4 words of a dish name. No API key is needed.", test: "Every result is checked before it shows." },
              meteo: { name: "Open-Meteo", sub: "weather", what: "Weather.", rule: "Location is rounded to about 1 km, and sent only if you allow location." },
              forms: { name: "Google Forms", sub: "feedback, early signup", what: "Receives feedback or an early-signup email.", rule: "Sent only when you submit, with no cookies and no referrer.", test: "The forms are built into the app, not embedded Google iframes." },
              vercel: { name: "Vercel Analytics", sub: "page counts", what: "Page counts.", rule: "Page counts only.", test: "Listed on the in-app Privacy page." },

              github: { name: "GitHub main", what: "Where the app\u2019s code lives.", rule: "Deploys automatically to Vercel and AWS Amplify." },
              ci: { name: "CI", sub: "lint, 92 tests, header-match test", what: "Runs on every push.", rule: "One test fails if the two hosts\u2019 security headers drift apart.", test: "Another fails if the running app can reach the AI code." },
              hosts: { name: "Vercel + AWS Amplify", sub: "same CSP and headers", what: "Two hosts serve the same static files.", rule: "Only the app\u2019s own scripts can run; no inline scripts and no frames.", test: "Plus nosniff, X-Frame-Options DENY, Referrer-Policy and Permissions-Policy." },
              browser: { name: "Browser", sub: "your device, 0.93 MB shell", what: "Receives the app files and runs everything.", rule: "Nothing to host on a server." },
              wikibooks: { name: "Wikibooks cache", sub: "3,074 recipes", what: "The source of 3,074 of the 3,090 recipes. The other 16 are hand-written.", rule: "Recipe1M+, Yummly-28K and RecipeQA were not imported: their licences limit them to research use." },
              build: { name: "build-dataset.mjs", sub: "filters, step parser, cuisine tags", what: "Builds the recipe library offline.", rule: "Drops drinks, alcohol, canning and curing recipes; strips URLs and \u201Csafe\u201D claims.", test: "Runs the step parser and adds cuisine tags." },
              recipes: { name: "recipes + metadata", sub: "~1 MB compressed, loaded lazily", what: "recipes-wikibooks.json and a tiny datasetMeta.json (count 3,090).", rule: "Loaded only when you first add groceries or open Browse all; the home page gets its count without the download." },
              ai: { name: "On-device AI", sub: "WebLLM, never loaded", dashed: true, what: "Built, measured, switched off.", rule: "About 3 tokens/s meant 2\u20134 minutes per recipe on a laptop GPU, plus a 600\u2013900 MB download.", test: "A test fails if the running app can reach the AI code." },
              pro: { name: "Pro on AWS", sub: "accounts, sync, delivery, email receipts", dashed: true, what: "SousChef Pro, early signup.", rule: "Locked features show a lock and an early-signup link, never a half-working version.", test: "Signups measure demand before anything is built." }
            }
          }
        },
        {
          type: "phones",
          items: [
            { id: "5.2", src: "../assets/sous-chef/2026/scan.webp", w: 780, h: 1688, caption: "Scan: the receipt is read on the device.",
              alt: "SousChef Scan screen: \u201CTell me what you got\u201D with a Snap or Upload Receipt button and a text box to type groceries. Email receipt is shown as locked." }
          ]
        }
      ]
    },

    /* ── SHEET 06 · Guardrails ────────────────────────────────────────── */
    {
      nav: "Guardrails",
      label: "Guardrails",
      heading: "A cooking assistant that knows its limits.",
      text: "Temperatures, times, allergens and nutrition come from tested code and cited sources, never from free text.[^1]",
      blocks: [
        {
          type: "gauge", id: "6.1", title: "Safe minimum internal temperatures", min: 140, max: 170, step: 5,
          caption: "The official numbers the app shows, added to the step that finishes each protein.",
          marks: [
            { v: 165, labels: ["Poultry"], src: "USDA/FDA" },
            { v: 160, labels: ["Ground meat"], src: "USDA/FDA" },
            { v: 145, labels: ["Whole cuts, then rest", "Fish"], src: "USDA/FDA" }
          ]
        },
        {
          type: "cards", cols: 2,
          items: [
            { title: "Scope", summary: "It only talks about cooking.", list: ["Fixed refusal: \u201CI can only help with cooking and recipes. Try different keywords.\u201D", "Health questions get a fixed medical note.", "English only."] },
            { title: "Blocked methods", summary: "Some things it won\u2019t teach.", body: "Each gets fixed text plus an official source.", list: ["Home canning", "Curing, including jerky and biltong", "Raw fish", "Fermented meat or fish", "Raw egg, meat or dough"] },
            { title: "Allergies", summary: "When in doubt, hide it.", body: "If a recipe\u2019s ingredients can\u2019t be fully checked, it is hidden, with the note: \u201CSome recipes are hidden because their ingredients couldn\u2019t be fully checked.\u201D" },
            { title: "Nutrition", summary: "Estimates, labelled as estimates.[^2]", body: "Figures come from a 64-item USDA FoodData Central table. Fallbacks are explicit: \u201C~0 kcal\u201D, \u201Cno USDA data\u201D, \u201Ccan\u2019t be weighed\u201D." },
            { title: "Images", summary: "Every photo is checked before it shows.", body: "HTTPS and approved hosts only; no credentials, ports, SVG, data: or javascript: URLs. Commons results showing people, portraits, scans or drawings are rejected, and cached results are re-checked." }
          ]
        },
        { type: "callout", text: "The app never says \u201Csafe\u201D. It gives the official number and its source." },
        {
          type: "cards", cols: 2,
          items: [
            { title: "Privacy", summary: "Your kitchen never leaves your device.", list: ["No account. Guest access is the main button.", "Pantry, receipts, allergies and plans stay in IndexedDB on the device.", "Export and import to Excel, and \u201CErase everything\u201D with a confirmation step."] },
            { title: "Security", summary: "Secure by construction, not by policy.", list: ["A content security policy: only the app\u2019s own scripts run, with no inline scripts and no frames.", "No secrets: there are no API keys in the app.", "Imports are validated, all-or-nothing.", "92 tests, run on every push."] }
          ]
        },
        {
          type: "phones",
          items: [
            { id: "6.2", src: "../assets/sous-chef/2026/recipe.webp", w: 780, h: 1688, caption: "Recipe: each ingredient with its pantry badge and estimated nutrition.",
              alt: "Recipe page for Steak and Pepper Stir-Fry: each ingredient with a food icon, amount, in-pantry or staple badge and estimated kcal, protein, carbs and fat, with a Start cooking button." },
            { id: "6.3", src: "../assets/sous-chef/2026/cook.webp", w: 780, h: 1688, caption: "Cook mode: one action per step.",
              alt: "Cook mode, step 1 of 7: a step timer, action icon tiles for season and rest, ingredient chips with amounts, and Back and Next step buttons." },
            { id: "6.4", src: "../assets/sous-chef/2026/privacy.webp", w: 780, h: 1688, caption: "The in-app Privacy page lists what leaves the device.",
              alt: "SousChef Privacy page explaining there are no accounts, data is saved in the browser on the device, and a \u201CWhat leaves your device\u201D list." }
          ]
        },
        {
          type: "sources",
          items: [
            { n: 1, text: "USDA/FDA safe minimum internal temperatures. Only FDA and USDA references link out from the app, labelled \u201C\u2197 external\u201D." },
            { n: 2, text: "USDA FoodData Central, a 64-item table used for the nutrition estimates." }
          ]
        }
      ]
    },

    /* ── SHEET 07 · Lite → Pro ────────────────────────────────────────── */
    {
      nav: "Lite \u2192 Pro",
      label: "Lite \u2192 Pro",
      heading: "Free to cook. Pro when it earns it.",
      blocks: [
        {
          type: "columns", wide: true,
          cols: [
            { name: "SousChef Lite", badge: "Free, live", items: ["Scan", "Pantry", "Ask Sous Chef", "3,090 recipes", "Cook mode", "Routines", "Events", "Cart", "Excel export"] },
            { name: "SousChef Pro", badge: "Early signup, locked in the app", locked: true, items: ["Personal AI agent", "Delivery checkout", "Email receipts", "Accounts + sync"] }
          ],
          line: "Locked features show a lock and an early-signup link, never a half-working version."
        },
        {
          type: "phones",
          items: [
            { id: "7.1", src: "../assets/sous-chef/2026/cart.webp", w: 780, h: 1688, caption: "Cart: checkout is visibly locked.",
              alt: "Shopping cart listing missing items and pantry items to reorder, with a locked \u201CCheckout \u2014 Locked\u201D button labelled Available in SousChef Pro, Early signup." }
          ]
        }
      ]
    },

    /* ── SHEET 08 · Results + reflection ──────────────────────────────── */
    {
      nav: "Results",
      label: "Results + reflection",
      heading: "What it did, what it costs, what I learned.",
      blocks: [
        {
          type: "results", wide: true,
          items: [
            { segment: "2023 pilot, 25 participants", stat: "85%", line: "managed their pantry successfully" },
            { segment: "2023 pilot, 25 participants", stat: "82%", line: "completed tasks" },
            { segment: "2023 pilot, 25 participants", stat: "62%", line: "felt a higher sense of achievement" },
            { segment: "2023 pilot, 25 participants", stat: "70%", line: "felt more organised and in control" },
            { segment: "2023 pilot, 25 participants", stat: "30%", line: "reported less decision fatigue" }
          ]
        },
        { type: "stat", items: [
          { value: "3,090", label: "recipes" }, { value: "0", label: "accounts" }, { value: "92", label: "tests" }, { value: "$0", label: "to run" }
        ], footnote: "2026 app. The pilot above is the 2023 countertop device." },
        {
          type: "rows", title: "Trade-offs",
          items: [
            { k: "No cross-device sync", v: "Device-only means strong privacy and $0 cost. The only way across devices is the Excel export." },
            { k: "~22% have a photo", v: "Only about 22% of recipes have their own photo. The rest use an approximate Commons match or the illustration." },
            { k: "Less flexible search", v: "Rule-based Ask Sous Chef is fast and predictable, but less flexible than AI." },
            { k: "No offline mode yet", v: "There is no service worker yet, so offline use depends on the browser cache." }
          ]
        },
        {
          type: "reflection",
          principle: "My best AI decision was knowing when not to ship it. Guardrails are UX: a clear refusal with a source earns more trust than a confident guess.",
          actions: [{ label: "Try SousChef Lite \u2014 no account needed", href: "https://souschef.greateagledesigns.com/", external: true }],
          nextSheet: { label: "Alexa as a Scalable Customer Assistant", href: "alexa-virtual-assistant.html" }
        }
      ]
    }
  ]
};
