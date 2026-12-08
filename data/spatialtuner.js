/* Project data: SpatialTuner (personal concept + interactive prototype, Dec 2026)
   Rendered by the Engineer's sketchbook kit (assets/sketchbook.js). The live demo is
   assets/spatialtuner/demo.js, mounted into the "demo" block on Sheet 02.

   Evidence rules for this page:
   - Human-factors findings are secondary (desk) research. No user testing yet.
   - Sensor ranges are nominal envelopes; the LiDAR 5 m figure is Apple's (source 1).
   - Power, thermal, frame-rate and cloud-latency figures are design targets and
     engineering estimates, not lab measurements. They are tagged on the page. */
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
      sub: "A navigation and reach aid for blind and low-vision people. Distance and direction become a tuning tone and a vibration; speech speaks up only for hazards or when you ask.",
      labels: { client: "Type", team: "Evidence" },
      cells: {
        project: "SpatialTuner",
        client: "Personal project, solo",
        role: "Product & UX Designer / Design Technologist",
        dates: "Dec 2026",
        tools: "Web Audio, Web Speech, Vibration API, getUserMedia, MediaPipe",
        team: "Secondary (desk) research. Not yet tested with blind or low-vision users.",
        status: "CONCEPT \u00B7 interactive prototype"
      },
      stat2: [
        { value: "0.3\u20134 m", label: "tuning band" },
        { value: "< 0.6 m", label: "drop-off: the only distance that triggers the hazard voice" },
        { value: "1 m", label: "front-camera close-range limit" }
      ]
    },

    /* ── SHEET 02 · Try it ────────────────────────────────────────────── */
    {
      nav: "Try it",
      label: "Try it",
      heading: "Test the real parts.",
      text: "The demo uses only what a browser can really do: the camera, its light level and flashlight, face detection on the device, the phone\u2019s direction sensor, vibration and voice. Start opens it full screen and asks for permissions first.",
      blocks: [
        {
          type: "demo", wide: true, id: "spatialtuner",
          title: "SpatialTuner live prototype",
          fallback: "The live prototype needs JavaScript and Web Audio. The sheets below describe how it works."
        },
        {
          type: "foot",
          lines: [
            "No distances: browsers can\u2019t measure depth, so the prototype doesn\u2019t show any. The direction tone follows the phone\u2019s real gyroscope.",
            "If something isn\u2019t allowed or isn\u2019t supported, the demo says so once, with the reason, and shows it as Not available. Nothing is imitated.",
            "Camera frames and speech stay on this device. Face detection (MediaPipe) is served from this site and loads only for a front or unlabelled camera."
          ]
        }
      ]
    },

    /* ── SHEET 03 · The gap ───────────────────────────────────────────── */
    {
      nav: "The gap",
      label: "The gap",
      heading: "Screen readers solved the glass. The room is still open.",
      text: "This sheet is desk research: published practice in orientation and mobility, and how screen readers work. Nothing here has been tested with blind or low-vision users yet.",
      blocks: [
        {
          type: "findings", title: "Three findings",
          items: [
            { title: "Screen readers stop at the edge of the glass",
              body: "VoiceOver and TalkBack turn a 2D interface into a list a person can step through in order. A room has no list order. Objects sit at a distance and an angle, and some of them move. Today the person builds that picture from cane contact, sound and memory." },
            { title: "Small objects are found by method, not by groping",
              body: "Blind people locate small objects from an anchor point, such as a table edge or a known object, and search outward in a pattern: grid rows or an expanding spiral. An aid that only says \u201Cmug, left\u201D skips the method people already use." },
            { title: "Constant narration is a second job",
              body: "A voice that describes everything competes with traffic, footsteps and other people, which are safety information in their own right. Cues have to sit under that ambient sound, through open-ear or bone-conduction audio, and speech should interrupt only when it matters." }
          ]
        },
        { type: "callout", text: "Speech is the interrupt, not the channel." }
      ]
    },

    /* ── SHEET 04 · Two channels ──────────────────────────────────────── */
    {
      nav: "Two channels",
      label: "Design strategy",
      heading: "A tone that never stops, and a voice that rarely starts.",
      text: "The radio-tuning metaphor maps distance and sweep angle onto an analog dial. Moving towards an object is like tuning in a station: the carrier gets clearer and higher, and the static falls away.",
      blocks: [
        {
          type: "pairs", fromLabel: "Narration aid", toLabel: "SpatialTuner",
          items: [
            { from: "Speaks every object it sees", to: "A continuous tone carries distance and direction; speech waits until it\u2019s needed" },
            { from: "One alert sound for everything", to: "Heavy radio static only for drop-offs under 0.6 m and moving obstacles" },
            { from: "Fixed alert thresholds", to: "A three-step calibration sets the static floor, haptic cadence and search cone" },
            { from: "Point the phone and hope", to: "The search follows a pattern: horizon sweep, expanding spiral or grid rows" }
          ]
        },
        {
          type: "signalChain", wide: true, id: "4.1",
          caption: "The Web Audio graph in the prototype.",
          lanes: [
            { label: "Carrier", nodes: [
              { name: "Oscillator", api: "OscillatorNode \u00B7 sine" },
              { name: "Harmonic", api: "OscillatorNode \u00B7 triangle, 2\u00D7" },
              { name: "Carrier level", api: "GainNode" } ] },
            { label: "Static", nodes: [
              { name: "Pink noise", api: "AudioBufferSourceNode \u00B7 loop" },
              { name: "Band filter", api: "BiquadFilterNode \u00B7 bandpass" },
              { name: "Static level", api: "GainNode" } ] },
            { label: "Sonic icons (join at the master)", nodes: [
              { name: "Ping / thud / burst", api: "Oscillator + noise bursts" },
              { name: "Envelope", api: "GainNode" },
              { name: "Icon direction", api: "StereoPannerNode" } ] }
          ],
          outLabel: "Output",
          out: [
            { name: "Duck", api: "GainNode \u00B7 18% while speaking" },
            { name: "Bearing", api: "StereoPannerNode" },
            { name: "Master", api: "GainNode" },
            { name: "Open-ear / bone conduction", api: "AudioContext.destination" }
          ],
          controls: [
            { k: "Distance", v: "As an object nears (4 m \u2192 0.3 m), carrier pitch rises, carrier level rises and static falls." },
            { k: "Bearing", v: "The sweep runs from \u221260\u00B0 to +60\u00B0 and pans the tone left to right." },
            { k: "Critical hazard", v: "A narrow-band static burst (bandpass, Q 9), the SOS vibration and a spoken warning. Nothing else uses this sound." },
            { k: "Speech", v: "While speech plays, the duck gain drops the tone and static to 18% so the words stay clear." }
          ]
        },
        {
          type: "rows", title: "Sonic icons and haptic patterns",
          items: [
            { k: "Clear path", v: "A two-partial harmonic ping when the forward sweep finds nothing in range." },
            { k: "Approaching", v: "A soft low-pass thud as an object crosses 1.5 m and again at 0.8 m." },
            { k: "Edge lock", v: "Double tick, vibrate [20, 40, 20], as the sweep crosses onto an object\u2019s edge." },
            { k: "Proximity", v: "Pulses tighten from every 700 ms at 1.5 m to every 120 ms at 0.3 m, scaled by the haptic level." },
            { k: "Critical hazard", v: "Vibrate [120, 60, 120, 60, 250] with the static burst. Reserved for drop-offs under 0.6 m and moving obstacles." }
          ]
        },
        {
          type: "steps",
          items: [
            { title: "Audio band", text: "Turn the dial to a comfortable carrier pitch and set the static floor heard when nothing is in range." },
            { title: "Haptics", text: "Pick Low, Balanced or High, and test each pattern. Browsers that block vibration show it on a motor visualiser." },
            { title: "Search cone", text: "Choose Room Sweep (3 m) for walking or Systematic Spiral Reach (0.8 m) for finding objects by hand." },
            { title: "Saved", text: "The profile is kept on the device (localStorage), so calibration happens once, not every session." }
          ]
        },
        {
          type: "foot",
          lines: [
            "Design intent vs prototype: the radio-filtered hazard voice needs a native build. Browsers can\u2019t route spoken voice through Web Audio, so the prototype plays a plain warning tone and an unfiltered spoken warning.",
            "The distance mapping above is the design. The browser prototype can\u2019t measure distance, so its tone follows the phone\u2019s real direction instead."
          ]
        }
      ]
    },

    /* ── SHEET 05 · Hardware ──────────────────────────────────────────── */
    {
      nav: "Hardware",
      label: "Hardware, battery, compute",
      heading: "Three depth sources, and when each one is worth its cost.",
      blocks: [
        {
          type: "matrix", wide: true,
          title: "Depth sources compared",
          corner: "Criterion",
          columns: [
            { name: "LiDAR / ToF", sub: "iPhone and iPad Pro" },
            { name: "Rear RGB + torch", sub: "with VIO or monocular depth" },
            { name: "Front TrueDepth IR", sub: "fallback" }
          ],
          rows: [
            { k: "Effective depth range", cells: [
              { v: "About 0.25\u20135 m. Apple quotes up to 5 m.", basis: "Apple spec", src: [1] },
              { v: "About 1.5\u20133 m reliable as the torch light falls off. Degrades on glass and mirrors.", basis: "Estimate" },
              { v: "About 0.15\u20131.0 m: arm\u2019s reach only.", basis: "Nominal envelope" } ] },
            { k: "Works in the dark", cells: [
              "Yes: active infrared.",
              "Only with the torch on.",
              "Yes, within its short range." ] },
            { k: "Battery and thermal", cells: [
              { v: "Lower than torch + inference: depth comes from the sensor.", basis: "Estimate" },
              { v: "Continuous torch + neural depth adds about 18\u201328% power draw and can throttle after 15\u201320 min on mid-tier phones.", basis: "Estimate" },
              { v: "Moderate; small field of view.", basis: "Estimate" } ] },
            { k: "Availability", cells: [
              "Pro models only.",
              "Any phone with a rear camera.",
              "Face ID iPhones. Other phones have an RGB front camera only." ] },
            { k: "Role in SpatialTuner", cells: [
              "Best case, used when present.",
              "Default for everyone.",
              "Fallback: close range, after the orientation gate." ] }
          ],
          notes: [
            "Design rules that follow: the torch turns on only when measured scene luminance drops below a threshold, with hysteresis so it doesn\u2019t flicker. Processing drops from 30 fps to 12 fps while the phone is stationary (design target).",
            "Values tagged Estimate are engineering estimates and design targets, not lab measurements."
          ]
        },
        {
          type: "matrix", wide: true,
          title: "Where the inference runs",
          columns: [
            { name: "On-device", sub: "WebGL2 / WebGPU, LiteRT / MediaPipe" },
            { name: "Cloud vision API" }
          ],
          rows: [
            { k: "Latency", cells: [ "Per frame, no network round trip.", { v: "About 400 ms\u20131.5 s per request.", basis: "Estimate" } ] },
            { k: "Offline", cells: [ "Works in subways and buildings with no signal.", "Fails without a connection." ] },
            { k: "Privacy", cells: [ "Frames stay on the phone.", "Frames leave the phone." ] },
            { k: "Verdict", cells: [ "Required for collision avoidance.", "Acceptable only for slow, on-demand questions." ] }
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
      heading: "When the rear camera fails, guidance pauses before it moves.",
      text: "The prototype runs the real parts of this design: the flashlight switches on from the camera\u2019s measured light level, and the front-camera gate uses on-device face detection and the gyroscope. Close-range guidance (S4) needs distance sensing, which the browser prototype doesn\u2019t have.",
      blocks: [
        {
          type: "stateMachine", wide: true, id: "6.1",
          title: "Sensor states",
          caption: "Sensor states and their exits, as implemented in the demo.",
          states: [
            { id: "S1", name: "Rear RGB", kind: "start", desc: "Default. Sweep guidance up to the chosen cone, 4 m at most." },
            { id: "S2", name: "Rear RGB + torch", desc: "Low light, torch on. The thermal clock starts." },
            { id: "S3", name: "Front: orientation gate", kind: "alert", desc: "Forward cues are blocked. Spoken corrections only." },
            { id: "S4", name: "Front: close range", desc: "Aligned with the path. Guidance within 1 m only." },
            { id: "S5", name: "No camera", kind: "safe", desc: "Permission denied or no camera. Guidance is off, and the reason is said once." }
          ],
          transitions: [
            { from: "S1", to: "S2", when: "luminance stays below the threshold for 0.5 s and the phone has a torch" },
            { from: "S1", to: "S3", when: "the rear camera fails, or it stays dark with no torch for 2 s, or the user says \u201Cswitch camera\u201D" },
            { from: "S1", to: "S5", when: "camera permission is denied or no camera exists" },
            { from: "S2", to: "S1", when: "luminance rises above the upper threshold for 2 s (hysteresis)" },
            { from: "S2", to: "S3", when: "the torch can\u2019t be switched on" },
            { from: "S3", to: "S4", when: "no face is in frame and yaw is within 25\u00B0 of the travel direction" },
            { from: "S4", to: "S3", when: "a face appears or yaw drifts past 25\u00B0" },
            { from: "S4", to: "S1", when: "the user says \u201Cswitch camera\u201D and the rear camera works" }
          ]
        },
        { type: "subhead", label: "The front-camera orientation dilemma", text: "A front camera held naturally points at the user\u2019s face, not the path." },
        { type: "text", text: "Flipping to the front sensor keeps someone moving in the dark, but a phone held at chest height points the front camera back at its owner. Forward guidance from that view would describe the user, not the hallway. The gate combines on-device face detection with a gyroscope yaw anchor, and speaks a correction until both checks pass." },
        {
          type: "rows", title: "Orientation gate: what it hears",
          items: [
            { k: "Face or upper body in frame", v: "\u201CFront camera active\u2014pointing at your face. Turn the screen away from you toward your path.\u201D" },
            { k: "Yaw more than 25\u00B0 off", v: "\u201CFront camera active\u2014angled left. Rotate slightly right to face your path.\u201D (or the reverse)" },
            { k: "Aligned", v: "\u201CFront camera active\u2014facing forward. Close-range mode only, within one meter.\u201D" }
          ]
        }
      ]
    },

    /* ── SHEET 07 · Trade-offs ────────────────────────────────────────── */
    {
      nav: "Trade-offs",
      label: "Trade-offs",
      heading: "Four decisions, and what each one costs.",
      blocks: [
        {
          type: "decisions", wide: true,
          items: [
            { title: "Audio aesthetic vs intelligibility",
              chose: "Radio static only for critical hazards. Everyday speech stays clean.",
              insteadOf: "A radio-styled voice for every cue",
              because: "Distortion signals urgency only while it\u2019s rare. Used on every cue it would cost intelligibility and lose its alarm value." },
            { title: "User agency vs motor effort",
              chose: "A rotary dial for fine control, plus a voice shortcut for every main action.",
              insteadOf: "Touch gestures only",
              because: "A cane or a bag fills one hand. Nobody should have to hold a phone steady and swipe at the same time." },
            { title: "On-device vs cloud",
              chose: "On-device inference with WebGL2 / WebGPU and LiteRT / MediaPipe.",
              insteadOf: "A cloud vision API",
              because: "Collision avoidance can\u2019t wait about 400 ms\u20131.5 s (estimate) for a round trip, and it has to work underground with no signal." },
            { title: "Calibrate first vs one size for all",
              chose: "A three-step calibration before the first walk, saved on the device.",
              insteadOf: "Fixed default thresholds",
              because: "Static tolerance, vibration sensitivity and preferred search radius differ from person to person. A default that suits one person is noise or silence to another." }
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
          principle: "The hard part wasn\u2019t adding information. It was deciding what to leave unsaid, so the room can still be heard.",
          nextLabel: "Next",
          next: [
            "Test with blind and low-vision participants, starting with calibration and the 0.6 m hazard threshold.",
            "Move the dial and the haptic motor to a wrist- or cane-mounted BLE controller, so the phone can stay in a pocket.",
            "Replace the simulated depth with LiDAR where present and on-device monocular depth elsewhere, then measure the real power and thermal cost.",
            "Build natively, so the hazard voice itself can be band-pass filtered."
          ],
          nextSheet: { label: "OPEX Allocation Tool Redesign", href: "opex-allocation.html" }
        }
      ]
    }
  ]
};
