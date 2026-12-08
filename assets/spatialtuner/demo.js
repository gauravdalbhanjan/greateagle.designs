// @ts-check
/* ══════════════════════════════════════════════════════════════════════
   SpatialTuner: live prototype for the case study (home/spatialtuner.html).
   Zero backend. Mounts into [data-sb-demo="spatialtuner"].

   Honesty rules (nothing imitated):
   - Real inputs only: camera picture, light level from its frames, flashlight,
     on-device object detection (MediaPipe, COCO: 80 everyday object types),
     face detection for a front / unlabelled camera, the gyroscope, vibration,
     speech. Anything denied or unsupported is said once, then shown as
     "Not available".
   - No true depth. "Closer" is ESTIMATED FROM SIZE: how much of the picture a
     recognised object fills, counted 25% bigger as a safety margin (lenses make
     things look farther than they are). The HUD says "Estimated from size".

   Behaviour
   - Room mode: the centre is where the phone pointed when the live view began.
     Reach mode: a recognised object fills about a quarter of the view (with the
     margin); the target is that object and "aligned" means it sits centred.
   - Aligned = silent. Off-centre: the tuning tone drifts and pans toward the
     target, and vibration pulses grow with the angle.
   - Sweep: tap Sweep and turn the phone through 90° (gyroscope) while the camera
     checks frames. Then, and only then, the double pulse [20, 40, 20] plays and
     "Sweep complete" is said.
   - Permissions are asked once. Later visits skip the check screen when the
     browser still holds the permissions.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /** @typedef {'important'|'details'} AlertStyle */
  /** @typedef {'sweep'|'closer'|'off'|'warning'} CueId */
  /** @typedef {{ carrier:number, staticFloor:number, volume:number, buzz:number, cues:Record<CueId, boolean>, alerts:AlertStyle, speak:boolean }} Profile */
  /** @typedef {'on'|'off'|'denied'|'unavailable'|'pending'} Avail */
  /** @typedef {{ label:string, x:number, y:number, w:number, h:number, score:number }} Obj */

  var SCRIPT = /** @type {HTMLScriptElement|null} */ (document.currentScript);
  var BASE = SCRIPT && SCRIPT.src ? new URL('.', SCRIPT.src).href : '../assets/spatialtuner/';
  var STORE_KEY = 'spatialtuner:profile:v3', PERM_KEY = 'spatialtuner:permissions-checked';
  var DARK = 40, BRIGHT = 110;
  var MARGIN = 1.25;                       // count objects 25% bigger: closer than they appear
  var REACH_IN = 0.25, REACH_OUT = 0.2;    // share of the picture (after the margin)
  var SWEEP_ARC = 90, SWEEP_FRAMES = 12;
  var ALIGN_REACH = 0.12, ALIGN_ROOM_DEG = 10, ROOM_FULL_DEG = 60;

  /** @type {Profile} */
  var DEFAULTS = { carrier: 330, staticFloor: 0.35, volume: 0.7, buzz: 60, cues: { sweep: true, closer: true, off: true, warning: true }, alerts: 'important', speak: true };
  var CUES = /** @type {Record<CueId, {name:string, pattern:number[], live:string}>} */ ({
    sweep:   { name: 'Sweep complete', pattern: [20, 40, 20],              live: 'Only when a 90\u00B0 sweep is done. Used for nothing else.' },
    closer:  { name: 'New / closer',   pattern: [30, 120, 30],            live: 'When a new object is found, and each time it looks closer (estimated from size).' },
    off:     { name: 'Off-centre',     pattern: [40, 300, 40, 300, 40],   live: 'Repeats while off-centre: stronger the further off. Silent when centred.' },
    warning: { name: 'Warning',        pattern: [120, 60, 120, 60, 250],  live: 'When a front camera sees your face.' }
  });
  var CUE_IDS = /** @type {CueId[]} */ (['sweep', 'closer', 'off', 'warning']);

  /** @param {number} v @param {number} a @param {number} b */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /** @param {number} a @param {number} b @param {number} t */
  function lerp(a, b, t) { return a + (b - a) * t; }
  /** @param {number} d */
  function wrap(d) { return ((d + 180) % 360 + 360) % 360 - 180; }
  /** @param {string} s */
  function cap1(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }

  function loadProfile() {
    try { var p = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (p) return /** @type {Profile} */ (Object.assign({}, DEFAULTS, p, { cues: Object.assign({}, DEFAULTS.cues, p.cues) })); } catch (e) { /* storage blocked */ }
    return /** @type {Profile} */ (JSON.parse(JSON.stringify(DEFAULTS)));
  }
  /** @param {Profile} p */
  function saveProfile(p) { try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); } catch (e) { /* blocked */ } }
  /** @param {string} k */
  function getFlag(k) { try { return !!localStorage.getItem(k); } catch (e) { return false; } }
  /** @param {string} k */
  function setFlag(k) { try { localStorage.setItem(k, '1'); } catch (e) { /* blocked */ } }

  /* ─── Audio engine ─────────────────────────────────────────────────── */
  /** @param {Profile} profile */
  function createAudio(profile) {
    var AC = window.AudioContext || /** @type {any} */ (window).webkitAudioContext;
    /** @type {AudioContext} */
    var ctx = new AC();
    var master = ctx.createGain(); master.gain.value = profile.volume; master.connect(ctx.destination);
    var duck = ctx.createGain(); duck.gain.value = 1;
    var pan = ctx.createStereoPanner(); pan.connect(master); duck.connect(pan);
    var fxPan = ctx.createStereoPanner(); fxPan.connect(master);
    var carrierGain = ctx.createGain(); carrierGain.gain.value = 0; carrierGain.connect(duck);
    var osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = profile.carrier; osc.connect(carrierGain);
    var osc2 = ctx.createOscillator(); osc2.type = 'triangle'; osc2.frequency.value = profile.carrier * 2.003;
    var osc2g = ctx.createGain(); osc2g.gain.value = 0.18; osc2.connect(osc2g); osc2g.connect(carrierGain);
    var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (var i = 0; i < len; i++) {   // pink noise (Paul Kellet)
      var w = Math.random() * 2 - 1;
      b0 = 0.99886 * b0 + w * 0.0555179; b1 = 0.99332 * b1 + w * 0.0750759; b2 = 0.969 * b2 + w * 0.153852;
      b3 = 0.8665 * b3 + w * 0.3104856; b4 = 0.55 * b4 + w * 0.5329522; b5 = -0.7616 * b5 - w * 0.016898;
      data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + w * 0.5362) * 0.11; b6 = w * 0.115926;
    }
    var noise = ctx.createBufferSource(); noise.buffer = buf; noise.loop = true;
    var band = ctx.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 1800; band.Q.value = 1.1;
    var noiseGain = ctx.createGain(); noiseGain.gain.value = 0;
    noise.connect(band); band.connect(noiseGain); noiseGain.connect(duck);
    osc.start(); osc2.start(); noise.start();
    /** @param {AudioParam} p @param {number} v @param {number} [tc] */
    function to(p, v, tc) { p.setTargetAtTime(v, ctx.currentTime, tc || 0.06); }
    /** @param {{ type?:OscillatorType, f:number, f2?:number, dur:number, gain:number, at?:number }} o */
    function tone(o) {
      var t = ctx.currentTime + (o.at || 0), g = ctx.createGain(), s = ctx.createOscillator();
      s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f, t);
      if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
      s.connect(g); g.connect(fxPan); s.start(t); s.stop(t + o.dur + 0.05);
    }
    return {
      ctx: ctx,
      /** off-centre tuning: dev -1..1 (where the target is), 0 = centred @param {number} dev @param {number} staticFloor */
      offCentre: function (dev, staticFloor) {
        var a = Math.abs(dev);
        to(osc.frequency, profile.carrier * (1 + 0.5 * a)); to(osc2.frequency, profile.carrier * (1 + 0.5 * a) * 2.003);
        to(carrierGain.gain, 0.03 + 0.12 * a);
        to(noiseGain.gain, staticFloor * (0.2 + 0.8 * a) * 0.5);
        to(band.frequency, 900 + 2200 * a, 0.12);
        to(pan.pan, clamp(dev, -1, 1));
      },
      /** calibration preview tone @param {number} f @param {number} staticFloor */
      preview: function (f, staticFloor) { to(osc.frequency, f); to(osc2.frequency, f * 2.003); to(carrierGain.gain, 0.09); to(noiseGain.gain, staticFloor * 0.4); to(pan.pan, 0); },
      silence: function () { to(carrierGain.gain, 0); to(noiseGain.gain, 0); },
      /** @param {CueId} id @param {number} k */
      cue: function (id, k) {
        var g = 0.04 + 0.12 * k;
        if (id === 'sweep') { tone({ f: 1760, dur: 0.05, gain: g }); tone({ f: 1760, dur: 0.05, gain: g, at: 0.08 }); }
        else if (id === 'closer') { tone({ f: 660, dur: 0.06, gain: g }); tone({ f: 880, dur: 0.06, gain: g, at: 0.15 }); }
        else if (id === 'off') { tone({ f: 300, dur: 0.06, gain: g * 0.8 }); }
        else { tone({ type: 'square', f: 880, f2: 660, dur: 0.12, gain: g * 0.5 }); tone({ type: 'square', f: 880, f2: 660, dur: 0.12, gain: g * 0.5, at: 0.18 }); tone({ type: 'square', f: 880, f2: 520, dur: 0.25, gain: g * 0.5, at: 0.36 }); }
      },
      /** @param {boolean} on */
      duck: function (on) { to(duck.gain, on ? 0.18 : 1, 0.08); },
      /** @param {number} v */
      volume: function (v) { to(master.gain, v); },
      close: function () { try { osc.stop(); osc2.stop(); noise.stop(); } catch (e) { /* stopped */ } return ctx.close().catch(function () {}); }
    };
  }

  /* ─── Icons (decorative; every button also has a text label) ───────── */
  var IC = {
    sweep: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 16a9 9 0 0 1 16 0"/><path d="M12 16l5-6"/><circle cx="12" cy="16" r="1.6"/></svg>',
    cam: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="3" y="7" width="18" height="12" rx="2"/><circle cx="12" cy="13" r="3.5"/><path d="M8 7l1.5-2h5L16 7"/></svg>',
    torch: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M8 3h8l-1 6H9z"/><path d="M9 9h6v12H9z"/><path d="M12 13v3"/></svg>',
    mic: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>'
  };

  /* ─── Markup (static strings only) ─────────────────────────────────── */
  /** @param {string} name @param {string} legend @param {[string,string][]} opts */
  function seg(name, legend, opts) {
    return '<fieldset class="st-seg"><legend>' + legend + '</legend>' + opts.map(function (o) {
      return '<label><input type="radio" name="' + name + '" value="' + o[0] + '"><span>' + o[1] + '</span></label>';
    }).join('') + '</fieldset>';
  }
  var PERMS = [
    ['camera', 'Camera'], ['torch', 'Flashlight'], ['orientation', 'Turning sensor (gyroscope)'],
    ['mic', 'Microphone'], ['voice', 'Voice commands'], ['vibration', 'Vibration'], ['objects', 'Object recognition'], ['battery', 'Battery level']
  ];
  var RECOG = 'Recognises about 80 everyday things, such as cups, bottles, books, chairs, phones and people. It can\u2019t recognise door handles, knobs or keys.';
  var MATRIX =
    '<div class="st-hap">' +
      '<div class="st-hap-dial"><div data-dial="buzz"></div></div>' +
      '<div class="st-hap-grid" role="radiogroup" aria-label="Cue types: pick one to feel it at the strength on the dial">' +
        CUE_IDS.map(function (id, i) {
          return '<div class="st-cell" data-cell="' + id + '">' +
            '<button type="button" class="st-cell-try" role="radio" aria-checked="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-cue="' + id + '">' +
              '<span class="st-cell-n">' + CUES[id].name + '</span><span class="st-cell-p">[' + CUES[id].pattern.join(', ') + ']</span></button>' +
            '<label class="st-cell-use"><input type="checkbox" data-use="' + id + '"><span>Use</span></label>' +
            '<p class="st-cell-live">' + CUES[id].live + '</p>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<p class="st-hap-status" data-hap-status aria-live="polite"></p>' +
    '</div>';

  var MARKUP =
    '<div class="st-intro" data-stage="intro">' +
      '<p class="st-title"><span class="st-dot" aria-hidden="true"></span>SpatialTuner \u00B7 live prototype</p>' +
      '<p class="st-lede">Point your phone around. It recognises everyday objects, tells you which way they are, and lets you know when one is within reach. Centred means silence.</p>' +
      '<ul class="st-facts">' +
        '<li>Opens full screen. The first time, it asks for camera, turning sensor and microphone; after that it starts straight away.</li>' +
        '<li>\u201CCloser\u201D is estimated from how big an object looks, not measured. It counts things a little nearer than they look, to be safe.</li>' +
        '<li>' + RECOG + '</li>' +
      '</ul>' +
      '<button type="button" class="st-btn st-btn--go" data-act="start">Start the demo</button>' +
    '</div>' +

    '<div class="st-hud" data-hud hidden>' +
      '<div class="st-view">' +
        '<video class="st-video" data-video playsinline muted hidden></video>' +
        '<canvas class="st-overlay" data-overlay aria-hidden="true" hidden></canvas>' +
        '<div class="st-nocam" data-nocam hidden><p class="st-nocam-t">No camera picture</p><p class="st-nocam-r" data-nocam-r></p></div>' +
      '</div>' +

      '<div class="st-pills st-pills--tl" aria-label="Status">' +
        '<span class="st-pill st-pill--cam" data-pill="camera">Camera: starting\u2026</span>' +
        '<span class="st-pill" data-pill="torch" hidden></span>' +
        '<span class="st-pill" data-pill="mode" hidden></span>' +
        '<span class="st-pill st-pill--na" data-pill="na" hidden></span>' +
      '</div>' +
      '<button type="button" class="st-btn st-btn--exit" data-act="exit">Exit</button>' +

      '<p class="st-readout" data-readout aria-live="off" hidden><b data-ro-main></b><span data-ro-sub></span></p>' +
      '<p class="st-toast" data-toast aria-hidden="true" hidden></p>' +

      '<div class="st-strip" role="group" aria-label="Controls" data-strip hidden>' +
        '<button type="button" class="st-ib" data-act="sweep">' + IC.sweep + '<span data-ib-l="sweep">Sweep</span></button>' +
        '<button type="button" class="st-ib" data-act="switch">' + IC.cam + '<span>Switch camera</span></button>' +
        '<button type="button" class="st-ib" data-act="torch" aria-pressed="false">' + IC.torch + '<span data-ib-l="torch">Flashlight</span></button>' +
        '<button type="button" class="st-ib" data-act="mic" aria-pressed="false">' + IC.mic + '<span data-ib-l="mic">Voice</span></button>' +
        '<button type="button" class="st-ib" data-act="settings" aria-expanded="false" aria-controls="st-sheet">' + IC.gear + '<span>Settings</span></button>' +
      '</div>' +

      /* first-visit permission check */
      '<section class="st-card st-panel" data-stage="perm" hidden aria-labelledby="st-perm-h">' +
        '<h2 class="st-panel-h" id="st-perm-h" tabindex="-1">Checking what this device allows</h2>' +
        '<p class="st-help">Your browser asks once. Each line shows the real result.</p>' +
        '<ul class="st-perms">' + PERMS.map(function (p) { return '<li data-perm="' + p[0] + '"><span class="st-perm-n">' + p[1] + '</span><span class="st-tag" data-tag>Checking\u2026</span><span class="st-perm-r" data-reason></span></li>'; }).join('') + '</ul>' +
        '<p class="st-help">' + RECOG + '</p>' +
        '<p class="st-help" data-perm-note></p>' +
        '<div class="st-row st-row--nav"><button type="button" class="st-btn st-btn--go" data-act="perm-next" disabled>Start</button></div>' +
      '</section>' +

      /* settings sheet (opened on purpose; closes back to the full view) */
      '<section class="st-card st-sheet" id="st-sheet" data-sheet hidden aria-labelledby="st-sheet-h">' +
        '<div class="st-sheet-top"><h2 class="st-panel-h" id="st-sheet-h" tabindex="-1">Settings</h2><button type="button" class="st-btn st-btn--ghost" data-act="settings-close">Close</button></div>' +
        '<h3 class="st-sub">Buzz: strength and cues</h3>' + MATRIX +
        '<h3 class="st-sub">Sound</h3>' +
        '<div class="st-row"><div data-dial="carrier"></div><div class="st-sound">' +
          '<label class="st-range"><span>Background hiss</span><input type="range" min="0" max="100" step="1" data-ctl="static"><output data-out="static"></output></label>' +
          '<label class="st-range"><span>Sound level</span><input type="range" min="0" max="100" step="1" data-ctl="volume"><output data-out="volume"></output></label>' +
        '</div></div>' +
        '<h3 class="st-sub">Alerts</h3>' +
        seg('st-alerts', 'Alert style', [['important', 'Only important'], ['details', 'Extra details']]) +
        '<label class="st-check"><input type="checkbox" data-ctl="speak"><span>Read alerts out loud</span></label>' +
        '<h3 class="st-sub">Device check</h3><ul class="st-perms st-perms--s" data-perm-copy></ul>' +
        '<h3 class="st-sub">Recent alerts</h3><ol class="st-log" data-log role="log" aria-live="polite" aria-relevant="additions"></ol>' +
      '</section>' +
    '</div>' +
    '<p class="st-sr" aria-live="assertive" data-alert></p>';

  /** @param {Element} host */
  function mount(host) {
    if (host.getAttribute('data-ready')) return;
    host.setAttribute('data-ready', '1');
    var root = document.createElement('div');
    root.className = 'st';
    root.innerHTML = MARKUP;            // static markup only
    host.innerHTML = '';
    host.appendChild(root);
    run(root);
  }

  /* ─── Rotary dial ──────────────────────────────────────────────────── */
  /** @param {Element} el @param {{ label:string, min:number, max:number, step:number, value:number, text:(v:number)=>string, onInput:(v:number)=>void, size?:number }} o */
  function makeDial(el, o) {
    var size = o.size || 150, R = size / 2, value = o.value, dragging = false, ticks = '';
    for (var i = 0; i <= 24; i++) {
      var a = (-135 + i * 11.25) * Math.PI / 180, r1 = R - 6, r2 = R - (i % 6 === 0 ? 16 : 11);
      ticks += '<line x1="' + (R + r1 * Math.sin(a)).toFixed(1) + '" y1="' + (R - r1 * Math.cos(a)).toFixed(1) + '" x2="' + (R + r2 * Math.sin(a)).toFixed(1) + '" y2="' + (R - r2 * Math.cos(a)).toFixed(1) + '"/>';
    }
    el.innerHTML = '<div class="st-dial" tabindex="0" role="slider" style="--d:' + size + 'px">' +
      '<svg viewBox="0 0 ' + size + ' ' + size + '" aria-hidden="true" focusable="false">' +
        '<circle class="st-dial-ring" cx="' + R + '" cy="' + R + '" r="' + (R - 3) + '"/><g class="st-dial-ticks">' + ticks + '</g>' +
        '<circle class="st-dial-knob" cx="' + R + '" cy="' + R + '" r="' + (R * 0.56) + '"/>' +
        '<g class="st-dial-ptr"><line x1="' + R + '" y1="' + (R - R * 0.18) + '" x2="' + R + '" y2="' + (R - R * 0.5) + '"/></g>' +
      '</svg><span class="st-dial-val" aria-hidden="true"></span></div><p class="st-dial-lbl" aria-hidden="true"></p>';
    var dial = /** @type {HTMLElement} */ (el.querySelector('.st-dial'));
    var ptr = /** @type {SVGGElement} */ (el.querySelector('.st-dial-ptr'));
    var val = /** @type {HTMLElement} */ (el.querySelector('.st-dial-val'));
    /** @type {HTMLElement} */ (el.querySelector('.st-dial-lbl')).textContent = o.label;
    dial.setAttribute('aria-label', o.label);
    dial.setAttribute('aria-valuemin', String(o.min)); dial.setAttribute('aria-valuemax', String(o.max));
    /** @param {number} v @param {boolean} [emit] */
    function set(v, emit) {
      var nv = clamp(Math.round(v / o.step) * o.step, o.min, o.max), changed = nv !== value;
      value = nv;
      ptr.setAttribute('transform', 'rotate(' + (-135 + ((value - o.min) / (o.max - o.min)) * 270).toFixed(1) + ' ' + R + ' ' + R + ')');
      dial.setAttribute('aria-valuenow', String(value)); dial.setAttribute('aria-valuetext', o.text(value));
      val.textContent = o.text(value);
      if (emit && changed) o.onInput(value);
    }
    /** @param {PointerEvent} e */
    function fromPointer(e) {
      var r = dial.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      set(o.min + ((clamp(Math.atan2(dx, -dy) * 180 / Math.PI, -135, 135) + 135) / 270) * (o.max - o.min), true);
    }
    dial.addEventListener('pointerdown', function (e) { dragging = true; try { dial.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } fromPointer(e); dial.focus(); });
    dial.addEventListener('pointermove', function (e) { if (dragging) fromPointer(e); });
    dial.addEventListener('pointerup', function () { dragging = false; });
    dial.addEventListener('pointercancel', function () { dragging = false; });
    dial.addEventListener('wheel', function (e) { e.preventDefault(); set(value + (e.deltaY < 0 ? o.step : -o.step), true); }, { passive: false });
    dial.addEventListener('keydown', function (e) {
      var big = (o.max - o.min) / 10, k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowUp') set(value + o.step, true);
      else if (k === 'ArrowLeft' || k === 'ArrowDown') set(value - o.step, true);
      else if (k === 'PageUp') set(value + big, true);
      else if (k === 'PageDown') set(value - big, true);
      else if (k === 'Home') set(o.min, true);
      else if (k === 'End') set(o.max, true);
      else return;
      e.preventDefault();
    });
    value = NaN; set(o.value, false);
    return { set: set, get: function () { return value; } };
  }

  /* ─── The demo ─────────────────────────────────────────────────────── */
  /** @param {HTMLElement} root */
  function run(root) {
    /** @param {string} s */
    function $(s) { return /** @type {HTMLElement} */ (root.querySelector(s)); }
    /** @param {string} s */
    function $$(s) { return /** @type {NodeListOf<HTMLInputElement>} */ (root.querySelectorAll(s)); }

    var profile = loadProfile();
    /** @type {ReturnType<typeof createAudio>|null} */
    var audio = null;
    var stage = 'intro', raf = 0, alive = true, active = false, native = false;
    /* Desktop Chrome has navigator.vibrate() but no motor and still returns true, so a touch screen is required too. */
    var hasApi = typeof navigator.vibrate === 'function';
    var canVibrate = hasApi && navigator.maxTouchPoints > 0 && window.matchMedia('(pointer: coarse)').matches;
    /** @type {Record<string, {s:Avail, why:string, text:string}>} */
    var cap = {};
    var told = new Set();

    /* camera + detection */
    /** @type {MediaStream|null} */
    var stream = null;
    /** @type {'environment'|'user'} */
    var wantFacing = 'environment';
    var facing = '';                    // as reported by the browser: 'environment' | 'user' | ''
    var torchCapable = false, torchOn = false, torchManual = false, torchSince = 0;
    var lumaAvg = -1, darkSince = 0, procTimer = 0, fps = 30, lastMotionAt = 0, motionSeen = false, frameNo = 0;
    /** @type {any} */ var objDet = null;
    /** @type {any} */ var faceDet = null;
    /** @type {any} */ var vision = null;
    var objState = 'off', faceState = 'off';   // off | loading | ready | failed
    /** @type {Obj[]} */ var objects = [];
    /** @type {Obj|null} */ var target = null;
    var faceSeen = false;
    var lumaCanvas = document.createElement('canvas'); lumaCanvas.width = 32; lumaCanvas.height = 24;

    /* direction */
    var yaw = /** @type {number|null} */ (null), yawAnchor = /** @type {number|null} */ (null), orientationSeen = false;
    var lastYaw = /** @type {number|null} */ (null), unwrapped = 0;
    /** @type {{min:number,max:number,frames:number,seen:Set<string>}|null} */
    var sweep = null;

    /* behaviour state */
    var mode = 'room', level = -1, lastOffPulse = 0, buzzBusyUntil = 0, lastFaceGate = /** @type {boolean|null} */ (null), lastDark = /** @type {boolean|null} */ (null);
    /* announcements: a new object is read at once (interrupting), after it has been steady for a moment */
    var announced = '', candidate = '', candidateSince = 0, lastSeenAt = 0;
    var STEADY_MS = 250, FORGET_MS = 1500;

    /* voice */
    var SR = /** @type {any} */ (window).SpeechRecognition || /** @type {any} */ (window).webkitSpeechRecognition;
    /** @type {any} */ var recog = null;
    var listening = false, speaking = false;
    /** @type {string[]} */ var queue = [];
    var battery = '';

    var overlay = /** @type {HTMLCanvasElement} */ ($('[data-overlay]'));
    var video = /** @type {HTMLVideoElement} */ ($('[data-video]'));
    /** @type {Comment|null} */ var placeholder = null;
    /** @type {Element[]} */ var inerted = [];

    /* ── captions, toast, speech ── */
    var toastTimer = 0;
    /** @param {string} text @param {'info'|'warn'|'alert'} [kind] */
    function caption(text, kind) {
      var log = $('[data-log]'), li = document.createElement('li'), t = new Date();
      li.className = 'st-cue st-cue--' + (kind || 'info');
      var time = document.createElement('span'); time.className = 'st-cue-t';
      time.textContent = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0');
      var msg = document.createElement('span'); msg.textContent = text;
      li.appendChild(time); li.appendChild(msg);
      log.insertBefore(li, log.firstChild);
      while (log.children.length > 12) log.removeChild(/** @type {Node} */ (log.lastChild));
      $('[data-alert]').textContent = text;                 // screen readers hear every alert once
      var toast = $('[data-toast]');                          // sighted users see it briefly, then the view is clear again
      toast.textContent = text; toast.hidden = false; toast.className = 'st-toast st-toast--' + (kind || 'info');
      clearTimeout(toastTimer); toastTimer = window.setTimeout(function () { toast.hidden = true; }, kind === 'warn' || kind === 'alert' ? 6000 : 3500);
    }
    /** @param {string} text @param {'info'|'warn'|'alert'} [kind] @param {boolean} [interrupt] cut off whatever is being said and speak this now */
    function say(text, kind, interrupt) {
      caption(text, kind);
      if (!profile.speak || !('speechSynthesis' in window)) return;
      if (kind === 'alert' || interrupt) {
        queue = []; speechGen++;                     // stale utterances' end events are ignored
        window.speechSynthesis.cancel(); speaking = false;
      }
      if (queue.indexOf(text) < 0) queue.push(text);
      if (!speaking) nextSpeech();
    }
    var speechGen = 0;
    function nextSpeech() {
      var text = queue.shift(); if (!text || !alive || !active) return;
      var gen = speechGen;
      var u = new SpeechSynthesisUtterance(text); u.rate = 1.15; u.lang = 'en-US';
      u.onstart = function () { if (gen === speechGen) { speaking = true; if (audio) audio.duck(true); } };
      u.onend = u.onerror = function () { if (gen !== speechGen) return; speaking = false; if (audio) audio.duck(false); setTimeout(nextSpeech, 60); };
      speaking = true;
      window.speechSynthesis.speak(u);
    }
    /** @param {string} key @param {string} text */
    function tellOnce(key, text) { if (told.has(key)) return; told.add(key); say(text, 'warn'); }

    /* ── capability record ── */
    var LABEL = { on: 'ON', off: 'OFF', denied: 'Denied', unavailable: 'Not available', pending: 'Checking\u2026' };
    /** @param {string} key @param {Avail} s @param {string} [why] @param {string} [onText] */
    function setCap(key, s, why, onText) {
      var label = s === 'on' && onText ? onText : LABEL[s];
      cap[key] = { s: s, why: why || '', text: label };
      root.querySelectorAll('[data-perm="' + key + '"]').forEach(function (li) {
        var tag = /** @type {HTMLElement} */ (li.querySelector('[data-tag]'));
        tag.textContent = label; tag.className = 'st-tag st-tag--' + s;
        /** @type {HTMLElement} */ (li.querySelector('[data-reason]')).textContent = why || '';
      });
      if (s === 'denied' || s === 'unavailable') {
        var name = (PERMS.find(function (p) { return p[0] === key; }) || [key, key])[1];
        tellOnce(key + ':' + s, name + ': ' + (s === 'denied' ? 'not allowed' : 'not available') + (why ? '. ' + why : '.'));
      }
      updateHud(true);
    }

    /* ── buzz: real vibration only ── */
    /** @param {CueId} id @param {boolean} [force] @param {number[]} [patternOverride] */
    function cue(id, force, patternOverride) {
      if (!force && !profile.cues[id]) return;
      var k = profile.buzz / 100;
      var scaled = id === 'sweep' ? CUES.sweep.pattern.slice()      // the handshake is always exactly [20, 40, 20]
        : (patternOverride || CUES[id].pattern).map(function (v, i) { return i % 2 === 0 ? Math.round(v * lerp(0.5, 1.6, k)) : v; });
      if (audio) audio.cue(id, k);
      var vibrated = false;
      if (canVibrate) { try { vibrated = navigator.vibrate(scaled); } catch (e) { vibrated = false; } }
      // a new vibrate() call cancels the running one, so the off-centre pulses wait until this cue has finished
      if (vibrated) buzzBusyUntil = performance.now() + scaled.reduce(function (a, b) { return a + b; }, 0) + 80;
      if (force) {
        $('[data-hap-status]').textContent = vibrated
          ? 'Vibrating: ' + CUES[id].name + (id === 'sweep' ? '' : ' at ' + profile.buzz + '%') + ' [' + scaled.join(', ') + ' ms]'
          : 'Not vibrating: this device can\u2019t vibrate. Played the ' + CUES[id].name.toLowerCase() + ' sound only.';
      }
    }

    /* ── settings controls ── */
    var carrierDial = makeDial($('[data-dial="carrier"]'), {
      label: 'Tone pitch', min: 180, max: 520, step: 10, value: profile.carrier,
      text: function (v) { return (v < 280 ? 'Low' : v < 420 ? 'Medium' : 'High') + ' (' + v + ' Hz)'; },
      onInput: function (v) { profile.carrier = v; saveProfile(profile); previewUntil = performance.now() + 1200; }
    });
    var previewUntil = 0, lastBuzzPlay = 0;
    var hap = /** @type {HTMLElement} */ (root.querySelector('.st-hap'));
    var buzzDial = makeDial($('[data-dial="buzz"]'), {
      label: 'Buzz strength', min: 0, max: 100, step: 5, value: profile.buzz,
      text: function (v) { return (v < 34 ? 'Gentle' : v < 67 ? 'Medium' : 'Strong') + ' ' + v + '%'; },
      onInput: function (v) {
        profile.buzz = v; saveProfile(profile);
        var now = performance.now();
        if (now - lastBuzzPlay > 350) { lastBuzzPlay = now; cue(selectedCue(), true); }
      }
    });
    function selectedCue() { var b = hap.querySelector('[role="radio"][aria-checked="true"]'); return /** @type {CueId} */ (b ? b.getAttribute('data-cue') : 'sweep'); }
    var cueBtns = /** @type {HTMLElement[]} */ (Array.prototype.slice.call(hap.querySelectorAll('[role="radio"]')));
    /** @param {HTMLElement} b @param {boolean} play */
    function pickCue(b, play) {
      cueBtns.forEach(function (x) { var on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; /** @type {HTMLElement} */ (x.closest('.st-cell')).classList.toggle('is-on', on); });
      if (play) { b.focus(); cue(/** @type {CueId} */ (b.getAttribute('data-cue')), true); }
    }
    cueBtns.forEach(function (b, i) {
      b.addEventListener('click', function () { pickCue(b, true); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, j = i;
        if (k === 'ArrowRight') j = i % 2 === 0 ? i + 1 : i; else if (k === 'ArrowLeft') j = i % 2 === 1 ? i - 1 : i;
        else if (k === 'ArrowDown') j = i < 2 ? i + 2 : i; else if (k === 'ArrowUp') j = i >= 2 ? i - 2 : i;
        else if (k === ' ' || k === 'Enter') { e.preventDefault(); cue(/** @type {CueId} */ (b.getAttribute('data-cue')), true); return; }
        else return;
        e.preventDefault(); pickCue(cueBtns[j], true);
      });
    });
    pickCue(cueBtns[0], false);
    hap.querySelectorAll('[data-use]').forEach(function (c) {
      var id = /** @type {CueId} */ (c.getAttribute('data-use'));
      /** @type {HTMLInputElement} */ (c).checked = profile.cues[id];
      c.addEventListener('change', function () { profile.cues[id] = /** @type {HTMLInputElement} */ (c).checked; saveProfile(profile); });
    });
    $('[data-hap-status]').textContent = canVibrate ? 'Pick a cue to feel it.' : 'This device can\u2019t vibrate. Cues play as sound only.';
    function syncControls() {
      /** @type {HTMLInputElement} */ ($('[data-ctl="static"]')).value = String(Math.round(profile.staticFloor * 100));
      $('[data-out="static"]').textContent = Math.round(profile.staticFloor * 100) + '%';
      /** @type {HTMLInputElement} */ ($('[data-ctl="volume"]')).value = String(Math.round(profile.volume * 100));
      $('[data-out="volume"]').textContent = Math.round(profile.volume * 100) + '%';
      $$('input[name="st-alerts"]').forEach(function (r) { r.checked = r.value === profile.alerts; });
      /** @type {HTMLInputElement} */ ($('[data-ctl="speak"]')).checked = profile.speak;
      carrierDial.set(profile.carrier, false); buzzDial.set(profile.buzz, false);
    }
    $('[data-ctl="static"]').addEventListener('input', function (e) { profile.staticFloor = +(/** @type {HTMLInputElement} */ (e.target)).value / 100; saveProfile(profile); previewUntil = performance.now() + 1200; syncControls(); });
    $('[data-ctl="volume"]').addEventListener('input', function (e) { profile.volume = +(/** @type {HTMLInputElement} */ (e.target)).value / 100; if (audio) audio.volume(profile.volume); saveProfile(profile); syncControls(); });
    $$('input[name="st-alerts"]').forEach(function (r) { r.addEventListener('change', function () { profile.alerts = /** @type {AlertStyle} */ (r.value); saveProfile(profile); }); });
    $('[data-ctl="speak"]').addEventListener('change', function (e) { profile.speak = /** @type {HTMLInputElement} */ (e.target).checked; if (!profile.speak && 'speechSynthesis' in window) { window.speechSynthesis.cancel(); queue = []; } saveProfile(profile); });

    /** @param {string} s */
    function showStage(s) {
      stage = s;
      root.querySelectorAll('[data-stage]').forEach(function (el) { /** @type {HTMLElement} */ (el).hidden = el.getAttribute('data-stage') !== s; });
      /** @type {HTMLElement} */ ($('[data-hud]')).hidden = s === 'intro';
      /** @type {HTMLElement} */ ($('[data-strip]')).hidden = s !== 'live';
      /** @type {HTMLElement} */ ($('[data-readout]')).hidden = s !== 'live';
      root.classList.toggle('is-live', s === 'live');
    }
    /** @param {boolean} open */
    function setSheet(open) {
      var sh = $('[data-sheet]'); sh.hidden = !open;
      $('[data-act="settings"]').setAttribute('aria-expanded', String(open));
      if (open) {
        var copy = $('[data-perm-copy]'); while (copy.firstChild) copy.removeChild(copy.firstChild);
        PERMS.forEach(function (p) {
          var c = cap[p[0]], li = document.createElement('li'); li.setAttribute('data-perm', p[0]);
          var n = document.createElement('span'); n.className = 'st-perm-n'; n.textContent = p[1];
          var t = document.createElement('span'); t.setAttribute('data-tag', ''); t.className = 'st-tag st-tag--' + (c ? c.s : 'pending'); t.textContent = c ? c.text : 'Checking\u2026';
          var r = document.createElement('span'); r.className = 'st-perm-r'; r.setAttribute('data-reason', ''); r.textContent = c ? c.why : '';
          li.appendChild(n); li.appendChild(t); li.appendChild(r); copy.appendChild(li);
        });
        $('#st-sheet-h').focus();
      } else /** @type {HTMLElement} */ ($('[data-act="settings"]')).focus();
    }

    /* ── full screen on the same tap ── */
    function enterHud() {
      if (active) return;
      active = true;
      placeholder = document.createComment('spatialtuner');
      /** @type {Node} */ (root.parentNode).insertBefore(placeholder, root);
      document.body.appendChild(root);
      inerted = Array.prototype.filter.call(document.body.children, function (/** @type {Element} */ el) { return el !== root && !el.hasAttribute('inert') && el.tagName !== 'SCRIPT'; });
      inerted.forEach(function (el) { el.setAttribute('inert', ''); });
      root.classList.add('is-active');
      document.documentElement.classList.add('st-lock');
      native = false;
      if (root.requestFullscreen) root.requestFullscreen({ navigationUI: 'hide' }).then(function () { native = true; }).catch(function () { native = false; });
    }
    function leaveHud() {
      if (!active) return;
      active = false;
      if (document.fullscreenElement === root && document.exitFullscreen) document.exitFullscreen().catch(function () {});
      native = false;
      root.classList.remove('is-active', 'is-live', 'is-cam');
      document.documentElement.classList.remove('st-lock');
      inerted.forEach(function (el) { el.removeAttribute('inert'); }); inerted = [];
      if (placeholder && placeholder.parentNode) { placeholder.parentNode.insertBefore(root, placeholder); placeholder.parentNode.removeChild(placeholder); }
      placeholder = null;
    }

    /* ── start: full screen, permissions (asked once), live ── */
    /** @param {string} name @returns {Promise<string>} */
    function query(name) {
      var P = /** @type {any} */ (navigator).permissions;
      if (!P || !P.query) return Promise.resolve('unknown');
      return P.query({ name: name }).then(/** @param {any} r */ function (r) { return String(r.state); }).catch(function () { return 'unknown'; });
    }
    function start() {
      enterHud();
      var orientationAsk = askOrientation();          // iOS: must be inside the tap
      if (!audio) { try { audio = createAudio(profile); } catch (e) { audio = null; } }
      else if (audio.ctx.state === 'suspended') audio.ctx.resume();
      if (!raf) raf = requestAnimationFrame(tick);
      PERMS.forEach(function (p) { setCap(p[0], 'pending'); });
      syncControls();
      Promise.all([query('camera'), SR ? query('microphone') : Promise.resolve('n/a')]).then(function (st) {
        var firstTime = !getFlag(PERM_KEY) || st[0] === 'prompt' || st[1] === 'prompt';
        if (firstTime) { showStage('perm'); $('#st-perm-h').focus(); }
        else { showStage('live'); }
        if (!audio) tellOnce('sound', 'Sound: not available in this browser.');
        checkStatic();
        orientationAsk
          .then(function () { return startCamera('environment', true); })
          .then(function () { return SR ? askMic() : Promise.resolve(); })
          .then(function () {
            if (firstTime) {
              /** @type {HTMLButtonElement} */ ($('[data-act="perm-next"]')).disabled = false;
              $('[data-perm-note]').textContent = 'You won\u2019t see this check again on this device unless a permission changes. To change a Denied item, allow it in the browser\u2019s site settings, then start again.';
            } else enterLive();
          });
      });
    }
    function checkStatic() {
      if (canVibrate) setCap('vibration', 'on', 'This device can vibrate.', 'Available');
      else setCap('vibration', 'unavailable', !hasApi ? 'iPhone and iPad browsers can\u2019t vibrate.' : 'This device has no vibration motor.');
      if (!SR) { setCap('voice', 'unavailable', 'This browser has no speech recognition.'); setCap('mic', 'off', 'Not needed: voice commands aren\u2019t supported here.', ''); }
      else if (!window.isSecureContext) setCap('voice', 'unavailable', 'Needs a secure (https) page.');
      else setCap('voice', 'off', 'Supported. Turn it on with the Voice button.');
      var nav = /** @type {any} */ (navigator);
      if (nav.getBattery) nav.getBattery().then(/** @param {any} b */ function (b) { battery = Math.round(b.level * 100) + '%' + (b.charging ? ', charging' : ''); setCap('battery', 'on', battery, battery); })
        .catch(function () { setCap('battery', 'unavailable', 'This browser didn\u2019t share it.'); });
      else setCap('battery', 'unavailable', 'This browser doesn\u2019t share the battery level.');
    }
    /** @returns {Promise<void>} */
    function askOrientation() {
      var DOE = /** @type {any} */ (window).DeviceOrientationEvent;
      if (!DOE) { setCap('orientation', 'unavailable', 'This browser has no turning sensor access.'); return Promise.resolve(); }
      function listen() {
        window.addEventListener('deviceorientation', onOrient); window.addEventListener('devicemotion', onMotion);
        setTimeout(function () { if (!orientationSeen) setCap('orientation', 'unavailable', 'This device didn\u2019t report any turning (computers usually have no gyroscope).'); }, 1500);
      }
      if (typeof DOE.requestPermission === 'function') {
        return DOE.requestPermission().then(/** @param {string} s */ function (s) {
          if (s === 'granted') listen();
          else if (s === 'denied') setCap('orientation', 'denied', 'The browser answered \u201Cdenied\u201D for motion access.');
          else setCap('orientation', 'unavailable', 'The browser gave no answer for motion access.');
        }).catch(/** @param {any} e */ function (e) { setCap('orientation', 'unavailable', 'The browser couldn\u2019t ask for motion access' + (e && e.name ? ' (' + e.name + ')' : '') + '.'); });
      }
      listen(); return Promise.resolve();
    }
    /** @returns {Promise<void>} */
    function askMic() {
      if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { setCap('mic', 'unavailable', 'Needs a secure (https) page.'); return Promise.resolve(); }
      return navigator.mediaDevices.getUserMedia({ audio: true }).then(function (s) {
        s.getTracks().forEach(function (t) { t.stop(); });
        setCap('mic', 'on', 'Allowed. Used only while voice commands are on.', 'Allowed');
      }).catch(function (e) {
        if (e && e.name === 'NotAllowedError') setCap('mic', 'denied', 'Microphone access was not allowed.');
        else setCap('mic', 'unavailable', 'No microphone found.');
        if (cap.voice && cap.voice.s !== 'unavailable') setCap('voice', 'unavailable', 'Needs the microphone.');
      });
    }
    function enterLive() {
      setFlag(PERM_KEY);
      showStage('live');
      yawAnchor = yaw;                              // room centre = where the phone points now; no setup
      /** @type {HTMLElement} */ ($('[data-act="sweep"]')).focus();
      say(orientationSeen ? 'Ready. Point the phone around. Silence means centred. Tap Sweep and turn a quarter circle to scan the room.'
        : 'Ready. Point the phone around. Centring uses recognised objects only, because the turning sensor isn\u2019t available.');
      updateHud(true);
    }
    function teardown() {
      stopCamera(); stopListening();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      speaking = false; queue = [];
      if (audio) { var a = audio; audio = null; a.close(); }
      if (raf) cancelAnimationFrame(raf); raf = 0;
      window.removeEventListener('deviceorientation', onOrient); window.removeEventListener('devicemotion', onMotion);
      orientationSeen = false; yaw = null; yawAnchor = null; lastYaw = null; sweep = null; told.clear(); cap = {};
      if (objDet) { try { objDet.close(); } catch (e) { /* ignore */ } } objDet = null; objState = 'off';
      if (faceDet) { try { faceDet.close(); } catch (e) { /* ignore */ } } faceDet = null; faceState = 'off';
      setSheet(false); /** @type {HTMLElement} */ ($('[data-sheet]')).hidden = true;
    }
    function exitDemo() { teardown(); leaveHud(); showStage('intro'); /** @type {HTMLElement} */ ($('[data-act="start"]')).focus(); }

    root.addEventListener('click', function (e) {
      var t = /** @type {HTMLElement} */ (e.target).closest('[data-act]'); if (!t || /** @type {HTMLButtonElement} */ (t).disabled) return;
      var act = t.getAttribute('data-act');
      if (act === 'start') start();
      else if (act === 'perm-next') enterLive();
      else if (act === 'exit') exitDemo();
      else if (act === 'settings') setSheet($('[data-sheet]').hidden);
      else if (act === 'settings-close') setSheet(false);
      else if (act === 'mic') toggleListening();
      else if (act === 'switch') switchCamera();
      else if (act === 'torch') { torchManual = true; setTorch(!torchOn, true); }
      else if (act === 'sweep') startSweep();
    });
    document.addEventListener('fullscreenchange', function () { if (active && native && document.fullscreenElement !== root) exitDemo(); });
    root.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape' || !active) return;
      if (!$('[data-sheet]').hidden) { setSheet(false); return; }
      if (!native) exitDemo();
    });

    /* ── camera ── */
    /** @param {'environment'|'user'} want @param {boolean} [first] @returns {Promise<void>} */
    function startCamera(want, first) {
      stopCamera();
      wantFacing = want;
      setCap('camera', 'pending'); setCap('torch', 'pending');
      if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        var why = !window.isSecureContext ? 'The camera needs a secure (https) page.' : 'This browser can\u2019t use a camera.';
        setCap('camera', 'unavailable', why); setCap('torch', 'unavailable', 'Needs the camera.'); setCap('objects', 'unavailable', 'Needs the camera.'); noCamera(why);
        return Promise.resolve();
      }
      return navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: want }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(function (s) {
        if (!alive || !active) { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        stream = s; video.srcObject = s; video.hidden = false; overlay.hidden = false;
        /** @type {HTMLElement} */ ($('[data-nocam]')).hidden = true;
        video.play().catch(function () {});
        var track = s.getVideoTracks()[0], settings = /** @type {any} */ (track.getSettings ? track.getSettings() : {});
        facing = settings.facingMode === 'environment' || settings.facingMode === 'user' ? settings.facingMode : '';
        video.classList.toggle('is-mirror', facing !== 'environment');
        var caps = /** @type {any} */ (track.getCapabilities ? track.getCapabilities() : {});
        torchCapable = !!caps.torch; torchOn = false; torchManual = false;
        setCap('camera', 'on', facingText() + '.', 'ON (' + facingShort() + ')');
        if (torchCapable) setCap('torch', 'off', 'Turns on by itself when it\u2019s dark.', 'Available');
        else setCap('torch', 'unavailable', facing === 'environment' ? 'This phone\u2019s flashlight can\u2019t be controlled from the browser.' : 'Only back cameras have a flashlight.');
        if (!first && facing && facing !== want) tellOnce('nocam:' + want, 'This device has no ' + (want === 'user' ? 'front' : 'back') + ' camera. Still using: ' + facingShort() + '.');
        else if (!first) say('Camera switched. ' + facingText() + '.');
        root.classList.add('is-cam');
        loadDetectors();
        process(); updateHud(true);
      }).catch(function (err) {
        var denied = err && err.name === 'NotAllowedError';
        var why = denied ? 'Camera access was not allowed.' : 'No camera was found.';
        setCap('camera', denied ? 'denied' : 'unavailable', why); setCap('torch', 'unavailable', 'Needs the camera.'); setCap('objects', 'unavailable', 'Needs the camera.');
        noCamera(why);
      });
    }
    /** @param {string} why */
    function noCamera(why) {
      video.hidden = true; overlay.hidden = true; root.classList.remove('is-cam');
      /** @type {HTMLElement} */ ($('[data-nocam]')).hidden = false;
      $('[data-nocam-r]').textContent = why;
      updateHud(true);
    }
    function facingShort() { return facing === 'environment' ? 'Back' : facing === 'user' ? 'Front' : 'direction not reported'; }
    function facingText() { return facing === 'environment' ? 'Back camera' : facing === 'user' ? 'Front camera, facing you' : 'This camera doesn\u2019t say which way it faces (usual for computer webcams)'; }
    function switchCamera() {
      if (!cap.camera || cap.camera.s === 'denied') { say('The camera wasn\u2019t allowed, so it can\u2019t be switched.'); return; }
      startCamera(wantFacing === 'environment' ? 'user' : 'environment');
    }
    function stopCamera() {
      if (procTimer) { clearTimeout(procTimer); procTimer = 0; }
      if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
      video.srcObject = null; torchOn = false; torchCapable = false; faceSeen = false; lumaAvg = -1; facing = '';
      objects = []; target = null; level = -1; lastFaceGate = null; lastDark = null; announced = ''; candidate = '';
    }
    /** @param {boolean} on @param {boolean} [byUser] */
    function setTorch(on, byUser) {
      if (!stream || !torchCapable) { if (byUser) say('Flashlight: not available. ' + (cap.torch ? cap.torch.why : '')); return; }
      var track = stream.getVideoTracks()[0];
      track.applyConstraints(/** @type {any} */ ({ advanced: [{ torch: on }] })).then(function () {
        torchOn = on; if (on) torchSince = performance.now();
        setCap('torch', on ? 'on' : 'off', on ? 'On.' : 'Off.', 'ON');
        say(on ? (byUser ? 'Flashlight on.' : 'It\u2019s dark. Flashlight on.') : (byUser ? 'Flashlight off.' : 'Bright again. Flashlight off.'));
      }).catch(function () { torchCapable = false; setCap('torch', 'unavailable', 'The phone refused to switch the flashlight.'); });
    }

    /** true only when WebGL2 runs on a hardware graphics chip (not SwiftShader / llvmpipe software rendering) */
    function hardwareGpu() {
      try {
        var gl = /** @type {WebGL2RenderingContext|null} */ (document.createElement('canvas').getContext('webgl2'));
        if (!gl) return false;
        var ext = gl.getExtension('WEBGL_debug_renderer_info');
        var r = String(ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER));
        var lose = gl.getExtension('WEBGL_lose_context'); if (lose) lose.loseContext();
        return !/swiftshader|llvmpipe|software|basic render/i.test(r);
      } catch (e) { return false; }
    }

    /* ── on-device detection (self-hosted MediaPipe; loads when the camera starts) ── */
    function loadVision() {
      if (vision) return Promise.resolve(vision);
      return import(BASE + 'vendor/mediapipe/vision_bundle.mjs').then(function (v) {
        return v.FilesetResolver.forVisionTasks(BASE + 'vendor/mediapipe/wasm').then(/** @param {any} files */ function (files) { vision = { lib: v, files: files }; return vision; });
      });
    }
    function loadDetectors() {
      if (objState === 'off') {
        objState = 'loading'; setCap('objects', 'pending');
        loadVision().then(function (v) {
          /** @param {string} delegate */
          function make(delegate) { return v.lib.ObjectDetector.createFromOptions(v.files, { baseOptions: { modelAssetPath: BASE + 'vendor/mediapipe/efficientdet_lite0.tflite', delegate: delegate }, runningMode: 'VIDEO', scoreThreshold: 0.45, maxResults: 5 }); }
          // A real graphics chip runs recognition faster. A software one (no hardware graphics) would freeze the page, so use the CPU then.
          return hardwareGpu() ? make('GPU').catch(function () { return make('CPU'); }) : make('CPU');
        }).then(/** @param {any} d */ function (d) {
          if (!alive || !active) { try { d.close(); } catch (e) { /* ignore */ } objState = 'off'; return; }
          objDet = d; objState = 'ready'; setCap('objects', 'on', RECOG, 'ON');
        }).catch(function () { objState = 'failed'; setCap('objects', 'unavailable', 'The recogniser couldn\u2019t load on this device.'); });
      }
      if (facing !== 'environment' && faceState === 'off') {
        faceState = 'loading';
        loadVision().then(function (v) {
          return v.lib.FaceDetector.createFromOptions(v.files, { baseOptions: { modelAssetPath: BASE + 'vendor/mediapipe/blaze_face_short_range.tflite', delegate: 'CPU' }, runningMode: 'VIDEO', minDetectionConfidence: 0.5 });
        }).then(/** @param {any} d */ function (d) {
          if (!alive || !active) { try { d.close(); } catch (e) { /* ignore */ } faceState = 'off'; return; }
          faceDet = d; faceState = 'ready';
        }).catch(function () { faceState = 'failed'; tellOnce('face', 'Face detection: not available. It couldn\u2019t load on this device.'); });
      }
    }
    /** adaptive-rate loop (30 fps moving, 12 fps still): light, flashlight, objects, face */
    function process() {
      if (!stream || !alive) return;
      var now = performance.now();
      if (video.readyState >= 2 && video.videoWidth) {
        var g = /** @type {CanvasRenderingContext2D} */ (lumaCanvas.getContext('2d', { willReadFrequently: true }));
        g.drawImage(video, 0, 0, 32, 24);
        var px = g.getImageData(0, 0, 32, 24).data, sum = 0;
        for (var i = 0; i < px.length; i += 4) sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
        var l = sum / (px.length / 4);
        lumaAvg = lumaAvg < 0 ? l : lerp(lumaAvg, l, 0.3);
        if (torchCapable && !torchManual) {
          if (!torchOn && lumaAvg < DARK) { if (!darkSince) darkSince = now; else if (now - darkSince > 500) { darkSince = 0; setTorch(true); } }
          else if (torchOn && lumaAvg > BRIGHT && now - torchSince > 2000) setTorch(false);
          else if (lumaAvg >= DARK) darkSince = 0;
        }
        frameNo++;
        if (objDet && objState === 'ready') {
          try {
            var res = objDet.detectForVideo(video, now);
            objects = (res && res.detections || []).map(/** @param {any} d */ function (d) {
              var c = d.categories && d.categories[0], b = d.boundingBox;
              return { label: c ? String(c.displayName || c.categoryName || 'object') : 'object', score: c ? c.score : 0, x: b.originX, y: b.originY, w: b.width, h: b.height };
            });
            if (sweep) { sweep.frames++; objects.forEach(function (o) { sweep && sweep.seen.add(o.label); }); }
          } catch (e) { /* frame not ready */ }
        }
        if (faceDet && faceState === 'ready' && facing !== 'environment' && frameNo % 3 === 0) {
          try { var fr = faceDet.detectForVideo(video, now); faceSeen = !!(fr && fr.detections && fr.detections.length); } catch (e) { /* frame not ready */ }
        }
      }
      fps = motionSeen && now - lastMotionAt > 2000 ? 12 : 30;
      procTimer = window.setTimeout(process, 1000 / fps);
    }

    /* ── turning sensor ── */
    /** @param {DeviceOrientationEvent} e */
    function onOrient(e) {
      if (e.alpha == null) return;
      if (lastYaw != null) unwrapped += wrap(e.alpha - lastYaw);
      lastYaw = e.alpha; yaw = e.alpha;
      if (!orientationSeen) { orientationSeen = true; setCap('orientation', 'on', 'Reporting turns.', 'ON'); }
      if (yawAnchor == null && stage === 'live') yawAnchor = yaw;
      if (sweep) { sweep.min = Math.min(sweep.min, unwrapped); sweep.max = Math.max(sweep.max, unwrapped); }
    }
    /** @param {DeviceMotionEvent} e */
    function onMotion(e) {
      var a = e.acceleration; if (!a || a.x == null) return;
      motionSeen = true;
      if (Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 0.15) lastMotionAt = performance.now();
    }
    function yawDelta() { return orientationSeen && yaw != null && yawAnchor != null ? wrap(yaw - yawAnchor) : null; }

    /* ── sweep handshake: 90° measured by the gyroscope, with frames checked along the way ── */
    function startSweep() {
      if (!orientationSeen) { tellOnce('sweep:noturn', 'Sweep: not available. It needs the turning sensor. ' + (cap.orientation ? cap.orientation.why : '')); return; }
      if (!stream || objState !== 'ready') { tellOnce('sweep:nocam', 'Sweep: not available. It needs the camera and object recognition.'); return; }
      sweep = { min: unwrapped, max: unwrapped, frames: 0, seen: new Set() };
      say('Sweep started. Turn slowly through a quarter circle.');
    }
    function sweepCheck() {
      if (!sweep) return;
      var arc = sweep.max - sweep.min;
      if (arc >= SWEEP_ARC && sweep.frames >= SWEEP_FRAMES) {
        var seen = Array.from(sweep.seen);
        sweep = null;
        cue('sweep');                                   // [20, 40, 20]: used for nothing else
        say('Sweep complete.' + (seen.length ? ' Seen: ' + seen.slice(0, 5).join(', ') + '.' : ' Nothing recognised.'));
      }
    }

    /* ── behaviour: target, mode, centring, closeness ── */
    /** share of the picture, with the 25% "closer than they appear" margin */
    /** @param {Obj} o */
    function share(o) { return video.videoWidth ? clamp((o.w * o.h) / (video.videoWidth * video.videoHeight) * MARGIN, 0, 1) : 0; }
    /** @param {number} s */
    function levelOf(s) { return s < 0.05 ? 0 : s < 0.25 ? 1 : s < 0.5 ? 2 : 3; }
    var LEVELS = ['Far', 'Getting near', 'Within reach', 'Very close'];
    /** where the target is, -1 (left) .. 1 (right); null if there is nothing to centre on */
    function deviation() {
      if (mode === 'reach' && target && video.videoWidth) {
        var cx = (target.x + target.w / 2) / video.videoWidth * 2 - 1;
        return video.classList.contains('is-mirror') ? -cx : cx;
      }
      var d = yawDelta();
      return d == null ? null : clamp(-d / ROOM_FULL_DEG, -1, 1);   // phone turned left (+) → start direction is to the right
    }
    function aligned(/** @type {number|null} */ dev) {
      if (dev == null) return true;
      return mode === 'reach' ? Math.abs(dev) < ALIGN_REACH : Math.abs(dev) * ROOM_FULL_DEG < ALIGN_ROOM_DEG;
    }
    /** @param {number} dev */
    function sideWords(dev) { var a = Math.abs(dev); return a < 0.12 ? 'centred' : (a < 0.45 ? 'a little ' : '') + (dev < 0 ? 'to the left' : 'to the right'); }

    /* ── per frame ── */
    /** @param {number} now */
    function tick(now) {
      raf = alive && active ? requestAnimationFrame(tick) : 0;
      if (stage === 'live') liveTick(now);
      else if (audio) audio.silence();
      if (audio && now < previewUntil) audio.preview(profile.carrier * 1.4, profile.staticFloor);
      if (stage === 'live' && !overlay.hidden) drawOverlay();
    }
    /** @param {number} now */
    function liveTick(now) {
      // target = the biggest recognised object (it looks closest)
      var best = null, bs = 0;
      objects.forEach(function (o) { var s = share(o); if (s > bs) { bs = s; best = o; } });
      target = best;
      var newMode = mode === 'reach' ? (bs >= REACH_OUT ? 'reach' : 'room') : (bs >= REACH_IN ? 'reach' : 'room');
      var modeChanged = newMode !== mode;
      mode = newMode;
      var lv = target ? levelOf(bs) : -1;
      // new object: once it has been steady for a moment, buzz and read it at once, cutting off older speech
      var label = target ? target.label : '';
      if (label) lastSeenAt = now;
      if (label !== candidate) { candidate = label; candidateSince = now; }
      if (label && label !== announced && now - candidateSince >= STEADY_MS) {
        announced = label; level = lv;
        cue('closer');
        say(cap1(label) + '. ' + LEVELS[lv] + ', ' + sideWords(deviationFor(/** @type {Obj} */ (target))) + '.', 'info', true);
      } else if (!label && announced && now - lastSeenAt > FORGET_MS) {
        announced = '';                               // gone for a while: read again if it comes back
      } else if (label && label === announced) {
        // same object: one "getting closer" cue per step up; reaching it is said at once
        if (lv > level) { cue('closer'); if (lv >= 2 && level < 2) say(cap1(label) + ' within reach, ' + sideWords(deviationFor(/** @type {Obj} */ (target))) + '.', 'info', true); }
        level = lv;
      }
      if (modeChanged && mode === 'room' && !label) say('Back to room view.', 'info', true);
      // centring: silent when centred; tone + vibration grow with the angle
      var dev = sweep && mode === 'room' ? null : deviation();   // a sweep turns away on purpose: no off-centre cues then
      if (audio) { if (dev == null || aligned(dev)) audio.silence(); else audio.offCentre(dev, profile.staticFloor); }
      if (dev != null && !aligned(dev) && canVibrate && profile.cues.off && now >= buzzBusyUntil) {
        var a = Math.abs(dev), interval = lerp(1100, 260, a);
        if (now - lastOffPulse > interval) { lastOffPulse = now; try { navigator.vibrate(Math.round(lerp(12, 60, a) * lerp(0.5, 1.6, profile.buzz / 100))); } catch (e) { /* blocked */ } }
      }
      faceGate(); lightCheck(); sweepCheck();
      updateHud(false);
    }
    /** @param {Obj} o */
    function deviationFor(o) { if (!video.videoWidth) return 0; var cx = (o.x + o.w / 2) / video.videoWidth * 2 - 1; return video.classList.contains('is-mirror') ? -cx : cx; }
    function faceGate() {
      if (!stream || facing === 'environment' || faceState !== 'ready') return;
      if (faceSeen === lastFaceGate) return;
      lastFaceGate = faceSeen;
      // a face is really detected, but it may be someone else's: say only what is known
      if (faceSeen) { cue('warning'); say('A face is in the picture. If it\u2019s yours, the ' + (facing === 'user' ? 'front ' : '') + 'camera is pointing back at you: turn the screen away from you, toward where you\u2019re going.', 'warn'); }
    }
    function lightCheck() {
      if (lumaAvg < 0) return;
      var dark = lumaAvg < DARK;
      if (dark === lastDark) return;
      if (dark && !torchCapable) tellOnce('dark-no-torch', 'It\u2019s dark and the flashlight isn\u2019t available. Recognition works less well in the dark.');
      else if (lastDark !== null && profile.alerts === 'details') say(dark ? 'It\u2019s dark here.' : 'There\u2019s light now.');
      lastDark = dark;
    }

    /* ── HUD ── */
    var lastHud = 0;
    /** @param {boolean} force */
    function updateHud(force) {
      var now = performance.now();
      if (!force && now - lastHud < 200) return; lastHud = now;
      var c = cap.camera;
      pill('camera', stream ? 'Camera: ON (' + facingShort() + ')' : !c || c.s === 'pending' ? 'Camera: starting\u2026' : 'Camera: OFF (' + (c.s === 'denied' ? 'not allowed' : 'not available') + ')', true);
      root.classList.toggle('is-cam', !!stream);
      pill('torch', torchCapable ? 'Flashlight: ' + (torchOn ? 'ON' : 'off') : '', !!(stream && torchCapable));
      pill('mode', stream && objState === 'ready' ? (mode === 'reach' ? 'Within reach' : 'Room view') : '', !!(stream && objState === 'ready'));
      var na = ['camera', 'objects', 'torch', 'orientation', 'vibration', 'voice'].filter(function (k) { return cap[k] && (cap[k].s === 'unavailable' || cap[k].s === 'denied') && !(k === 'torch' && !stream) && !(k === 'objects' && !stream) && k !== 'camera'; })
        .map(function (k) { return { torch: 'Flashlight', orientation: 'Turning sensor', vibration: 'Vibration', voice: 'Voice', objects: 'Recognition' }[k] || k; });
      pill('na', na.length ? 'Not available: ' + na.join(', ') : '', na.length > 0);
      // readout: the one line that matters
      var main = '', sub = '';
      if (!stream) { main = 'No camera picture'; sub = c ? c.why : ''; }
      else if (objState === 'loading') { main = 'Loading object recognition\u2026'; sub = 'Runs on this device'; }
      else if (objState !== 'ready') { main = 'Object recognition not available'; sub = cap.objects ? cap.objects.why : ''; }
      else if (sweep) { main = 'Sweep: ' + Math.round(sweep.max - sweep.min) + '\u00B0 of ' + SWEEP_ARC + '\u00B0'; sub = 'Keep turning slowly'; }
      else if (target) { main = cap1(target.label) + ' \u00B7 ' + LEVELS[levelOf(share(target))] + ' \u00B7 ' + sideWords(deviationFor(target)); sub = 'Closeness estimated from size'; }
      else { var d = yawDelta(); main = 'Nothing recognised'; sub = d == null ? 'Not door handles, knobs or keys' : Math.abs(d) < ALIGN_ROOM_DEG ? 'Facing where you started' : 'Turned ' + Math.round(Math.abs(d)) + '\u00B0 ' + (d > 0 ? 'left' : 'right') + ' of where you started'; }
      text('[data-ro-main]', main); text('[data-ro-sub]', sub);
      var tb = /** @type {HTMLButtonElement} */ ($('[data-act="torch"]'));
      tb.disabled = !(stream && torchCapable); tb.setAttribute('aria-pressed', String(torchOn));
      text('[data-ib-l="torch"]', stream && torchCapable ? (torchOn ? 'Flashlight on' : 'Flashlight') : 'No flashlight');
      var vb = /** @type {HTMLButtonElement} */ ($('[data-act="mic"]'));
      var voiceNa = !!(cap.voice && (cap.voice.s === 'unavailable' || cap.voice.s === 'denied'));
      vb.disabled = voiceNa; vb.setAttribute('aria-pressed', String(listening));
      text('[data-ib-l="mic"]', voiceNa ? 'No voice' : listening ? 'Listening' : 'Voice');
      var sb = /** @type {HTMLButtonElement} */ ($('[data-act="sweep"]'));
      sb.setAttribute('aria-pressed', String(!!sweep));
      text('[data-ib-l="sweep"]', sweep ? 'Sweeping\u2026' : 'Sweep');
    }
    /** @param {string} k @param {string} v @param {boolean} show */
    function pill(k, v, show) { var el = $('[data-pill="' + k + '"]'); el.hidden = !show; if (el.textContent !== v) el.textContent = v; }
    /** @param {string} sel @param {string} v */
    function text(sel, v) { var el = $(sel); if (el && el.textContent !== v) el.textContent = v; }
    function statusSentence() {
      var parts = ['Camera ' + (stream ? 'on, ' + facingShort().toLowerCase() + '.' : 'off.')];
      if (torchCapable) parts.push('Flashlight ' + (torchOn ? 'on.' : 'off.'));
      if (objState === 'ready') parts.push(objects.length ? 'I see: ' + objects.map(function (o) { return o.label + ', ' + LEVELS[levelOf(share(o))].toLowerCase() + ', ' + sideWords(deviationFor(o)); }).join('; ') + '. Closeness is estimated from size.' : 'Nothing recognised.');
      var d = yawDelta(); if (d != null) parts.push(Math.abs(d) < ALIGN_ROOM_DEG ? 'Facing where you started.' : 'Turned ' + Math.round(Math.abs(d)) + ' degrees ' + (d > 0 ? 'left' : 'right') + '.');
      return parts.join(' ');
    }

    /** boxes for recognised objects + a centre mark. Nothing simulated is drawn. */
    function drawOverlay() {
      var w = overlay.clientWidth || 600, h = overlay.clientHeight || 400, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (overlay.width !== Math.round(w * dpr) || overlay.height !== Math.round(h * dpr)) { overlay.width = Math.round(w * dpr); overlay.height = Math.round(h * dpr); }
      var g = /** @type {CanvasRenderingContext2D} */ (overlay.getContext('2d')); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      // centre mark: white when centred, orange when off
      var dev = deviation(), ok = aligned(dev);
      g.strokeStyle = ok ? '#FFFFFF' : '#FF5500'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(w / 2 - 14, h / 2); g.lineTo(w / 2 + 14, h / 2); g.moveTo(w / 2, h / 2 - 14); g.lineTo(w / 2, h / 2 + 14); g.stroke();
      if (!video.videoWidth) return;
      var vw = video.videoWidth, vh = video.videoHeight, sc = Math.max(w / vw, h / vh), dx = (w - vw * sc) / 2, dy = (h - vh * sc) / 2, mirror = video.classList.contains('is-mirror');
      g.font = '600 14px "IBM Plex Sans", system-ui, sans-serif';
      objects.forEach(function (o) {
        var bx = o.x * sc + dx, by = o.y * sc + dy, bw = o.w * sc, bh = o.h * sc;
        if (mirror) bx = w - bx - bw;
        var isT = o === target, lv = levelOf(share(o));
        g.strokeStyle = isT ? (lv >= 2 ? '#FF2A00' : '#FF5500') : 'rgba(255,255,255,0.85)'; g.lineWidth = isT ? 4 : 2;
        g.strokeRect(bx, by, bw, bh);
        var label = cap1(o.label) + ' \u00B7 ' + LEVELS[lv], tw = g.measureText(label).width + 16, ty = by - 28 < 60 ? Math.max(by, 60) + 4 : by - 28;   // keep labels clear of the status pills
        g.fillStyle = 'rgba(18,18,18,0.9)'; g.fillRect(bx, ty, tw, 26);
        g.fillStyle = '#FFFFFF'; g.fillText(label, bx + 8, ty + 18);
        if (isT) {   // closeness bar inside the box (estimated from size)
          var s = share(o); g.fillStyle = 'rgba(18,18,18,0.9)'; g.fillRect(bx + 6, by + bh - 14, Math.max(30, bw - 12), 8);
          g.fillStyle = lv >= 2 ? '#FF2A00' : '#FF5500'; g.fillRect(bx + 6, by + bh - 14, Math.max(30, bw - 12) * Math.min(1, s / 0.5), 8);
        }
      });
    }

    /* ── voice commands ── */
    /** @param {string} raw */
    function command(raw) {
      var c = raw.toLowerCase().replace(/[\u2019']/g, '');
      caption('You said: \u201C' + raw + '\u201D');
      if (/sweep|scan/.test(c)) startSweep();
      else if (/switch camera|other camera/.test(c)) switchCamera();
      else if (/flash|torch/.test(c)) { torchManual = true; setTorch(/off/.test(c) ? false : /on/.test(c) ? true : !torchOn, true); }
      else if (/status|ahead|what do you see|where/.test(c)) say(statusSentence());
      else if (/exit|stop demo|close/.test(c)) exitDemo();
      else say('Sorry, I didn\u2019t catch that. Try: sweep, what\u2019s ahead, switch camera, flashlight on, or exit.');
    }
    function toggleListening() { if (listening) stopListening(); else startListening(); updateHud(true); }
    function startListening() {
      if (!SR || (cap.voice && cap.voice.s === 'unavailable')) { tellOnce('voice:unavailable', 'Voice commands: not available. ' + (cap.voice ? cap.voice.why : '')); return; }
      try {
        recog = new SR(); recog.lang = 'en-US'; recog.continuous = true; recog.interimResults = false;
        recog.onresult = /** @param {any} e */ function (e) { var r = e.results[e.results.length - 1]; if (r.isFinal) command(String(r[0].transcript).trim()); };
        recog.onerror = /** @param {any} e */ function (e) {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { stopListening(); setCap('voice', 'denied', 'Speech recognition was not allowed.'); }
          else if (e.error === 'network') { stopListening(); setCap('voice', 'unavailable', 'This browser\u2019s speech recognition needs an internet connection.'); }
        };
        recog.onend = function () { if (listening && alive) { try { recog.start(); } catch (x) { /* started */ } } };
        recog.start(); listening = true;
        say('Listening. Say: sweep, what\u2019s ahead, switch camera, flashlight on, or exit.');
      } catch (e) { setCap('voice', 'unavailable', 'It couldn\u2019t start.'); }
    }
    function stopListening() { listening = false; if (recog) { try { recog.onend = null; recog.abort(); } catch (e) { /* ignore */ } recog = null; } }

    document.addEventListener('visibilitychange', function () {
      if (!audio) return;
      if (document.hidden && audio.ctx.state === 'running') audio.ctx.suspend();
      else if (!document.hidden && active) audio.ctx.resume();
    });
    window.addEventListener('pagehide', function () { alive = false; teardown(); leaveHud(); });
    showStage('intro');
  }

  function scan() { document.querySelectorAll('[data-sb-demo="spatialtuner"]').forEach(mount); }
  scan();
  var mo = new MutationObserver(function () { scan(); if (document.querySelector('[data-sb-demo="spatialtuner"][data-ready]')) mo.disconnect(); });
  mo.observe(document.body, { childList: true, subtree: true });
})();
