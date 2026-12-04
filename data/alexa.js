/* Project data: Alexa as a Scalable Customer Assistant (personal concept)
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js).
   The previous page is kept in home/alexa-virtual-assistant.legacy.html.
   Only facts from that page and assets/Concept_Alexa_Virtual-Cloud-Assistant/architecture/alexa_tiered_architecture.md are used. */
(function () {
  var IMG = "../assets/Concept_Alexa_Virtual-Cloud-Assistant/Images and context/web/";
  var ARCH = "../assets/Concept_Alexa_Virtual-Cloud-Assistant/architecture/alexa_tiered_architecture";

  /* Fig. 4: the physical-tier device, drawn to its one constraint. No dimensions are given in the source, so none are drawn. */
  var DEVICE_SVG =
    '<rect class="fl" x="130" y="16" width="140" height="268" rx="18"/>' +
    '<g class="ln"><circle cx="170" cy="52" r="3.5"/><circle cx="185" cy="52" r="3.5"/><circle cx="200" cy="52" r="3.5"/><circle cx="215" cy="52" r="3.5"/><circle cx="230" cy="52" r="3.5"/></g>' +
    '<circle class="led1" cx="170" cy="104" r="11"/><circle class="led2" cx="230" cy="104" r="11"/>' +
    '<rect class="hd" x="148" y="140" width="104" height="130" rx="8"/>' +
    '<path class="rd sb-draw" pathLength="1" d="M165 52H100"/><circle class="rf" cx="165" cy="52" r="3"/>' +
    '<text x="92" y="57" text-anchor="end">1 SPEAKER</text>' +
    '<path class="rd sb-draw" pathLength="1" d="M241 104H296"/><circle class="rf" cx="241" cy="104" r="3"/>' +
    '<text x="302" y="109">2 LED COLOURS</text>' +
    '<path class="rd sb-draw" pathLength="1" d="M286 140H298M286 270H298M292 140V270M292 147l-4 9M292 147l4 9M292 263l-4-9M292 263l4-9"/>' +
    '<text class="red" x="304" y="209">NOTHING ELSE</text>';

  window.CASE_STUDY = {
    __file: "alexa.js",
    layout: "sketchbook",
    name: "Alexa as a Scalable Customer Assistant",
    logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
    back: { label: "All work", href: "../index.html#work" },

    sheets: [

      /* ── SHEET 01 · Title block ─────────────────────────────────────── */
      {
        type: "titleBlock",
        nav: "Title block",
        label: "Title block",
        headline: "The best interface for 3.1 billion people is a phone call.",
        sub: "A personal service-design concept: one assistant in three tiers. A plain call, then a screen, then the room itself.",
        labels: { client: "Type", tools: "Disciplines", team: "Note" },
        cells: {
          project: "Alexa as a Scalable Customer Assistant",
          client: "Service design concept",
          role: "Service designer, industrial designer, business modelling",
          dates: "Oct 2026 \u2013 present",
          tools: "Service design, voice UX, industrial design, market research",
          team: "Amazon Quick is an enterprise product within the Alexa ecosystem.",
          status: "CONCEPT \u00B7 personal project, not an Amazon product"
        },
        stat: { variant: "plain", value: "3.1B", label: "people covered by a network but not online (GSMA, 2024)" }
      },

      /* ── SHEET 02 · Not coverage, but access ────────────────────────── */
      {
        nav: "Access",
        label: "Not coverage, but access",
        heading: "Not coverage, but access.",
        text: "**90%+ of the unconnected already live under coverage.**[^1] Four barriers keep people offline, and a phone call sidesteps all of them.",
        blocks: [
          {
            type: "findings", title: "Four barriers",
            items: [
              { title: "Literacy", body: "Reading menus and apps." },
              { title: "Language", body: "Content not in their language." },
              { title: "Cost", body: "Data and devices." },
              { title: "App skills", body: "Installing and navigating apps." }
            ]
          },
          {
            type: "dimension",
            from: { value: "~61%", unit: "of the web", amount: 61 },
            to:   { value: "~19%", unit: "of people", amount: 19 },
            caption: "~61% of web content is in English. ~19% of people speak English."
          },
          {
            type: "cards",
            items: [
              { title: "Evidence", summary: "Five data points behind the problem",
                list: [
                  "In 2024, ~3.4B were off the mobile internet. The usage gap (~3.1B) is 9\u201310\u00D7 the coverage gap.[^1]",
                  "About 600M people access the internet on a feature phone.[^2]",
                  "810M women in low- and middle-income countries don\u2019t use mobile internet.[^3]",
                  "India\u2019s Kisan Call Centre, a government farm-advice line, handled 5.84M calls in 2020\u201321, falling to 3.52M in 2022\u201323. Human advisory doesn\u2019t scale, and the government is now revamping it with new technology.[^4]",
                  "Pests and disease cause 20\u201340% of global crop loss a year, so timely advice directly protects yield.[^5]"
                ] }
            ]
          },

          /* Need vs help (India). Neutral ink throughout: no red pen, no circles, no animation on these numbers. */
          { type: "subhead", label: "Need vs help (India)", text: "Need is rising while help is shrinking." },
          {
            type: "trendCharts",
            charts: [
              { title: "KCC calls[^4]",
                points: [{ x: "2020", v: 5.84, label: "5.84M" }, { x: "2021", v: 4.79, label: "4.79M" }, { x: "2022", v: 3.52, label: "3.52M" }],
                sub: "Fiscal years 2020\u201321, 2021\u201322 and 2022\u201323." },
              { title: "Farm-sector suicides",
                points: [{ x: "2020", v: 10677, label: "10,677[^6]" }, { x: "2021", v: 10881, label: "10,881[^7]" }, { x: "2022", v: 11290, label: "11,290[^8]" }],
                sub: "2022: 5,207 farmers \u00B7 6,083 farm labourers.[^8]" }
            ]
          },
          {
            type: "mono", title: "Context",
            lines: [
              "50.2% of farm households in debt[^9] \u00B7 average debt \u20B974,121, up 57.7% from \u20B947,000 in 2013[^10] \u00B7 average income ~\u20B910,218 a month (NSO survey, 2019)[^9] \u00B7 only 6.8% of farmers receive any advisory support[^11] \u00B7 in one surveyed district, 56% of farmers didn\u2019t know the call centre existed[^11]"
            ]
          },
          { type: "callout", neutral: true, text: "The gap isn\u2019t more advice. It\u2019s advice people can actually reach." },
          {
            type: "foot",
            lines: [
              "Trends shown side by side, not cause and effect.",
              "Debt and income figures are from 2019 and describe conditions going into 2020\u201322."
            ]
          },
          {
            type: "sources",
            items: [
              { n: 1, text: "GSMA, 2024: the usage gap, people covered by a mobile network but not using mobile internet." },
              { n: 2, text: "GSMA, feature phones: about 600 million people access the internet on a feature phone.", url: "https://www.gsma.com/newsroom/press-release/smartphone-owners-are-now-the-global-majority-new-gsma-report-reveals/" },
              { n: 3, text: "GSMA, mobile gender gap: 810 million women in low- and middle-income countries are unconnected.", url: "https://www.gsma.com/gender-gap/" },
              { n: 4, text: "Kisan Call Centre calls, 2020\u201321 to 2022\u201323 (Lok Sabha data), via The Economic Times.", url: "https://economictimes.indiatimes.com/news/economy/agriculture/government-to-revamp-kisan-call-centers-with-advanced-communication-technologies-amid-decline-in-calls/articleshow/102326340.cms" },
              { n: 5, text: "FAO: crop loss from pests and disease." },
              { n: 6, text: "Farm-sector suicides, 2020 (NCRB), via The Economic Times.", url: "https://economictimes.indiatimes.com/news/india/daily-wagers-top-people-in-india-who-committed-suicide-in-2020-ncrb/articleshow/87354684.cms" },
              { n: 7, text: "Farm-sector suicides, 2021 (NCRB, Lok Sabha reply).", url: "https://sansad.in/getFile/loksabhaquestions/annex/1711/AU2280.pdf?source=pqals" },
              { n: 8, text: "Farm-sector suicides, 2022 (NCRB), via The Indian Express.", url: "https://indianexpress.com/article/cities/pune/more-farm-labourers-died-by-suicide-after-covid-than-farmers-9056205/" },
              { n: 9, text: "Farm household debt and income (NSO 2019), via The Economic Times.", url: "https://economictimes.indiatimes.com/news/india/over-50-per-cent-agricultural-families-in-debt-with-average-loan-of-rs-74121-in-2019-survey/articleshow/86098176.cms" },
              { n: 10, text: "Farm household debt, up 57.7% since 2013 (NSO 2019), via The Indian Express.", url: "https://indianexpress.com/article/india/average-debt-of-farm-households-up-57-in-five-years-till-2018-7501765/" },
              { n: 11, text: "Advisory reach and awareness: ICAR-NAARM policy paper on Kisan Call Centres.", url: "https://naarm.org.in/wp-content/uploads/2022/08/PP-on-KCC-Print-Version.pdf" }
            ]
          }
        ]
      },

      /* ── SHEET 03 · The idea ────────────────────────────────────────── */
      {
        nav: "The idea",
        label: "The idea",
        heading: "One assistant, three tiers.",
        text: "The physical, digital and spatial tiers build on one another. The assistant stays the same.",
        blocks: [
          {
            type: "sectionDrawing", wide: true, id: "3.1", through: "same assistant",
            caption: "Each tier adds depth, not complexity.",
            stages: [
              { name: "Physical", layers: ["Audio"], text: "**Audio over any phone call.** Weather, news and audio entertainment, by voice in the caller\u2019s language." },
              { name: "Digital", layers: ["Audio", "Screen"], text: "**Voice and screen, business-capable.** SaaS apps (Amazon Quick is one example) with live workflows, beside the home window." },
              { name: "Spatial", layers: ["Audio", "Screen", "Room"], text: "**Interface projected into the room.** Ambient, and not bound to a device." }
            ]
          },
          {
            type: "figures",
            items: [
              { id: "3.2", title: "Product tiering and feature services across the three tiers", maxw: 640,
                img: { src: IMG + "tiering.webp", alt: "Product tiering and feature services across the three tiers", w: 1600, h: 900 },
                text: "Alexa ecosystem products, including Sous Chef, Weather and Prime Video, are delivered across all three tiers." }
            ]
          }
        ]
      },

      /* ── SHEET 04 · Design for the smallest device (SIGNATURE: SpecSheet) ─ */
      {
        nav: "Smallest device",
        label: "Design for the smallest device",
        heading: "Design for the smallest device first.",
        text: "The whole Physical tier rides on one piece of tech people already own and already know how to use. The constraint that made it scalable: the device speaks and shows two colours of light, nothing more.",
        blocks: [
          {
            type: "specSheet", wide: true, id: "4", viewBox: "0 0 440 300", svg: DEVICE_SVG,
            title: "The Physical-tier device, drawn to its one constraint",
            alt: "Line drawing of a small device with one speaker grille at the top and two LED lights beneath it. The rest of the body is empty, marked NOTHING ELSE.",
            specs: [
              { k: "OUTPUT", v: "1 speaker \u00B7 2 LED colours \u00B7 NOTHING ELSE" },
              { k: "ACCESS", v: "Any phone. Any language. No reading." },
              { k: "SETUP", v: "No app, no login. The user dials a number." },
              { k: "STATUS", v: "Shown in two colours of light." }
            ]
          },
          {
            type: "methods", title: "Two answers to the constraint",
            items: [
              { tag: "Answer 01", title: "Humorphism", body: "Human warmth in place of a UI, so it scales without a screen." },
              { tag: "Answer 02", title: "A pixelated Alexa logo", body: "Stays readable even when rendered by a handful of LEDs: identity that degrades gracefully." }
            ]
          },
          {
            type: "figures", wide: true,
            items: [
              { title: "Humorphism replacing a traditional interface for scalability", maxw: 640,
                img: { src: IMG + "humorphism.webp", alt: "Humorphism replacing a traditional interface for scalability", w: 1600, h: 900 } },
              { id: "4.1", title: "The thinking: an identity that survives a low-resolution light grid", maxw: 640,
                img: { src: IMG + "logo-thinking.webp", alt: "The idea behind the pixelated Alexa logo", w: 1600, h: 900 } },
              { id: "4.2", title: "The resulting mark, built for the two-colour display", maxw: 640,
                img: { src: IMG + "logo-result.webp", alt: "The resulting pixelated Alexa logo", w: 1600, h: 900 } }
            ]
          }
        ]
      },

      /* ── SHEET 05 · How a call works ────────────────────────────────── */
      {
        nav: "How a call works",
        label: "How a call works",
        heading: "How a call works.",
        text: "No app, no login. The user dials a number. Everything else happens in the cloud and comes back as a spoken answer, or a two-colour light.",
        blocks: [
          {
            type: "steps", wide: true,
            items: [
              { title: "Dial", text: "On any basic phone: a normal call, in the user\u2019s own language." },
              { title: "Speak", text: "Speech-to-text turns the caller\u2019s words into a query." },
              { title: "AI finds the answer", text: "A language model and the right SaaS service resolve the request, **scoped to what the user is allowed to see.**" },
              { title: "Hear it back", text: "Amazon Polly speaks the answer aloud. The loop runs 24/7, no screen required." }
            ]
          },
          {
            type: "stat",
            items: [
              { value: "24M", label: "reached by phone (Viamo)" },
              { value: "99%", label: "trust the advice (FarmerChat)" },
              { value: "9:1\u201315:1", label: "benefit-cost ratio (World Bank)" }
            ]
          },
          {
            type: "fieldNote", bare: true, cite: "Design note",
            text: "**Dialling is muscle memory.** People who can\u2019t read a menu already know how to call a number, so a phone call needs no learning."
          },
          {
            type: "figures",
            items: [
              { id: "5.1", title: "Keypad and alphabet arrangement, tuned so the calling gesture is natural, not taught", maxw: 420,
                img: { src: IMG + "keypad.webp", alt: "Keypad and alphabet arrangement that makes the calling gesture more natural: the five-key layout shown as a logo, as pixels, as buttons and with letters", w: 1600, h: 900 } }
            ]
          },
          {
            type: "rows", title: "Where the call is already used",
            items: [
              { k: "Rural agriculture", v: "Weather forecast, the local load-shedding schedule and smart-irrigation alerts, all by voice in the caller\u2019s own language." },
              { k: "Everyday value", v: "Audio entertainment, radio, news, podcasts and sports commentary." }
            ]
          },
          {
            type: "figures",
            items: [
              { id: "5.2", title: "A farmer reaching the assistant with a plain voice call: no app, no reading", maxw: 520,
                img: { src: IMG + "farmer.webp", alt: "A farmer calling Alexa through a voice call", w: 1365, h: 768 } },
              { id: "5.3", title: "Solution use case: weather forecast and local load-shedding alerts by voice", maxw: 520,
                img: { src: IMG + "weather.webp", alt: "Solution use case: weather forecast and local load-shedding alerts by voice", w: 1600, h: 900 } }
            ]
          }
        ]
      },

      /* ── SHEET 06 · The Alexa Lamp ──────────────────────────────────── */
      {
        nav: "The Alexa Lamp",
        label: "The Alexa Lamp",
        heading: "The Alexa Lamp: the interface beyond the screen.",
        text: "The Spatial tier is a lamp-shaped object that projects an ambient, edgeless interface into the room, so work and home live in the user\u2019s space instead of trapped on a device.",
        blocks: [
          {
            type: "figures", wide: true,
            items: [
              { id: "6.1", title: "The Alexa Lamp concept", maxw: 700,
                img: { src: IMG + "hero-lamp.webp", alt: "The Alexa lamp concept: a speaker base, an articulated arm and a ring-shaped lens that projects the interface", w: 1600, h: 900 },
                callouts: [
                  { x: 61.5, y: 19, dir: "ne", len: 44, label: "**Projector**: casts the interface onto any surface in the room." },
                  { x: 57.5, y: 32, dir: "se", len: 70, label: "**Infrared depth sensing**: tracks the hand, so users act on the projected image directly." },
                  { x: 30, y: 78, dir: "w", len: 60, label: "**Mic + speaker**: voice in, spoken and visual out, same as the audio tier." },
                  { x: 43, y: 30, dir: "nw", len: 50, label: "**Wi-Fi + cloud**: the same SaaS layer (Amazon Quick, QuickSight) that powers the Digital tier." }
                ] }
            ]
          },

          /* Bill of materials. Prices are shown only where checked on the live page (see `checked`);
             everything else reads "Quote needed" or "Not yet priced". Source numbers continue after Sheet 02 (1-11). */
          { type: "subhead", text: "What it takes to build one." },
          { type: "text", text: "Headset interfaces (Apple Vision Pro, Meta Quest 3, HoloLens 2) combine depth sensing, hand tracking and eye tracking. The Lamp keeps the first two and drops the third: it sits on a desk and projects onto a wall." },
          {
            type: "rows", title: "What carries over from headsets",
            items: [
              { k: "Depth sensing (ToF)", v: "Kept, aimed at the projection surface." },
              { k: "Hand tracking (infrared cameras)", v: "Kept, so touches land on the projected image." },
              { k: "IMU", v: "Smaller role: detects if the lamp moves and re-calibrates the projection." },
              { k: "LiDAR", v: "Not needed for a fixed device." },
              { k: "Eye tracking", v: "Not applicable; it needs a headset." }
            ]
          },
          {
            type: "bom", wide: true,
            title: "Bill of materials: the Alexa Lamp",
            sub: "From a hand-built prototype to production. A price appears only where it was checked on the seller\u2019s live page.",
            checked: "3 Dec 2026",
            columns: ["Prototype", "Phase 1", "Phase 2"],
            colNotes: ["1 unit, retail", "about 100 units, pilot", "1,000+ units, production"],
            rows: [
              { item: "Projector", fn: "Casts the interface onto the wall",
                cells: [
                  { part: "Laser MEMS pico-projector module (e.g. Ultimems HD506, 720p, focus-free)", route: "Retail / sample", status: "Quote needed", est: "Similar modules about $80\u2013200 (estimate)", src: [12, 13] },
                  { part: "Laser-module maker", route: "Small-batch quote", status: "Quote needed" },
                  { part: "Custom optical engine", status: "Quote needed" }
                ] },
              { item: "Depth camera", fn: "Time-of-flight depth on the projection surface",
                cells: [
                  { part: "Orbbec Femto Bolt (ToF)", route: "DigiKey", price: "$437.50", note: "10-week lead time", src: [14, 15],
                    alt: { part: "RealSense D435i", route: "RealSense store", price: "$399.00", src: [16, 26] } },
                  { part: "Direct quote from Orbbec or RealSense", status: "Quote needed" },
                  { part: "Integrated ToF sensor on the main board", status: "Quote needed" }
                ] },
              { item: "Hand tracking", fn: "Software on the depth camera, so touches land on the image",
                cells: [
                  { part: "MediaPipe Hand Landmarker (21 landmarks, on-device) running on the Femto Bolt\u2019s camera stream", route: "No extra hardware \u00B7 Apache 2.0", price: "$0", amount: 0, src: [17, 29] },
                  { part: "Same software, tuned on wall-projection test data", status: "Not yet priced" },
                  { part: "Own IR cameras + the same software on the main board", status: "Quote needed" }
                ] },
              { item: "Microphone array", fn: "Far-field voice in",
                cells: [
                  { part: "Seeed reSpeaker XVF3800 (4-mic, echo cancelling, beamforming)", route: "Seeed Studio", price: "$54.90 bare USB \u00B7 $60.90 with XIAO", src: [19, 27] },
                  { part: "XMOS XVF3800 chip on our own board", route: "DigiKey, 100 units", price: "$15.95 each", src: [31] },
                  { part: "XMOS XVF3800 chip on the main board", route: "DigiKey, 416-unit tray", price: "$15.07 each", note: "12-week lead time", src: [31] }
                ] },
              { item: "Motion sensor", fn: "Detects if the lamp moves, to re-calibrate",
                cells: [
                  { part: "Bosch BMI270 IMU", route: "DigiKey, 1 unit", price: "$4.48", src: [20, 28] },
                  { part: "Bosch BMI270 IMU", route: "DigiKey, 50 units", price: "$3.49 each", src: [20] },
                  { part: "Bosch BMI270 IMU", route: "DigiKey, 5,000-unit reel", price: "$2.81 each", src: [20] }
                ] },
              { item: "Edge compute", fn: "Runs AWS IoT Greengrass",
                cells: [
                  { part: "Raspberry Pi 5, 8GB", route: "raspberrypi.com", price: "$135 (Feb 2026 price)", src: [21, 22, 30, 23] },
                  { part: "Raspberry Pi 5, 8GB", route: "raspberrypi.com list price (no published volume discount)", price: "$135 each", src: [21, 30],
                    alt: { part: "Radxa Dragon Q6A board (Qualcomm QCS6490, 12 TOPS), for heavier AI", route: "Arace", price: "$95.00", src: [24, 32] } },
                  { part: "Custom system-on-module", status: "Quote needed" }
                ] },
              { item: "Vision AI (optional)", fn: "On-camera AI",
                cells: [
                  { part: "Raspberry Pi AI Camera (Sony IMX500)", route: "Adafruit", price: "$77.00", src: [25] },
                  { status: "Quote needed, or dropped" },
                  { status: "Quote needed, or dropped" }
                ] },
              { item: "Speaker, battery backup, power supply", fn: "Voice out, and power through outages",
                cells: [
                  { part: "3W 4\u03A9 enclosed speaker + official Raspberry Pi 27W USB-C supply", route: "Adafruit", price: "$17.99 ($3.95 + $14.04)", note: "Battery backup not yet priced", src: [33, 34] },
                  { part: "Same speaker at 100+ units", route: "Adafruit", price: "$3.16 each", note: "Supply and battery: supplier quote", src: [33] },
                  { status: "Not yet priced" }
                ] },
              { item: "Enclosure + assembly", fn: "Body, in the five CMF finishes",
                cells: [
                  { part: "3D-printed, hand-assembled", status: "Not yet priced" },
                  { part: "Small-batch assembly", status: "Not yet priced" },
                  { part: "Contract manufacturer, certified, in the five CMF finishes", status: "Not yet priced" }
                ] }
            ],
            quality: ["Developer-grade, hand-assembled", "Pilot-grade, tested", "Production-grade, certified"],
            notes: [
              "Volume lowers cost: the IMU drops from $4.48 to $2.81 and the voice chip from $22.98 to $15.07 at reel or tray quantities (DigiKey). The projector, a direct depth-camera deal, the custom board and the enclosure are only priced by supplier quote; they are not published.",
              "A production version would put depth sensing, hand tracking and the microphones on one board and drop the retail modules.",
              "Our first hand-tracking supplier (Ultraleap) went into administration in Oct 2026,[^18] so hand tracking moved into software on the depth camera: one fewer part, no single-supplier risk.",
              "Hand tracking on a wall-projected interface is untested: to be validated with the depth camera.",
              "The projector is the riskiest part. Brightness, focus and wall distance need a bench test before choosing a module.",
              "Retail prices are volatile: Raspberry Pi raised prices twice in early 2026 because of memory costs."
            ]
          },
          {
            type: "swatches", title: "CMF variants", caption: "CMF variants, inspired from a flower to a bee", maxw: 700,
            img: { src: IMG + "cmf.webp", alt: "Five Alexa lamp CMF variants in Lavender, Sunflower, Charcoal, Ceramic and Metallic, inspired from a flower to a bee", w: 1600, h: 900 },
            items: [
              { label: "Lavender", color: "#CFC6E3" }, { label: "Sunflower", color: "#E8B93E" }, { label: "Charcoal", color: "#2A2A2C" },
              { label: "Ceramic", color: "#F0EFEC" }, { label: "Metallic", color: "#B4B4B7" }
            ],
            note: "Swatch colours are approximated from the render."
          },
          {
            type: "figures",
            items: [
              { id: "6.2", title: "Mood board: soft, edgeless, part of the environment", maxw: 440,
                img: { src: IMG + "moodboard.webp", alt: "Mood board: soft, edgeless, part of the environment", w: 1600, h: 1977 } }
            ]
          },
          {
            type: "rows", title: "Uses",
            items: [
              { k: "Work at home", v: "Link a laptop to the home screen as an extension display, with no new hardware. Amazon Quick dashboards, QuickSight analytics and SaaS workflows move onto the wall." },
              { k: "Family view", v: "A home window beside work: chores, ordering, news, CCTV briefing and entertainment. The family\u2019s day never leaves view." },
              { k: "Students", v: "A dorm lamp projects onto the wall, past the screen and into the room. Visualise your thoughts and plans in the space around you." }
            ]
          },
          {
            type: "figures",
            items: [
              { id: "6.3", title: "Alexa experience projected in the home", maxw: 520,
                img: { src: IMG + "home.webp", alt: "Alexa experience projected in the home", w: 1408, h: 768 } },
              { id: "6.4", title: "The lamp experience projected onto a wall for a student", maxw: 520,
                img: { src: IMG + "student.webp", alt: "Alexa lamp experience projected onto a wall for a student", w: 1600, h: 1173 } }
            ]
          },
          { type: "callout", text: "Raw infrared and depth data never leaves the room. Only short event messages (presence, fall, hazard) reach the cloud." },
          {
            type: "sources", title: "Sources: bill of materials",
            items: [
              { n: 12, text: "Ultimems HD506 laser beam scanning pico projector module (Computex).", url: "https://www.computextaipei.com.tw/en/product/CBA4659B8C39B7F7FAEDB3DE76B475B75A1B30AE848C000B/info.html" },
              { n: 13, text: "Micro projector modules buyer\u2019s guide (Alibaba): laser MEMS modules about $80\u2013200.", url: "https://electronics.alibaba.com/buyingguides/micro-projector-modules-a-practical-buyer%E2%80%99s-guide" },
              { n: 14, text: "Orbbec Femto Bolt, DigiKey.", url: "https://www.digikey.com/en/products/detail/orbbec/100100433/22592623" },
              { n: 15, text: "Orbbec Femto Bolt, B&H.", url: "http://www.bhphotovideo.com/c/product/803420324-USE/orbbec_100100433_femto_bolt_depth_camera.html" },
              { n: 16, text: "RealSense D435i, Amazon.", url: "https://www.amazon.com/Intel-D435i-Realsense-Depth-Camera/dp/B07TWYWY18" },
              { n: 17, text: "MediaPipe Hand Landmarker (Python): 21 3D hand keypoints, on-device. Google AI Edge.", url: "https://developers.google.com/edge/mediapipe/solutions/vision/hand_landmarker/python" },
              { n: 18, text: "Ultraleap enters administration, administrators appointed 19 Oct 2026. Business Live.", url: "https://www.business-live.co.uk/technology/bristol-touch-free-tech-firm-34853674" },
              { n: 19, text: "reSpeaker XVF3800, Seeed datasheet.", url: "https://files.seeedstudio.com/Bazaar/product_pdf/101991441.pdf" },
              { n: 20, text: "Bosch BMI270, DigiKey price breaks via TrustedParts: $4.48 (1), $3.49 (50), $2.81 (5,000 reel).", url: "https://www.trustedparts.com/en/part/bosch-sensortec/BMI270" },
              { n: 21, text: "Raspberry Pi 5.", url: "https://www.raspberrypi.com/products/raspberry-pi-5/" },
              { n: 22, text: "Raspberry Pi, \u201CMore memory-driven price rises\u201D, 2 Feb 2026.", url: "https://raspberrypi.com/news/more-memory-driven-price-rises" },
              { n: 23, text: "AWS IoT Greengrass on Raspberry Pi: prerequisites.", url: "https://docs.aws.amazon.com/greengrass/v2/developerguide/getting-started-prerequisites.html" },
              { n: 24, text: "Qualcomm QCS6490 module (Radxa rCore-Q6490).", url: "https://radxa.com/products/rcore/rcore-q6490" },
              { n: 25, text: "Raspberry Pi AI Camera, Adafruit.", url: "https://www.adafruit.com/product/6009" },
              { n: 26, text: "RealSense store: D435i.", url: "https://store.realsenseai.com/" },
              { n: 27, text: "Seeed Studio store: reSpeaker XVF3800 USB and with XIAO ESP32S3.", url: "https://www.seeedstudio.com/ReSpeaker-XVF3800-USB-Mic-Array-p-6488.html" },
              { n: 28, text: "Bosch BMI270, DigiKey.", url: "https://www.digikey.com/en/products/detail/bosch-sensortec/BMI270/9974486" },
              { n: 29, text: "MediaPipe licence: Apache License 2.0 (official repository, google-ai-edge/mediapipe).", url: "https://github.com/google-ai-edge/mediapipe/blob/master/LICENSE" },
              { n: 30, text: "Raspberry Pi 5 8GB at $135 after the Feb 2026 price rise. Ars Technica.", url: "https://arstechnica.com/gadgets/2026/02/ongoing-ram-crisis-prompts-raspberry-pis-second-price-hike-in-two-months/" },
              { n: 31, text: "XMOS XVF3800-QF60B-C voice processor, DigiKey: $22.98 (1), $15.95 (100), $15.07 (416).", url: "https://www.digikey.com/en/products/detail/xmos/XVF3800-QF60B-C/21280440" },
              { n: 32, text: "Radxa Dragon Q6A (Qualcomm QCS6490), Arace: $95.00.", url: "https://arace.tech/products/radxa-dragon-q6a" },
              { n: 33, text: "Mono enclosed speaker 3W 4\u03A9, Adafruit: $3.95 (1\u20139), $3.16 (100+).", url: "https://www.adafruit.com/product/3351" },
              { n: 34, text: "Official Raspberry Pi 27W USB-C power supply, Adafruit: $14.04.", url: "https://www.adafruit.com/product/5814" }
            ]
          }
        ]
      },

      /* ── SHEET 07 · One AWS backend ─────────────────────────────────── */
      {
        nav: "One AWS backend",
        label: "One AWS backend",
        heading: "One AWS backend for all three tiers.",
        text: "A phone call, a screen and a projected room all reach the same shared core: AWS Lambda orchestrates, Amazon Bedrock (Amazon Nova Micro) answers, and one catalog of SaaS apps serves every tier.",
        blocks: [
          {
            type: "figures", wide: true,
            items: [
              { id: "07", title: "AWS architecture for the Alexa tiered service. 17 numbered flows; dashed = emergency path.",
                zoom: ARCH + ".webp",
                img: { src: ARCH + ".webp", w: 2560, h: 1440,
                  alt: "AWS architecture for the Alexa tiered service. Three swimlanes run left to right from users to an entry layer to a shared AWS core to a SaaS app catalog. Physical tier: a caller on a basic phone reaches Amazon Connect, Amazon Transcribe and Amazon Lex, and hears replies from Amazon Polly. Digital tier: Echo Show uses the Alexa Skills Kit; apps go through AWS WAF to Amazon CloudFront and AWS Amplify, and to Amazon API Gateway with Amazon Cognito sign-in. Spatial tier: a device on the customer\u2019s premises processes infrared and depth data on the device with AWS IoT Greengrass and sends only event messages to AWS IoT Core. All tiers reach the shared core, which connects through API Gateway to the SaaS app catalog. A dashed emergency path runs from the battery-powered device through the user\u2019s phone and the cellular network to IoT Core, EventBridge, Lambda and Location Service, and back to the device." },
                downloads: [
                  { label: "PNG", href: ARCH + ".png" }, { label: "SVG", href: ARCH + ".svg" },
                  { label: "draw.io", href: ARCH + ".drawio" }, { label: "Service list", href: ARCH + ".md" }
                ] }
            ]
          },
          {
            type: "mono", title: "Shared core",
            lines: [
              "Connect \u2192 Transcribe / Lex \u2192 Lambda \u2192 Bedrock (Nova Micro) \u2192 Polly",
              "+ WAF, CloudFront, Amplify, API Gateway, Cognito, IoT Greengrass / Core, DynamoDB, S3, EventBridge, SNS, Location Service, KMS, CloudWatch"
            ]
          }
        ]
      },

      /* ── SHEET 08 · The wedge + business model ──────────────────────── */
      {
        nav: "Wedge + model",
        label: "The wedge + business model",
        heading: "Local voice AI serves people who are online. A call serves people who aren\u2019t.",
        blocks: [
          {
            type: "columns", wide: true,
            cols: [
              { name: "Local voice AI assistant", badge: "\u20B91\u2013\u20B918 / min, depending on the model", items: ["For people who are already online"] },
              { name: "Call-based Alexa", badge: "~zero", items: ["A free or sponsored call", "For people who are not online"] }
            ]
          },
          {
            type: "rows", title: "Business model",
            items: [
              { k: "Channel", v: "The call is the channel. Apps are the business. A catalog of SaaS apps, built from Amazon\u2019s startup-cluster tools (Amazon Quick is one example), earns through subscription and revenue share." },
              { k: "Physical tier", v: "Sponsored. The real return is reach, accent and language data, and discovery of what services these users need." },
              { k: "Opportunity: reach", v: "The next billion, by voice. Serve the 3.1B the internet skips through the simplest tech they already own." },
              { k: "Opportunity: revenue", v: "A storefront for SaaS. Turn internal startup-cluster tools into services people find, use and pay for by voice." },
              { k: "Pricing, US", v: "Physical ~$0.14 per user / month (modelled cost). Digital $19.99 / month, standalone Alexa Plus. Spatial and SaaS $10\u2013$50 per seat / month." },
              { k: "Pricing, India", v: "Physical sponsored, grant-funded, no direct user cost. Digital \u20B91,499 / year (no standalone Alexa Plus; Prime includes digital content). Spatial and SaaS \u20B9200\u2013\u20B91,000+ per seat / month (rough, localised)." },
              { k: "The ask", v: "Fund a Physical-tier pilot: one Indian region, one sponsor. Measured on verified containment, cost per resolved call and demand signals, before building the upper tiers." }
            ]
          }
        ]
      },

      /* ── SHEET 09 · Reflection ──────────────────────────────────────── */
      {
        nav: "Reflection",
        label: "Reflection",
        heading: "What I took from it.",
        blocks: [
          {
            type: "reflection",
            principle: "The medium of interaction changes, the experience remains personal. Designing for the most limited device first made every other tier better.",
            note: { label: "Where it led", text: "This concept led into my current work as design lead on spatial projection." },
            next: [
              "Bench-test the projector and hand tracking on a wall before committing to parts.",
              "Get supplier quotes to complete the Phase 1 column."
            ],
            nextSheet: { label: "BMW Workspace Redesign", href: "bmw-workspace.html" }
          }
        ]
      }
    ]
  };
})();
