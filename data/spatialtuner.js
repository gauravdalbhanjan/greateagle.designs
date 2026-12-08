/* Project data: SpatialTuner (personal concept + live browser prototype, Dec 2026)
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js). The live demo is
   assets/spatialtuner/demo.js, mounted into the "demo" block on Sheet 02.

   Evidence rules for this page:
   - Human-factors findings are secondary (desk) research. No user testing yet.
   - Sensor ranges are nominal envelopes; the LiDAR 5 m figure is Apple's (source 1).
   - Power, thermal and cloud-latency figures are engineering estimates, not lab
     measurements. They are tagged on the page.
   - Sheet 06 tags every state and transition as "Runs in prototype" or "Design only". */
window.CASE_STUDY = {
  __file: "spatialtuner.js",
  layout: "sketchbook",
  name: "SpatialTuner",
  logo: "../assets/logo/GreatEagleDesigns_logo_Nov26.png",
  back: { label: "All work", href: "../index.html#work" },

  sheets: [

    /* ── SHEET 01 · Title block ───────────────────────────────────────── */
    {
      type: "titleBlock",
      nav: "Title block",
      label: "Title block",
      headline: "A radio dial for the room you can\u2019t see.",
      sub: "An assistive navigation and reach prototype for blind and low-vision people. Instead of narrating every object in a room, SpatialTuner turns alignment and closeness into a radio tone that goes quiet when you\u2019re centred and into simple vibration pulses, speaking only to name something new, or when you ask.",
      labels: { client: "Type", team: "Evidence" },
      cells: {
        project: "SpatialTuner",
        client: "Personal project, solo",
        role: "Product & UX Designer / Design Technologist",
        dates: "Dec 2026",
        tools: "Web Audio API, Web Speech API, Vibration API, getUserMedia, MediaPipe (COCO)",
        team: "Secondary (desk) research. Not yet tested with blind or low-vision users.",
        status: "CONCEPT \u00B7 Live browser prototype"
      },
      stat2: [
        { value: "4", label: "closeness bands (far, getting near, within reach, very close), estimated from size on screen, counted 25% closer as a safety margin" },
        { value: "90\u00B0", label: "quarter-turn sweep, measured by the gyroscope and confirmed with one [20, 40, 20] double pulse" },
        { value: "18%", label: "tone level while speech plays, so the words stay clear" }
      ]
    },

    /* ── SHEET 02 · Try it ────────────────────────────────────────────── */
    {
      nav: "Try it",
      label: "Try it",
      heading: "Point, listen, reach.",
      text: "The demo uses only real sensors a browser can reach: the camera and its light level, the flashlight, object recognition on the device, the gyroscope, vibration and voice. Start opens it full screen. The first visit checks each permission and says honestly what is and isn\u2019t available; later visits start straight away.",
      blocks: [
        {
          type: "demo", wide: true, id: "spatialtuner",
          title: "SpatialTuner live prototype",
          fallback: "The live prototype needs JavaScript and Web Audio. The sheets below describe how it works."
        },
        {
          type: "foot",
          lines: [
            "Closeness from size, not depth: a browser can\u2019t measure distance. \u201CCloser\u201D is estimated from how much of the picture an object fills, counted 25% bigger as a safety margin, and the screen says \u201CEstimated from size\u201D.",
            "What it recognises: about 80 everyday things from the COCO set, such as cups, bottles, books, chairs, phones and people. It can\u2019t recognise door handles, knobs or keys; that needs a custom-trained model.",
            "No faked fallbacks: if a sensor isn\u2019t allowed or isn\u2019t supported, the demo says so once, with the reason, and shows it as Not available.",
            "Local-first privacy: camera frames and speech stay on this device. Recognition is served from this site: 4.4 MB for the model plus 14.9 MB for the MediaPipe runtime, loaded only when the camera starts."
          ]
        }
      ]
    },

    /* ── SHEET 03 · The gap ───────────────────────────────────────────── */
    {
      nav: "The gap",
      label: "The gap",
      heading: "Screen readers solved the glass. The physical room is still unmapped.",
      text: "This sheet is desk research: published orientation and mobility (O&M) practice, and how screen readers work. Nothing here has been tested with blind or low-vision users yet.",
      blocks: [
        {
          type: "findings", title: "Three findings",
          items: [
            { title: "Screen readers stop at the edge of the glass",
              body: "VoiceOver and TalkBack turn a 2D interface into a list a person can step through in order. A room has no list order. Objects sit at a distance and an angle, and some of them move. Today the person builds that picture from cane contact, sound and memory." },
            { title: "Spatial search relies on structured sweeps from anchors",
              body: "Blind people find small objects from an anchor point, such as a table edge or a known object, and search outward in a pattern: grid rows or an expanding spiral. An aid that only says \u201Ccup, left\u201D skips the method people already use." },
            { title: "Continuous narration causes overload",
              body: "A voice that describes everything competes with traffic, footsteps and other people, which are safety information in their own right. Cues belong in a peripheral layer under that ambient sound, through open-ear or bone-conduction audio, and speech should interrupt only when it matters." }
          ]
        },
        { type: "callout", text: "Speech is the interrupt, not the channel." }
      ]
    },

    /* ── SHEET 04 · Two channels ──────────────────────────────────────── */
    {
      nav: "Two channels",
      label: "Design strategy",
      heading: "A tone that quiets when you\u2019re on track, and a voice that rarely interrupts.",
      text: "The design borrows the mental model of tuning a radio. Off target, the tone drifts and static rises; turn toward the target and it clears, until it falls silent when you\u2019re centred.",
      blocks: [
        {
          type: "pairs", fromLabel: "Conventional AI narrator", toLabel: "SpatialTuner approach",
          items: [
            { from: "Reads out every object, all the time", to: "A tone that goes quiet when you\u2019re centred; speech waits until something is new or you ask" },
            { from: "Generic beeps for everything", to: "Distinct vibration rhythms for drifting off centre, an object getting closer and a finished sweep" },
            { from: "Complex multi-step setup", to: "Starts with no setup and switches between room view and within reach by itself" },
            { from: "Point the phone and hope", to: "A guided 90\u00B0 quarter-turn sweep that ends with a double pulse" }
          ]
        },
        {
          type: "signalChain", wide: true, id: "4.1",
          caption: "The Web Audio graph in the prototype.",
          lanes: [
            { label: "Carrier", nodes: [
              { name: "Tone", api: "OscillatorNode \u00B7 sine" },
              { name: "Harmonic", api: "OscillatorNode \u00B7 triangle, 2\u00D7" },
              { name: "Carrier level", api: "GainNode" } ] },
            { label: "Static", nodes: [
              { name: "Pink noise", api: "AudioBufferSourceNode \u00B7 loop" },
              { name: "Band filter", api: "BiquadFilterNode \u00B7 bandpass" },
              { name: "Static level", api: "GainNode" } ] },
            { label: "Cue tones (join at the master, never ducked)", nodes: [
              { name: "Off-centre / new-closer / sweep / warning", api: "OscillatorNode" },
              { name: "Envelope", api: "GainNode" },
              { name: "Cue direction", api: "StereoPannerNode" } ] }
          ],
          outLabel: "Output",
          out: [
            { name: "Duck", api: "GainNode \u00B7 18% while speaking" },
            { name: "Direction", api: "StereoPannerNode" },
            { name: "Master", api: "GainNode" },
            { name: "Open-ear / bone conduction", api: "AudioContext.destination" }
          ],
          controls: [
            { k: "Off centre", v: "The further the target is from centre, the higher the tone, the louder the tone and static, and the brighter the band filter. Centred is silent." },
            { k: "Direction", v: "The tone pans toward the side the target is on." },
            { k: "Closer", v: "Each step to a closer band (estimated from size) plays two rising notes." },
            { k: "Speech", v: "While speech plays, the duck gain drops the tone and static to 18%. Cue tones skip the duck so they are never lost." }
          ]
        },
        {
          type: "rows", title: "Cues: sound and vibration",
          items: [
            { k: "Centred", v: "Silence. Nothing plays and nothing buzzes while the phone points at the target." },
            { k: "Off centre", v: "Vibrate [40, 300, 40, 300, 40] with a low tick. The tone drifts and pans toward the target, stronger the further off you are." },
            { k: "New / closer", v: "Vibrate [30, 120, 30] with a rising two-note chime, when a new object is found and each time it looks closer." },
            { k: "Sweep complete", v: "Vibrate [20, 40, 20] with a short double tone. It means one thing only: the sweep is done." },
            { k: "Warning", v: "Vibrate [120, 60, 120, 60, 250] with a falling warning tone, when the camera sees a face." }
          ]
        },
        {
          type: "rows", title: "Room view and within reach: chosen automatically",
          items: [
            { k: "Room view", v: "The default. \u201CCentred\u201D means facing the direction the phone pointed when the live view started, so there\u2019s nothing to set up." },
            { k: "Within reach", v: "When a recognised object fills at least a quarter of the picture (25%), the target becomes that object, and \u201Ccentred\u201D means it sits in the middle of the view." },
            { k: "Closer than it looks", v: "Every object counts 25% bigger than it appears, an optical buffer so the demo errs toward \u201Ccloser\u201D." }
          ]
        },
        {
          type: "steps",
          items: [
            { title: "Start a sweep", text: "Tap Sweep in the control strip, or say \u201Csweep\u201D." },
            { title: "Turn a quarter circle", text: "Turn the phone slowly through 90\u00B0. The gyroscope measures the arc." },
            { title: "Frames checked", text: "Recognition runs on at least 12 camera frames along the way and notes what it sees." },
            { title: "Double pulse", text: "[20, 40, 20] and \u201CSweep complete\u201D, with a short list of what was seen. With no gyroscope, the demo says so once." }
          ]
        },
        {
          type: "matrix", wide: true,
          title: "Design target vs browser prototype",
          corner: "Aspect",
          columns: [
            { name: "Native design target" },
            { name: "Browser prototype (live)" }
          ],
          rows: [
            { k: "Closeness", cells: [ "Measured depth, tuned across a 0.3\u20134 m band.", "Estimated from bounding-box size, with the 25% margin." ] },
            { k: "Search", cells: [ "Horizon sweep, expanding spiral or grid rows.", "A 90\u00B0 quarter-turn sweep." ] },
            { k: "Hazards", cells: [ "Drop-offs under 0.6 m trigger a static alarm and a band-pass filtered hazard voice.", "No drop-off detection. Speech is clean Web Speech, because browsers can\u2019t route it through Web Audio." ] }
          ]
        }
      ]
    },

    /* ── SHEET 05 · Hardware ──────────────────────────────────────────── */
    {
      nav: "Hardware",
      label: "Hardware, battery, compute",
      heading: "Choosing the right depth source for power, privacy, and reach.",
      blocks: [
        {
          type: "matrix", wide: true,
          title: "Depth sources compared",
          corner: "Criterion",
          columns: [
            { name: "LiDAR / ToF", sub: "target: Pro hardware" },
            { name: "Back camera + torch", sub: "current prototype" },
            { name: "Front camera + orientation gate", sub: "fallback" }
          ],
          rows: [
            { k: "Effective range", cells: [
              { v: "Up to 5 m.", basis: "Apple spec", src: [1] },
              { v: "About 1.5\u20133 m as the torch light falls off. Degrades on glass and mirrors.", basis: "Estimate" },
              { v: "About 0.15\u20131.0 m: arm\u2019s reach only.", basis: "Nominal envelope" } ] },
            { k: "Low light", cells: [
              "Works: active infrared.",
              "Only with the torch on.",
              "Needs room light: front cameras have no torch." ] },
            { k: "Power and thermal", cells: [
              { v: "Lower than torch + inference: depth comes from the sensor.", basis: "Estimate" },
              { v: "Continuous torch + recognition adds about 18\u201328% power draw and can throttle after 15\u201320 min on mid-tier phones.", basis: "Estimate" },
              { v: "Moderate; small field of view.", basis: "Estimate" } ] },
            { k: "Device availability", cells: [
              "Pro models only.",
              "Any phone with a rear camera.",
              "Almost every phone." ] },
            { k: "Role in SpatialTuner", cells: [
              "Best case, used when present (design).",
              "Default for everyone (runs today).",
              "Close range only, after the orientation gate (design; the face warning runs today)." ] }
          ],
          notes: [
            "Values tagged Estimate are engineering estimates, not lab measurements."
          ]
        },
        {
          type: "rows", title: "Built-in power safeguards (active in the prototype)",
          items: [
            { k: "Torch with hysteresis", v: "The flashlight turns on only after the picture is measured dark for half a second, and off only when it is clearly bright again. Separate on and off levels stop it flickering." },
            { k: "30 \u2192 12 frames a second", v: "The camera is checked 12 times a second instead of 30 while the phone is held steady." }
          ]
        },
        {
          type: "matrix", wide: true,
          title: "Where recognition runs",
          columns: [
            { name: "On-device", sub: "GPU (WebGL2) or CPU + MediaPipe" },
            { name: "Cloud vision API" }
          ],
          rows: [
            { k: "Latency", cells: [ "Per frame, no network round trip.", { v: "About 400 ms\u20131.5 s per request.", basis: "Estimate" } ] },
            { k: "Offline", cells: [ "Works in subways and buildings with no signal.", "Fails without a connection." ] },
            { k: "Privacy", cells: [ "Frames stay on the phone.", "Frames leave the phone." ] },
            { k: "Verdict", cells: [ "Required for real-time guidance.", "Acceptable only for slow, on-demand questions." ] }
          ]
        },
        {
          type: "sources",
          items: [
            { n: 1, text: "Apple Newsroom, March 2020: the LiDAR Scanner \u201Cmeasures the distance to surrounding objects up to 5 meters away\u201D.", url: "https://www.apple.com/newsroom/2020/03/apple-unveils-new-ipad-pro-with-lidar-scanner-and-trackpad-support-in-ipados/" }
          ]
        }
      ]
    },

    /* ── SHEET 06 · Fallback ──────────────────────────────────────────── */
    {
      nav: "Fallback",
      label: "Fallback state machine",
      heading: "When the rear camera fails, guidance pauses before the user moves.",
      text: "A fixed state machine decides which sensor guides the user, so a failure never leaves them walking on stale cues. This is the full system design. Each state and exit is tagged: \u201CRuns in prototype\u201D is live in the browser demo today; \u201CDesign only\u201D is planned for a native build.",
      blocks: [
        {
          type: "stateMachine", wide: true, id: "6.1",
          title: "Sensor states",
          caption: "Sensor states and their exits, tagged by what runs in the browser prototype today.",
          states: [
            { id: "S1", name: "Rear camera", kind: "start", scope: "live", desc: "Default. Room view and within-reach guidance." },
            { id: "S2", name: "Rear camera + torch", scope: "live", desc: "Low light, flashlight on." },
            { id: "S3", name: "Front: orientation gate", kind: "alert", scope: "design", scopeText: "Face warning runs in prototype", desc: "Design: forward guidance pauses until the gate passes. Prototype: when the camera sees a face, the Warning cue plays and the demo says how to turn the phone." },
            { id: "S4", name: "Front: close range", scope: "design", desc: "Aligned with the path. Guidance within 1 m only." },
            { id: "S5", name: "No camera", kind: "safe", scope: "live", desc: "Permission denied or no camera. Guidance is off, and the reason is said once." }
          ],
          transitions: [
            { from: "S1", to: "S2", live: true, when: "the picture stays dark for half a second and the browser can control the flashlight" },
            { from: "S1", to: "S3", live: true, when: "the user taps Switch camera or says \u201Cswitch camera\u201D" },
            { from: "S1", to: "S3", live: false, when: "the back camera fails, or it stays dark with no flashlight for 2 s (automatic switch)" },
            { from: "S1", to: "S5", live: true, when: "camera permission is denied or no camera exists" },
            { from: "S2", to: "S1", live: true, when: "the picture is clearly bright again and the flashlight has been on for 2 s (separate on and off levels stop flicker)" },
            { from: "S2", to: "S3", live: false, when: "the flashlight can\u2019t be switched on" },
            { from: "S3", to: "S4", live: false, when: "no face is in the picture and the gyroscope shows the phone within 25\u00B0 of the way you\u2019re going" },
            { from: "S3", to: "S1", live: true, when: "the user switches camera again and the rear camera works" },
            { from: "S4", to: "S3", live: false, when: "a face appears or the phone turns more than 25\u00B0 away" }
          ]
        },
        { type: "subhead", label: "The front-camera orientation dilemma", text: "A front camera held naturally points at the user\u2019s face, not the path." },
        { type: "text", text: "Flipping to the front camera keeps someone moving in the dark, but a phone held at chest height points that camera back at its owner. Guidance from that view would describe the user, not the hallway. The prototype runs the first half of the gate today: on-device face detection. Pausing forward guidance and the gyroscope alignment check are the design." },
        {
          type: "rows", title: "Orientation gate: what it says",
          items: [
            { k: "A face in the picture (runs in prototype)", v: "\u201CA face is in the picture. If it\u2019s yours, the front camera is pointing back at you: turn the screen away from you, toward where you\u2019re going.\u201D" },
            { k: "Turned more than 25\u00B0 away (design only)", v: "\u201CFront camera, angled left. Turn slightly right to face your path.\u201D (or the reverse)" },
            { k: "Aligned (design only)", v: "\u201CFront camera, facing forward. Close range only, within one metre.\u201D" }
          ]
        }
      ]
    },

    /* ── SHEET 07 · Trade-offs ────────────────────────────────────────── */
    {
      nav: "Trade-offs",
      label: "Trade-offs",
      heading: "Four architectural decisions, and what each one costs.",
      blocks: [
        {
          type: "decisions", wide: true,
          items: [
            { title: "Audio clarity vs a stylised aesthetic",
              chose: "Clean speech, and radio-style static only as a guidance texture.",
              insteadOf: "A radio-styled voice for every message",
              because: "Distortion costs intelligibility. Keeping speech clean means every word is understood first time, and static keeps its meaning as \u201Coff target\u201D." },
            { title: "Hands-free voice + a simple dock vs dense touch controls",
              chose: "Voice commands for every main action, plus a short strip of large buttons.",
              insteadOf: "Many small touch controls and gestures",
              because: "A cane or a bag fills one hand. Nobody should have to hold a phone steady and swipe at the same time." },
            { title: "On-device vs cloud",
              chose: "On-device recognition with MediaPipe, on the GPU (WebGL2) or CPU.",
              insteadOf: "A cloud vision API",
              because: "Guidance can\u2019t wait about 400 ms\u20131.5 s (estimate) for a round trip, has to work with no signal, and frames stay private. The cost: recognition is limited to the 80 COCO classes." },
            { title: "Zero-setup launch vs mandatory calibration",
              chose: "Start instantly; room view centres on the starting heading, and tone and volume can be tuned later in Settings.",
              insteadOf: "A calibration routine before first use",
              because: "A first-time user should hear guidance in seconds. The cost: defaults won\u2019t suit everyone until they adjust them." }
          ]
        }
      ]
    },

    /* ── SHEET 08 · Next ──────────────────────────────────────────────── */
    {
      nav: "Next",
      label: "Roadmap + reflection",
      heading: "What comes next.",
      blocks: [
        {
          type: "reflection",
          principle: "The hardest design challenge wasn\u2019t adding more sensor readouts. It was deciding what to leave unsaid, so the user can still hear the room around them.",
          nextLabel: "Next",
          next: [
            "Participatory usability testing with blind and low-vision people, starting with the cues and the closeness bands.",
            "True metric depth: LiDAR on iOS, and on-device depth models on Android.",
            "Custom recognition for tactile targets the COCO model can\u2019t see: door handles, deadbolts, light switches and keys.",
            "A native audio pipeline, so the hazard voice can be band-pass filtered, and a wearable BLE rotary dial so the phone can stay in a pocket."
          ],
          nextSheet: { label: "OPEX Allocation Tool Redesign", href: "opex-allocation.html" }
        }
      ]
    }
  ]
};
