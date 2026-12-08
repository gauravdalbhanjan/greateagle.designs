// @ts-check
/* ══════════════════════════════════════════════════════════════════════
   SpatialTuner: live prototype for the case study (home/spatialtuner.html).
   Zero backend. Mounts into [data-sb-demo="spatialtuner"].

   Honesty rules (no fake fallbacks):
   - Only real signals are shown: camera on/off and which way it faces (as the
     browser reports it), light level from the camera frames, flashlight state,
     face detection (MediaPipe, on device), device direction (gyroscope),
     vibration support, voice support, battery.
   - Browsers can't measure depth, so the demo never shows a distance.
   - If something isn't available or is denied, the reason is said once (aloud
     and on screen) and the status bar shows "Not available" from then on.

   Flow: Start (full screen on the same tap) → permissions, with real results →
   sound → buzz (one combined dial + 2×2 cue matrix) → alerts → live view.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /** @typedef {'important'|'details'} AlertStyle */
  /** @typedef {'edge'|'closer'|'clear'|'warning'} CueId */
  /** @typedef {{ carrier:number, staticFloor:number, volume:number, buzz:number, cues:Record<CueId, boolean>, alerts:AlertStyle, speak:boolean }} Profile */
  /** @typedef {'on'|'off'|'denied'|'unavailable'|'pending'} Avail */

  var SCRIPT = /** @type {HTMLScriptElement|null} */ (document.currentScript);
  var BASE = SCRIPT && SCRIPT.src ? new URL('.', SCRIPT.src).href : '../assets/spatialtuner/';
  var STORE_KEY = 'spatialtuner:profile:v2';
  var YAW_LIMIT = 25, DARK = 40, BRIGHT = 110;

  /** @type {Profile} */
  var DEFAULTS = { carrier: 330, staticFloor: 0.35, volume: 0.7, buzz: 60, cues: { edge: true, closer: true, clear: true, warning: true }, alerts: 'important', speak: true };
  /** The four cue types. `live` says honestly whether the live view can trigger it. */
  var CUES = /** @type {Record<CueId, {name:string, pattern:number[], live:string}>} */ ({
    edge:    { name: 'Edge tick',      pattern: [20, 40, 20],                live: 'Live: when the phone turns off your path' },
    closer:  { name: 'Getting closer', pattern: [30, 400, 30, 260, 30, 140, 30], live: 'Live: not used. This prototype can\u2019t measure distance' },
    clear:   { name: 'Clear / aligned', pattern: [60],                       live: 'Live: when the phone faces your path again' },
    warning: { name: 'Warning',        pattern: [120, 60, 120, 60, 250],     live: 'Live: when the front camera sees your face' }
  });

  /** @param {number} v @param {number} a @param {number} b */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /** @param {number} a @param {number} b @param {number} t */
  function lerp(a, b, t) { return a + (b - a) * t; }
  /** @param {number} d */
  function wrap(d) { return ((d + 180) % 360 + 360) % 360 - 180; }

  function loadProfile() {
    try { var p = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (p) return /** @type {Profile} */ (Object.assign({}, DEFAULTS, p, { cues: Object.assign({}, DEFAULTS.cues, p.cues) })); } catch (e) { /* storage blocked */ }
    return /** @type {Profile} */ (JSON.parse(JSON.stringify(DEFAULTS)));
  }
  /** @param {Profile} p */
  function saveProfile(p) { try { localStorage.setItem(STORE_KEY, JSON.stringify(p)); return true; } catch (e) { return false; } }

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
      /** @param {{ freq:number, signal:number, pan:number, staticFloor:number }} s */
      tune: function (s) {
        to(osc.frequency, s.freq); to(osc2.frequency, s.freq * 2.003);
        to(carrierGain.gain, 0.015 + 0.15 * s.signal);
        to(noiseGain.gain, s.staticFloor * (0.25 + 0.75 * (1 - s.signal)) * 0.5);
        to(band.frequency, 700 + 2600 * (1 - s.signal), 0.12);
        to(pan.pan, clamp(s.pan, -1, 1));
      },
      silence: function () { to(carrierGain.gain, 0); to(noiseGain.gain, 0); },
      /** the sound for each cue type @param {CueId} id @param {number} k strength 0..1 */
      cue: function (id, k) {
        var g = 0.04 + 0.12 * k;
        if (id === 'edge') { tone({ f: 2400, dur: 0.035, gain: g }); tone({ f: 2400, dur: 0.035, gain: g, at: 0.06 }); }
        else if (id === 'closer') { [0, 0.43, 0.72, 0.89].forEach(function (at) { tone({ f: 520, dur: 0.05, gain: g, at: at }); }); }
        else if (id === 'clear') { tone({ f: 1320, dur: 0.18, gain: g }); tone({ f: 1980, dur: 0.14, gain: g * 0.4 }); }
        else { tone({ type: 'square', f: 880, f2: 660, dur: 0.12, gain: g * 0.5 }); tone({ type: 'square', f: 880, f2: 660, dur: 0.12, gain: g * 0.5, at: 0.18 }); tone({ type: 'square', f: 880, f2: 520, dur: 0.25, gain: g * 0.5, at: 0.36 }); }
      },
      /** @param {boolean} on */
      duck: function (on) { to(duck.gain, on ? 0.18 : 1, 0.08); },
      /** @param {number} v */
      volume: function (v) { to(master.gain, v); },
      close: function () { try { osc.stop(); osc2.stop(); noise.stop(); } catch (e) { /* stopped */ } return ctx.close().catch(function () {}); }
    };
  }

  /* ─── Markup (static strings only) ─────────────────────────────────── */
  /** @param {string} name @param {string} legend @param {[string,string][]} opts @param {string} [cls] */
  function seg(name, legend, opts, cls) {
    return '<fieldset class="st-seg' + (cls ? ' ' + cls : '') + '"><legend>' + legend + '</legend>' + opts.map(function (o) {
      return '<label><input type="radio" name="' + name + '" value="' + o[0] + '"><span>' + o[1] + '</span></label>';
    }).join('') + '</fieldset>';
  }
  var PERMS = [
    ['camera', 'Camera'], ['torch', 'Flashlight'], ['orientation', 'Phone direction (motion sensor)'],
    ['mic', 'Microphone'], ['voice', 'Voice commands'], ['vibration', 'Vibration'], ['battery', 'Battery level']
  ];
  var CUE_IDS = /** @type {CueId[]} */ (['edge', 'closer', 'clear', 'warning']);
  var MATRIX =
    '<div class="st-hap">' +
      '<div class="st-hap-dial"><div data-dial="buzz"></div></div>' +
      '<div class="st-hap-grid" role="radiogroup" aria-label="Cue types: pick one to feel it at the strength on the dial">' +
        CUE_IDS.map(function (id, i) {
          return '<div class="st-cell" data-cell="' + id + '">' +
            '<button type="button" class="st-cell-try" role="radio" aria-checked="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-cue="' + id + '">' +
              '<span class="st-cell-n">' + CUES[id].name + '</span><span class="st-cell-p">[' + CUES[id].pattern.join(', ') + ']</span></button>' +
            '<label class="st-cell-use"><input type="checkbox" data-use="' + id + '"><span>Use this cue</span></label>' +
            '<p class="st-cell-live">' + CUES[id].live + '</p>' +
          '</div>';
        }).join('') +
      '</div>' +
      '<p class="st-hap-status" data-hap-status aria-live="polite"></p>' +
    '</div>';

  var MARKUP =
    '<div class="st-intro" data-stage="intro">' +
      '<p class="st-title"><span class="st-dot" aria-hidden="true"></span>SpatialTuner \u00B7 live prototype</p>' +
      '<p class="st-lede">A working test of the sensing and feedback parts of SpatialTuner, using only what your browser can really do.</p>' +
      '<ul class="st-facts">' +
        '<li>Opens full screen, then asks for camera, motion sensor and microphone. It shows exactly what was allowed, and what this device can\u2019t do.</li>' +
        '<li>Real: camera, light level, flashlight, face detection on this device, phone direction, vibration, voice commands.</li>' +
        '<li>Not in this prototype: distance. Browsers can\u2019t measure depth, so no distances are shown.</li>' +
      '</ul>' +
      '<button type="button" class="st-btn st-btn--go" data-act="start">Start the demo</button>' +
      '<p class="st-note" data-saved hidden></p>' +
    '</div>' +

    '<div class="st-hud" data-hud hidden>' +
      '<div class="st-view" data-viewport>' +
        '<video class="st-video" data-video playsinline muted hidden></video>' +
        '<canvas class="st-overlay" data-overlay aria-hidden="true" hidden></canvas>' +
        '<div class="st-nocam" data-nocam hidden><p class="st-nocam-t">No camera picture</p><p class="st-nocam-r" data-nocam-r></p></div>' +
      '</div>' +
      '<header class="st-top">' +
        '<div class="st-card st-cam" data-cam><span class="st-cam-dot" aria-hidden="true"></span><span><b>Camera:</b> <span data-tel="camera">Not started</span></span></div>' +
        '<button type="button" class="st-btn st-btn--exit" data-act="exit">Exit demo</button>' +
      '</header>' +

      /* permissions */
      '<section class="st-card st-panel" data-stage="perm" hidden aria-labelledby="st-perm-h">' +
        '<h2 class="st-panel-h" id="st-perm-h" tabindex="-1">Checking what this device allows</h2>' +
        '<p class="st-help">Your browser may ask for permission. Each line shows the real result.</p>' +
        '<ul class="st-perms">' + PERMS.map(function (p) { return '<li data-perm="' + p[0] + '"><span class="st-perm-n">' + p[1] + '</span><span class="st-pill" data-pill>Checking\u2026</span><span class="st-perm-r" data-reason></span></li>'; }).join('') + '</ul>' +
        '<p class="st-help" data-perm-note></p>' +
        '<div class="st-row st-row--nav"><button type="button" class="st-btn st-btn--go" data-act="perm-next" disabled>Continue</button></div>' +
      '</section>' +

      /* setup */
      '<section class="st-card st-panel" data-stage="cal" hidden aria-labelledby="st-cal-h">' +
        '<h2 class="st-panel-h" id="st-cal-h">Set it up for you</h2>' +
        '<ol class="st-steps" aria-label="Setup steps"><li data-step-tab="1">1 \u00B7 Sound</li><li data-step-tab="2">2 \u00B7 Buzz</li><li data-step-tab="3">3 \u00B7 Alerts</li></ol>' +
        '<section class="st-step" data-step="1" aria-labelledby="st-s1h">' +
          '<h3 id="st-s1h" tabindex="-1">Pick a tone you like</h3>' +
          '<p class="st-help">This is the tone the live view uses for the phone\u2019s direction. Turn the dial for the pitch, then set the background hiss heard when the phone points away from your path.</p>' +
          '<div class="st-row st-row--center"><div data-dial="carrier"></div></div>' +
          '<label class="st-range"><span>Background hiss</span><input type="range" min="0" max="100" step="1" data-ctl="static"><output data-out="static"></output></label>' +
          '<label class="st-range"><span>Sound level</span><input type="range" min="0" max="100" step="1" data-ctl="volume"><output data-out="volume"></output></label>' +
        '</section>' +
        '<section class="st-step" data-step="2" aria-labelledby="st-s2h" hidden>' +
          '<h3 id="st-s2h" tabindex="-1">Buzz: strength and cue types together</h3>' +
          '<p class="st-help">Turn the dial for strength. Pick a cue in the grid to feel it; turning the dial plays it again so you can compare. Tick the cues you want to use.</p>' +
          MATRIX +
        '</section>' +
        '<section class="st-step" data-step="3" aria-labelledby="st-s3h" hidden>' +
          '<h3 id="st-s3h" tabindex="-1">How much should it say?</h3>' +
          seg('st-alerts', 'Alert style', [['important', 'Only important warnings'], ['details', 'Extra details (light changes, faces coming and going)']], 'st-seg--wide') +
          '<label class="st-check"><input type="checkbox" data-ctl="speak"><span>Read alerts out loud (they always show on screen too)</span></label>' +
        '</section>' +
        '<div class="st-row st-row--nav">' +
          '<button type="button" class="st-btn st-btn--ghost" data-act="back">Back</button>' +
          '<button type="button" class="st-btn st-btn--ghost" data-act="skip">Skip, use my saved settings</button>' +
          '<button type="button" class="st-btn st-btn--go" data-act="next">Next</button>' +
        '</div>' +
      '</section>' +

      /* live */
      '<div class="st-live" data-stage="live" hidden>' +
        '<h2 class="st-sr" tabindex="-1" data-live-h>Live view</h2>' +
        '<dl class="st-card st-tel" aria-label="Status">' +
          '<div><dt>Light level</dt><dd data-tel="light">\u2013</dd></div>' +
          '<div><dt>Flashlight</dt><dd data-tel="torch">\u2013</dd></div>' +
          '<div><dt>Phone direction</dt><dd data-tel="dir">\u2013</dd></div>' +
          '<div><dt>Face</dt><dd data-tel="face">\u2013</dd></div>' +
          '<div><dt>Vibration</dt><dd data-tel="vibration">\u2013</dd></div>' +
          '<div><dt>Voice commands</dt><dd data-tel="voice">\u2013</dd></div>' +
          '<div><dt>Battery</dt><dd data-tel="battery">\u2013</dd></div>' +
        '</dl>' +
        '<ul class="st-callouts" data-callouts aria-label="What the camera and sensors report"></ul>' +
        '<div class="st-card st-deck" role="group" aria-label="Controls">' +
          '<div class="st-deck-a">' +
            '<button type="button" class="st-btn" data-act="switch">Switch camera</button>' +
            '<button type="button" class="st-btn" data-act="torch" aria-pressed="false" disabled>Flashlight</button>' +
            '<button type="button" class="st-btn" data-act="reset">Set my path direction</button>' +
            '<button type="button" class="st-btn st-mic" data-act="mic" aria-pressed="false">Voice commands: off</button>' +
            '<button type="button" class="st-btn" data-act="status">Say the status</button>' +
          '</div>' +
          '<details class="st-more"><summary>Buzz: strength and cues</summary><div class="st-more-b" data-hap-live></div></details>' +
          '<div class="st-row"><label class="st-check st-check--s"><input type="checkbox" data-ctl="speak2"><span>Read alerts out loud</span></label>' +
            '<button type="button" class="st-btn st-btn--ghost st-btn--s" data-act="recal">Change my settings</button></div>' +
        '</div>' +
        '<div class="st-card st-side"><p class="st-label">Spoken and shown alerts</p><ol class="st-log" data-log role="log" aria-live="polite" aria-relevant="additions"></ol></div>' +
      '</div>' +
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
    var size = o.size || 176, R = size / 2, value = o.value, dragging = false, ticks = '';
    for (var i = 0; i <= 24; i++) {
      var a = (-135 + i * 11.25) * Math.PI / 180, r1 = R - 6, r2 = R - (i % 6 === 0 ? 18 : 12);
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
    var stage = 'intro', step = 1, raf = 0, alive = true, active = false, native = false;
    /* Desktop Chrome has navigator.vibrate() but no motor and still returns true, so a touch screen is required too. */
    var hasApi = typeof navigator.vibrate === 'function';
    var touch = navigator.maxTouchPoints > 0 && window.matchMedia('(pointer: coarse)').matches;
    var canVibrate = hasApi && touch;
    /** what is really available, and why not @type {Record<string, {s:Avail, why:string}>} */
    var cap = {};
    /** each "not available" message is said once per session */
    var told = new Set();

    /* camera + sensors */
    /** @type {MediaStream|null} */
    var stream = null;
    /** @type {'environment'|'user'} */
    var wantFacing = 'environment';
    /** @type {string} facing as reported by the browser: 'environment' | 'user' | '' (not reported) */
    var facing = '';
    var torchCapable = false, torchOn = false, torchManual = false, torchSince = 0;
    var lumaAvg = -1, darkSince = 0, procTimer = 0, fps = 30, lastMotionAt = 0, motionSeen = false;
    /** @type {any} */
    var detector = null;
    var detectorState = 'off';   // off | loading | ready | failed
    var faceSeen = false;
    /** @type {{x:number,y:number,w:number,h:number}|null} */
    var faceBox = null;
    var yaw = /** @type {number|null} */ (null), yawAnchor = /** @type {number|null} */ (null), orientationSeen = false;
    var lumaCanvas = document.createElement('canvas'); lumaCanvas.width = 32; lumaCanvas.height = 24;
    var lastGate = '', lastDark = /** @type {boolean|null} */ (null), lastFace = /** @type {boolean|null} */ (null), offAxis = false;

    /* voice */
    var SR = /** @type {any} */ (window).SpeechRecognition || /** @type {any} */ (window).webkitSpeechRecognition;
    /** @type {any} */
    var recog = null;
    var listening = false, speaking = false;
    /** @type {string[]} */
    var queue = [];
    var battery = '';

    var overlay = /** @type {HTMLCanvasElement} */ ($('[data-overlay]'));
    var video = /** @type {HTMLVideoElement} */ ($('[data-video]'));
    /** @type {Comment|null} */
    var placeholder = null;
    /** @type {Element[]} */
    var inerted = [];

    /* ── captions + speech (queued, never overlapping) ── */
    /** @param {string} text @param {'info'|'warn'|'alert'} [kind] */
    function caption(text, kind) {
      var log = $('[data-log]'), li = document.createElement('li'), t = new Date();
      li.className = 'st-cue st-cue--' + (kind || 'info');
      var time = document.createElement('span'); time.className = 'st-cue-t';
      time.textContent = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0');
      var msg = document.createElement('span'); msg.textContent = text;
      li.appendChild(time); li.appendChild(msg);
      log.insertBefore(li, log.firstChild);
      while (log.children.length > 8) log.removeChild(/** @type {Node} */ (log.lastChild));
      if (kind === 'alert' || kind === 'warn') $('[data-alert]').textContent = text;
    }
    /** @param {string} text @param {'info'|'warn'|'alert'} [kind] */
    function say(text, kind) {
      caption(text, kind);
      if (!profile.speak || !('speechSynthesis' in window)) return;
      if (kind === 'alert') { queue = []; window.speechSynthesis.cancel(); speaking = false; }
      if (queue.indexOf(text) < 0) queue.push(text);
      if (!speaking) next();
    }
    function next() {
      var text = queue.shift(); if (!text || !alive || !active) return;
      var u = new SpeechSynthesisUtterance(text); u.rate = 1.05; u.lang = 'en-US';
      u.onstart = function () { speaking = true; if (audio) audio.duck(true); };
      u.onend = u.onerror = function () { speaking = false; if (audio) audio.duck(false); setTimeout(next, 120); };
      speaking = true;
      window.speechSynthesis.speak(u);
    }
    /** Say once per session that something isn't available, with the reason. @param {string} key @param {string} text */
    function tellOnce(key, text) { if (told.has(key)) return; told.add(key); say(text, 'warn'); }

    /* ── capability record + permission list ── */
    var LABEL = { on: 'ON', off: 'OFF', denied: 'Denied', unavailable: 'Not available', pending: 'Checking\u2026' };
    /** @param {string} key @param {Avail} s @param {string} [why] @param {string} [onText] */
    function setCap(key, s, why, onText) {
      cap[key] = { s: s, why: why || '' };
      var li = root.querySelector('[data-perm="' + key + '"]');
      if (li) {
        var pill = /** @type {HTMLElement} */ (li.querySelector('[data-pill]'));
        pill.textContent = s === 'on' && onText ? onText : LABEL[s];
        pill.className = 'st-pill st-pill--' + s;
        /** @type {HTMLElement} */ (li.querySelector('[data-reason]')).textContent = why || '';
      }
      if (s === 'denied' || s === 'unavailable') {
        var name = (PERMS.find(function (p) { return p[0] === key; }) || [key, key])[1];
        tellOnce(key + ':' + s, name + ': ' + (s === 'denied' ? 'not allowed' : 'not available') + (why ? '. ' + why : '.'));
      }
    }

    /* ── buzz: real vibration only ── */
    /** @param {CueId} id @param {boolean} [force] play even if the cue is unticked (testing in the matrix) */
    function cue(id, force) {
      if (!force && !profile.cues[id]) return;
      var k = profile.buzz / 100, scaled = CUES[id].pattern.map(function (v, i) { return i % 2 === 0 ? Math.round(v * lerp(0.5, 1.6, k)) : v; });
      if (audio) audio.cue(id, k);
      var vibrated = false;
      if (canVibrate) { try { vibrated = navigator.vibrate(scaled); } catch (e) { vibrated = false; } }
      root.querySelectorAll('[data-hap-status]').forEach(function (el) {
        el.textContent = vibrated
          ? 'Vibrating: ' + CUES[id].name + ' at ' + profile.buzz + '% [' + scaled.join(', ') + ' ms]'
          : 'Not vibrating: this browser can\u2019t vibrate. Played the ' + CUES[id].name.toLowerCase() + ' sound only.';
      });
      if (!vibrated) tellOnce('vibration:unavailable', 'Vibration: not available. ' + (cap.vibration ? cap.vibration.why : 'This browser can\u2019t vibrate.') + ' Cues play as sound only.');
    }

    /* ── dials ── */
    var carrierDial = makeDial($('[data-dial="carrier"]'), {
      label: 'Tone pitch', min: 180, max: 520, step: 10, value: profile.carrier,
      text: function (v) { return (v < 280 ? 'Low' : v < 420 ? 'Medium' : 'High') + ' (' + v + ' Hz)'; },
      onInput: function (v) { profile.carrier = v; }
    });
    var lastBuzzPlay = 0;
    /** the same matrix is shown in setup and in the live view (moved between them) */
    var hap = /** @type {HTMLElement} */ (root.querySelector('.st-hap'));
    var buzzDial = makeDial($('[data-dial="buzz"]'), {
      label: 'Buzz strength', min: 0, max: 100, step: 5, value: profile.buzz,
      text: function (v) { return (v < 34 ? 'Gentle' : v < 67 ? 'Medium' : 'Strong') + ' ' + v + '%'; },
      onInput: function (v) {
        profile.buzz = v;
        var now = performance.now();
        if (now - lastBuzzPlay > 350) { lastBuzzPlay = now; cue(selectedCue(), true); }   // immediate feedback while turning
      }
    });
    function selectedCue() { var b = hap.querySelector('[role="radio"][aria-checked="true"]'); return /** @type {CueId} */ (b ? b.getAttribute('data-cue') : 'edge'); }
    var cueBtns = /** @type {HTMLElement[]} */ (Array.prototype.slice.call(hap.querySelectorAll('[role="radio"]')));
    /** @param {HTMLElement} b @param {boolean} play */
    function pickCue(b, play) {
      cueBtns.forEach(function (x) { var on = x === b; x.setAttribute('aria-checked', String(on)); x.tabIndex = on ? 0 : -1; x.closest('.st-cell').classList.toggle('is-on', on); });
      b.focus();
      if (play) cue(/** @type {CueId} */ (b.getAttribute('data-cue')), true);
    }
    cueBtns.forEach(function (b, i) {
      b.addEventListener('click', function () { pickCue(b, true); });
      b.addEventListener('keydown', function (e) {   // 2×2 grid navigation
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
    $('[data-hap-status]').textContent = canVibrate ? 'Pick a cue to feel it.' : 'This browser can\u2019t vibrate. Cues play as sound only.';

    /* ── settings ── */
    function syncControls() {
      /** @type {HTMLInputElement} */ ($('[data-ctl="static"]')).value = String(Math.round(profile.staticFloor * 100));
      $('[data-out="static"]').textContent = Math.round(profile.staticFloor * 100) + '%';
      /** @type {HTMLInputElement} */ ($('[data-ctl="volume"]')).value = String(Math.round(profile.volume * 100));
      $('[data-out="volume"]').textContent = Math.round(profile.volume * 100) + '%';
      $$('input[name="st-alerts"]').forEach(function (r) { r.checked = r.value === profile.alerts; });
      ['speak', 'speak2'].forEach(function (k) { /** @type {HTMLInputElement} */ ($('[data-ctl="' + k + '"]')).checked = profile.speak; });
      carrierDial.set(profile.carrier, false); buzzDial.set(profile.buzz, false);
    }
    $('[data-ctl="static"]').addEventListener('input', function (e) { profile.staticFloor = +(/** @type {HTMLInputElement} */ (e.target)).value / 100; syncControls(); });
    $('[data-ctl="volume"]').addEventListener('input', function (e) { profile.volume = +(/** @type {HTMLInputElement} */ (e.target)).value / 100; if (audio) audio.volume(profile.volume); syncControls(); });
    $$('input[name="st-alerts"]').forEach(function (r) { r.addEventListener('change', function () { profile.alerts = /** @type {AlertStyle} */ (r.value); }); });
    ['speak', 'speak2'].forEach(function (k) { $('[data-ctl="' + k + '"]').addEventListener('change', function (e) { profile.speak = /** @type {HTMLInputElement} */ (e.target).checked; if (!profile.speak && 'speechSynthesis' in window) { window.speechSynthesis.cancel(); queue = []; } saveProfile(profile); syncControls(); }); });

    /** @param {string} s */
    function showStage(s) {
      stage = s;
      root.querySelectorAll('[data-stage]').forEach(function (el) { /** @type {HTMLElement} */ (el).hidden = el.getAttribute('data-stage') !== s; });
      /** @type {HTMLElement} */ ($('[data-hud]')).hidden = s === 'intro';
      root.classList.toggle('is-live', s === 'live');
      // the buzz matrix lives in setup step 2, or in the live view's "Buzz" panel
      var host = s === 'live' ? $('[data-hap-live]') : $('[data-step="2"]');
      if (hap.parentElement !== host) host.appendChild(hap);
    }
    /** @param {number} n */
    function showStep(n) {
      step = n;
      root.querySelectorAll('[data-step]').forEach(function (el) { /** @type {HTMLElement} */ (el).hidden = el.getAttribute('data-step') !== String(n); });
      root.querySelectorAll('[data-step-tab]').forEach(function (el) {
        var on = el.getAttribute('data-step-tab') === String(n);
        el.classList.toggle('is-on', on);
        if (on) el.setAttribute('aria-current', 'step'); else el.removeAttribute('aria-current');
      });
      $('[data-act="back"]').hidden = n === 1;
      $('[data-act="next"]').textContent = n === 3 ? 'Save and start' : 'Next';
      var h = $('#st-s' + n + 'h'); if (h) h.focus();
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

    /* ── start: full screen, then the real permission checks ── */
    function start() {
      enterHud();
      var orientationAsk = askOrientation();          // iOS needs this inside the tap
      if (!audio) { try { audio = createAudio(profile); } catch (e) { audio = null; } }
      else if (audio.ctx.state === 'suspended') audio.ctx.resume();
      if (!raf) raf = requestAnimationFrame(tick);
      showStage('perm');
      $('#st-perm-h').focus();
      PERMS.forEach(function (p) { setCap(p[0], 'pending'); });
      /** @type {HTMLButtonElement} */ ($('[data-act="perm-next"]')).disabled = true;
      if (!audio) tellOnce('sound', 'Sound: not available in this browser.');
      checkStatic();
      orientationAsk
        .then(function () { return startCamera('environment', true); })
        .then(function () { return askMic(); })
        .then(function () {
          /** @type {HTMLButtonElement} */ ($('[data-act="perm-next"]')).disabled = false;
          $('[data-perm-note]').textContent = told.size ? 'Anything marked Denied or Not available stays off. To change a Denied item, allow it in your browser\u2019s site settings, then restart the demo.' : 'Everything this demo can use is on.';
        });
    }
    /** support checks that need no prompt */
    function checkStatic() {
      if (canVibrate) setCap('vibration', 'on', 'This browser can vibrate.', 'Available');
      else setCap('vibration', 'unavailable', !hasApi ? 'This browser can\u2019t vibrate (iPhone and iPad browsers can\u2019t).' : 'This device has no vibration motor.');
      if (SR && window.isSecureContext) setCap('voice', 'off', 'Supported. Turn it on in the live view.');
      else setCap('voice', 'unavailable', !SR ? 'This browser has no speech recognition.' : 'Needs a secure (https) page.');
      var nav = /** @type {any} */ (navigator);
      if (nav.getBattery) nav.getBattery().then(/** @param {any} b */ function (b) { battery = Math.round(b.level * 100) + '%' + (b.charging ? ', charging' : ''); setCap('battery', 'on', battery, battery); })
        .catch(function () { setCap('battery', 'unavailable', 'This browser didn\u2019t share it.'); });
      else setCap('battery', 'unavailable', 'This browser doesn\u2019t share the battery level.');
    }
    /** @returns {Promise<void>} */
    function askOrientation() {
      var DOE = /** @type {any} */ (window).DeviceOrientationEvent;
      if (!DOE) { setCap('orientation', 'unavailable', 'This browser has no motion sensor access.'); return Promise.resolve(); }
      function listen() {
        window.addEventListener('deviceorientation', onOrient); window.addEventListener('devicemotion', onMotion);
        // a sensor only counts as ON once it actually reports a value
        setTimeout(function () { if (!orientationSeen) setCap('orientation', 'unavailable', 'This device didn\u2019t report a direction (computers usually have no gyroscope).'); }, 1500);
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
        s.getTracks().forEach(function (t) { t.stop(); });   // only checking permission; voice commands use it later
        setCap('mic', 'on', 'Allowed. Used only when you turn voice commands on.', 'Allowed');
      }).catch(function (e) {
        if (e && e.name === 'NotAllowedError') setCap('mic', 'denied', 'Microphone access was not allowed.');
        else setCap('mic', 'unavailable', 'No microphone found.');
        if (cap.voice && cap.voice.s !== 'unavailable') setCap('voice', 'unavailable', 'Needs the microphone.');
      });
    }

    function enterLive() {
      var saved = saveProfile(profile);
      syncControls();
      showStage('live');
      $('[data-live-h]').focus();
      yawAnchor = yaw;
      say((saved ? 'Settings saved. ' : '') + (cap.orientation && cap.orientation.s === 'on'
        ? 'Hold the phone toward your path and tap Set my path direction. The tone is clearest when the phone faces that way.'
        : 'The phone direction sensor isn\u2019t available, so the direction tone is off.'));
      updateHud(true);
    }
    /** Full teardown: camera, mic, speech, audio, timers. Safe to call twice. */
    function teardown() {
      stopCamera(); stopListening();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      speaking = false; queue = [];
      if (audio) { var a = audio; audio = null; a.close(); }
      if (raf) cancelAnimationFrame(raf); raf = 0;
      window.removeEventListener('deviceorientation', onOrient); window.removeEventListener('devicemotion', onMotion);
      orientationSeen = false; yaw = null; yawAnchor = null; told.clear(); cap = {};
    }
    function exitDemo() { teardown(); leaveHud(); showStage('intro'); /** @type {HTMLElement} */ ($('[data-act="start"]')).focus(); }

    root.addEventListener('click', function (e) {
      var t = /** @type {HTMLElement} */ (e.target).closest('[data-act]'); if (!t || /** @type {HTMLButtonElement} */ (t).disabled) return;
      var act = t.getAttribute('data-act');
      if (act === 'start') start();
      else if (act === 'perm-next') { var saved = false; try { saved = !!localStorage.getItem(STORE_KEY); } catch (x) { /* blocked */ } if (saved) enterLive(); else { showStage('cal'); showStep(1); } }
      else if (act === 'next') { if (step < 3) showStep(step + 1); else enterLive(); }
      else if (act === 'back') showStep(Math.max(1, step - 1));
      else if (act === 'skip') enterLive();
      else if (act === 'exit') exitDemo();
      else if (act === 'recal') { showStage('cal'); showStep(1); }
      else if (act === 'mic') toggleListening();
      else if (act === 'switch') switchCamera();
      else if (act === 'torch') { torchManual = true; setTorch(!torchOn, true); }
      else if (act === 'reset') resetDirection();
      else if (act === 'status') say(statusSentence());
    });
    document.addEventListener('fullscreenchange', function () { if (active && native && document.fullscreenElement !== root) exitDemo(); });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && active && !native) exitDemo(); });
    try { if (localStorage.getItem(STORE_KEY)) { var n = $('[data-saved]'); n.hidden = false; n.textContent = 'Your saved settings were found on this device. Setup will be skipped.'; } } catch (e) { /* ignore */ }

    /* ── camera ── */
    /** @param {'environment'|'user'} want @param {boolean} [first] @returns {Promise<void>} */
    function startCamera(want, first) {
      stopCamera();
      wantFacing = want;
      setCap('camera', 'pending'); setCap('torch', 'pending');
      if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        var why = !window.isSecureContext ? 'The camera needs a secure (https) page.' : 'This browser can\u2019t use a camera.';
        setCap('camera', 'unavailable', why); setCap('torch', 'unavailable', 'Needs the camera.'); noCamera(why);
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
        setCap('camera', 'on', 'Camera on. ' + facingText() + '.', 'ON (' + facingShort() + ')');
        if (torchCapable) setCap('torch', 'off', 'Can be switched on. Turns on by itself when it\u2019s dark.', 'Available');
        else setCap('torch', 'unavailable', facing === 'environment' ? 'This phone\u2019s flashlight can\u2019t be controlled from the browser.' : 'Only back cameras have a flashlight.');
        if (facing !== 'environment') loadDetector();
        if (!first && facing !== want && want === 'environment') tellOnce('back:' + facing, 'No back camera found. ' + facingText() + '.');
        root.classList.add('is-cam');
        process(); updateHud(true);
      }).catch(function (err) {
        var denied = err && err.name === 'NotAllowedError';
        var why = denied ? 'Camera access was not allowed.' : 'No camera was found.';
        setCap('camera', denied ? 'denied' : 'unavailable', why); setCap('torch', 'unavailable', 'Needs the camera.');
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
    function facingShort() { return facing === 'environment' ? 'Back camera' : facing === 'user' ? 'Front camera' : 'direction not reported'; }
    function facingText() { return facing === 'environment' ? 'Back camera' : facing === 'user' ? 'Front camera, facing you' : 'This camera doesn\u2019t report which way it faces (usual for computer webcams)'; }
    function switchCamera() {
      if (!cap.camera || cap.camera.s === 'denied') { say('The camera wasn\u2019t allowed, so it can\u2019t be switched.'); return; }
      /** @type {'environment'|'user'} */
      var to = wantFacing === 'environment' ? 'user' : 'environment';
      startCamera(to).then(function () {
        if (stream && facing && facing !== to) tellOnce('switch:' + to, 'This device has no ' + (to === 'user' ? 'front' : 'back') + ' camera. Still using: ' + facingShort() + '.');
        else if (stream) say('Camera switched. ' + facingText() + '.');
      });
    }
    function stopCamera() {
      if (procTimer) { clearTimeout(procTimer); procTimer = 0; }
      if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
      video.srcObject = null; torchOn = false; torchCapable = false; faceSeen = false; faceBox = null; lumaAvg = -1; facing = '';
      if (detector) { try { detector.close(); } catch (e) { /* ignore */ } detector = null; } detectorState = 'off';
      lastFace = null; lastDark = null;
    }
    /** @param {boolean} on @param {boolean} [byUser] */
    function setTorch(on, byUser) {
      if (!stream || !torchCapable) { if (byUser) say(cap.torch ? 'Flashlight: not available. ' + cap.torch.why : 'Flashlight: not available.'); return; }
      var track = stream.getVideoTracks()[0];
      track.applyConstraints(/** @type {any} */ ({ advanced: [{ torch: on }] })).then(function () {
        torchOn = on; if (on) torchSince = performance.now();
        setCap('torch', on ? 'on' : 'off', on ? 'On.' : 'Off.', 'ON');
        say(on ? (byUser ? 'Flashlight on.' : 'It\u2019s dark. Flashlight on.') : (byUser ? 'Flashlight off.' : 'Bright again. Flashlight off.'));
        updateHud(true);
      }).catch(function () { torchCapable = false; setCap('torch', 'unavailable', 'The phone refused to switch the flashlight.'); updateHud(true); });
    }
    /** adaptive-rate loop: real light level and (front / unknown camera) real face detection */
    function process() {
      if (!stream || !alive) return;
      var now = performance.now();
      if (video.readyState >= 2) {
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
        if (detector && detectorState === 'ready') {
          try {
            var res = detector.detectForVideo(video, now), det = res && res.detections && res.detections[0];
            faceSeen = !!det;
            faceBox = det && det.boundingBox ? { x: det.boundingBox.originX, y: det.boundingBox.originY, w: det.boundingBox.width, h: det.boundingBox.height } : null;
          } catch (e) { /* frame not ready */ }
        }
      }
      var still = motionSeen && now - lastMotionAt > 2000;
      fps = still ? 12 : 30;
      procTimer = window.setTimeout(process, 1000 / fps);
    }
    function loadDetector() {
      if (detector || detectorState === 'loading') return;
      detectorState = 'loading';
      import(BASE + 'vendor/mediapipe/vision_bundle.mjs').then(function (vision) {
        return vision.FilesetResolver.forVisionTasks(BASE + 'vendor/mediapipe/wasm').then(/** @param {any} files */ function (files) {
          return vision.FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: BASE + 'vendor/mediapipe/blaze_face_short_range.tflite', delegate: 'CPU' }, runningMode: 'VIDEO', minDetectionConfidence: 0.5 });
        });
      }).then(/** @param {any} d */ function (d) {
        if (!alive || !stream) { try { d.close(); } catch (e) { /* ignore */ } detectorState = 'off'; return; }
        detector = d; detectorState = 'ready'; updateHud(true);
      }).catch(function () { detectorState = 'failed'; tellOnce('face', 'Face detection: not available. It couldn\u2019t load on this device.'); updateHud(true); });
    }

    /* ── direction (real gyroscope only) ── */
    /** @param {DeviceOrientationEvent} e */
    function onOrient(e) {
      if (e.alpha == null) return;
      yaw = e.alpha;
      if (!orientationSeen) { orientationSeen = true; setCap('orientation', 'on', 'Reporting direction.', 'ON'); }
      if (yawAnchor == null) yawAnchor = yaw;
    }
    /** @param {DeviceMotionEvent} e */
    function onMotion(e) {
      var a = e.acceleration; if (!a || a.x == null) return;
      motionSeen = true;
      if (Math.hypot(a.x || 0, a.y || 0, a.z || 0) > 0.15) lastMotionAt = performance.now();
    }
    function resetDirection() {
      if (!orientationSeen || yaw == null) { say('Phone direction: not available. ' + (cap.orientation ? cap.orientation.why : '')); return; }
      yawAnchor = yaw; offAxis = false; say('Path direction set.');
    }
    function yawDelta() { return orientationSeen && yaw != null && yawAnchor != null ? wrap(yaw - yawAnchor) : null; }

    /* ── per frame: direction tone, real-event cues, gate, overlay ── */
    /** @param {number} now */
    function tick(now) {
      raf = alive && active ? requestAnimationFrame(tick) : 0;
      if (!audio) return;
      if (stage === 'cal' && step === 1) audio.tune({ freq: profile.carrier * 1.4, signal: 0.45 + 0.1 * Math.sin(now / 900), pan: 0, staticFloor: profile.staticFloor });
      else if (stage === 'live') liveTick();
      else audio.silence();
      if (stage === 'live' && !overlay.hidden) drawOverlay();
    }
    function liveTick() {
      var d = yawDelta();
      if (d == null || !audio) { if (audio) audio.silence(); }
      else {
        var signal = clamp(1 - Math.abs(d) / 90, 0, 1);
        audio.tune({ freq: profile.carrier * (1 + signal * 0.6), signal: signal, pan: clamp(-d / 60, -1, 1), staticFloor: profile.staticFloor });
        var off = Math.abs(d) > YAW_LIMIT;
        if (off !== offAxis) { offAxis = off; cue(off ? 'edge' : 'clear'); }
      }
      gateCheck();
      lightCheck();
    }
    /** front / unknown camera: real face + real direction decide what is said */
    function gateCheck() {
      if (!stream || facing === 'environment') { lastGate = ''; return; }
      var g = '', d = yawDelta();
      if (detectorState === 'ready' && faceSeen) g = 'face';
      else if (d != null && Math.abs(d) > YAW_LIMIT) g = d > 0 ? 'left' : 'right';   // alpha grows counter-clockwise
      else if (detectorState === 'ready') g = 'ok';
      if (g === lastGate) return;
      lastGate = g;
      var who = facing === 'user' ? 'Front camera active' : 'Camera active';   // never call an unlabelled camera "front"
      if (g === 'face') { cue('warning'); say(who + '\u2014pointing at your face. Turn the screen away from you toward your path.', 'warn'); }
      else if (g === 'left' || g === 'right') say(who + '\u2014angled ' + g + '. Rotate slightly ' + (g === 'left' ? 'right' : 'left') + ' to face your path.', 'warn');
      else if (g === 'ok') say(who + '\u2014no face in view.');
    }
    function lightCheck() {
      if (lumaAvg < 0) return;
      var dark = lumaAvg < DARK;
      if (dark !== lastDark) {
        if (lastDark !== null && profile.alerts === 'details') say(dark ? 'It\u2019s dark here.' : 'There\u2019s light now.');
        if (dark && !torchCapable && lastDark !== true) tellOnce('dark-no-torch', 'It\u2019s dark and the flashlight isn\u2019t available. ' + (cap.torch ? cap.torch.why : ''));
        lastDark = dark;
      }
      if (profile.alerts === 'details' && detectorState === 'ready' && faceSeen !== lastFace && lastFace !== null && facing === 'environment') say(faceSeen ? 'A face is in view.' : 'No face in view.');
      lastFace = faceSeen;
    }

    /* ── HUD ── */
    var lastHud = 0;
    /** @param {boolean} force */
    function updateHud(force) {
      var now = performance.now();
      if (!force && now - lastHud < 200) return; lastHud = now;
      text('[data-tel="camera"]', stream ? 'ON (' + facingShort() + ')' : cap.camera ? (cap.camera.s === 'denied' ? 'Denied' : cap.camera.s === 'pending' ? 'Starting\u2026' : 'Not available') : 'Not started');
      text('[data-tel="light"]', lumaAvg < 0 ? (stream ? 'Measuring\u2026' : 'Not available (no camera)') : Math.round(lumaAvg / 2.55) + '%' + (lumaAvg < DARK ? ' (dark)' : ''));
      text('[data-tel="torch"]', !stream ? 'Not available (no camera)' : torchCapable ? (torchOn ? 'ON' : 'Off') : 'Not available');
      var d = yawDelta();
      text('[data-tel="dir"]', d == null ? 'Not available' : Math.abs(d) <= YAW_LIMIT ? 'Facing your path' : 'Turned ' + (d > 0 ? 'left' : 'right') + ' ' + Math.round(Math.abs(d)) + '\u00B0');
      text('[data-tel="face"]', !stream ? 'Not available (no camera)' : detectorState === 'ready' ? (faceSeen ? 'Face detected' : 'No face') : detectorState === 'loading' ? 'Loading\u2026' : detectorState === 'failed' ? 'Not available' : 'Off (back camera)');
      text('[data-tel="vibration"]', canVibrate ? 'Available' : 'Not available');
      text('[data-tel="voice"]', listening ? 'Listening' : cap.voice && cap.voice.s === 'unavailable' ? 'Not available' : 'Off');
      text('[data-tel="battery"]', battery || 'Not available');
      var tb = /** @type {HTMLButtonElement} */ ($('[data-act="torch"]'));
      tb.disabled = !(stream && torchCapable); tb.setAttribute('aria-pressed', String(torchOn)); tb.textContent = 'Flashlight: ' + (stream && torchCapable ? (torchOn ? 'on' : 'off') : 'not available');
      var vb = /** @type {HTMLButtonElement} */ ($('[data-act="mic"]'));
      vb.disabled = !!(cap.voice && cap.voice.s === 'unavailable'); if (vb.disabled) vb.textContent = 'Voice commands: not available';
      callouts(d);
    }
    /** only real states @param {number|null} d */
    function callouts(d) {
      /** @type {[string,string,string][]} */
      var items = [];
      if (!stream) items.push(['muted', 'No camera', cap.camera ? cap.camera.why : 'Camera not started']);
      else {
        if (facing !== 'environment' && detectorState === 'ready') items.push(faceSeen ? ['warn', 'Face detected', 'Turn the screen away from you, toward your path'] : ['ok', 'No face in view', facingShort() === 'Front camera' ? 'Front camera' : 'Camera (direction not reported)']);
        if (torchOn) items.push(['info', 'Flashlight ON', 'Light level ' + Math.round(lumaAvg / 2.55) + '%']);
        else if (lumaAvg >= 0 && lumaAvg < DARK) items.push(['info', 'Dark', torchCapable ? 'Flashlight turns on by itself' : 'Flashlight not available']);
      }
      if (d != null && Math.abs(d) > YAW_LIMIT) items.push(['warn', 'Turned ' + (d > 0 ? 'left' : 'right') + ' ' + Math.round(Math.abs(d)) + '\u00B0', 'Rotate ' + (d > 0 ? 'right' : 'left') + ' to face your path']);
      var ul = $('[data-callouts]'), sig = items.map(function (i) { return i.join('|'); }).join('/');
      if (ul.getAttribute('data-sig') === sig) return;
      ul.setAttribute('data-sig', sig);
      while (ul.firstChild) ul.removeChild(ul.firstChild);
      items.forEach(function (it) {
        var li = document.createElement('li'); li.className = 'st-call st-call--' + it[0];
        var b = document.createElement('b'); b.textContent = it[1];
        var s = document.createElement('span'); s.textContent = it[2];
        li.appendChild(b); li.appendChild(s); ul.appendChild(li);
      });
    }
    function statusSentence() {
      var d = yawDelta();
      return [
        'Camera: ' + (stream ? facingShort() : 'off') + '.',
        stream && lumaAvg >= 0 ? 'Light ' + Math.round(lumaAvg / 2.55) + ' percent.' : '',
        torchCapable ? 'Flashlight ' + (torchOn ? 'on.' : 'off.') : '',
        stream && detectorState === 'ready' ? (faceSeen ? 'A face is in view.' : 'No face in view.') : '',
        d == null ? 'Phone direction not available.' : Math.abs(d) <= YAW_LIMIT ? 'Facing your path.' : 'Turned ' + (d > 0 ? 'left' : 'right') + ' ' + Math.round(Math.abs(d)) + ' degrees.',
        'Distance isn\u2019t measured in this prototype.'
      ].filter(Boolean).join(' ');
    }
    /** @param {string} sel @param {string} v */
    function text(sel, v) { var el = $(sel); if (el && el.textContent !== v) el.textContent = v; }
    setInterval(function () { if (active && stage === 'live') updateHud(false); }, 250);

    /** real face box only; nothing simulated is drawn */
    function drawOverlay() {
      var w = overlay.clientWidth || 600, h = overlay.clientHeight || 400, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (overlay.width !== Math.round(w * dpr) || overlay.height !== Math.round(h * dpr)) { overlay.width = Math.round(w * dpr); overlay.height = Math.round(h * dpr); }
      var g = /** @type {CanvasRenderingContext2D} */ (overlay.getContext('2d')); g.setTransform(dpr, 0, 0, dpr, 0, 0);
      g.clearRect(0, 0, w, h);
      if (!faceBox || !video.videoWidth) return;
      var vw = video.videoWidth, vh = video.videoHeight, sc = Math.max(w / vw, h / vh), dx = (w - vw * sc) / 2, dy = (h - vh * sc) / 2;
      var bx = faceBox.x * sc + dx, by = faceBox.y * sc + dy, bw = faceBox.w * sc, bh = faceBox.h * sc;
      if (video.classList.contains('is-mirror')) bx = w - bx - bw;
      g.strokeStyle = '#FF2A00'; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh);
      g.font = '600 14px "IBM Plex Sans", system-ui, sans-serif';
      g.fillStyle = 'rgba(11,14,18,0.9)'; g.fillRect(bx, Math.max(0, by - 28), 128, 26);
      g.fillStyle = '#FFFFFF'; g.fillText('Face detected', bx + 8, Math.max(18, by - 10));
    }

    /* ── voice commands (real recognition only) ── */
    /** @param {string} raw */
    function command(raw) {
      var c = raw.toLowerCase().replace(/[\u2019']/g, '');
      caption('You said: \u201C' + raw + '\u201D');
      if (/switch camera|other camera/.test(c)) switchCamera();
      else if (/flash|torch|light on|light off/.test(c)) { torchManual = true; setTorch(/off/.test(c) ? false : /on/.test(c) ? true : !torchOn, true); }
      else if (/set|reset|recalibrat|direction/.test(c)) resetDirection();
      else if (/status|ahead|where/.test(c)) say(statusSentence());
      else if (/exit|stop demo|close/.test(c)) exitDemo();
      else say('Sorry, I didn\u2019t catch that. Try: switch camera, flashlight on, set direction, status, or exit.');
    }
    function toggleListening() { if (listening) stopListening(); else startListening(); }
    function startListening() {
      if (!SR || (cap.voice && cap.voice.s === 'unavailable')) { tellOnce('voice:unavailable', 'Voice commands: not available. ' + (cap.voice ? cap.voice.why : '')); return; }
      try {
        recog = new SR(); recog.lang = 'en-US'; recog.continuous = true; recog.interimResults = false;
        recog.onresult = /** @param {any} e */ function (e) { var r = e.results[e.results.length - 1]; if (r.isFinal) command(String(r[0].transcript).trim()); };
        recog.onerror = /** @param {any} e */ function (e) {
          if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { setCap('voice', 'denied', 'Speech recognition was not allowed.'); stopListening(); }
          else if (e.error === 'network') { setCap('voice', 'unavailable', 'This browser\u2019s speech recognition needs an internet connection.'); stopListening(); }
        };
        recog.onend = function () { if (listening && alive) { try { recog.start(); } catch (x) { /* started */ } } };
        recog.start(); listening = true;
        var b = $('[data-act="mic"]'); b.setAttribute('aria-pressed', 'true'); b.textContent = 'Voice commands: listening';
        say('Listening. Say: switch camera, flashlight on, set direction, status, or exit.');
      } catch (e) { setCap('voice', 'unavailable', 'It couldn\u2019t start.'); }
      updateHud(true);
    }
    function stopListening() {
      listening = false;
      if (recog) { try { recog.onend = null; recog.abort(); } catch (e) { /* ignore */ } recog = null; }
      var b = root.querySelector('[data-act="mic"]');
      if (b && !(cap.voice && cap.voice.s === 'unavailable')) { b.setAttribute('aria-pressed', 'false'); b.textContent = 'Voice commands: off'; }
    }

    /* layout: keep overlays clear of the top bar and deck */
    var deckEl = /** @type {HTMLElement} */ ($('.st-deck')), topEl = /** @type {HTMLElement} */ ($('.st-top'));
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { root.style.setProperty('--deck-h', (deckEl.offsetHeight + 12) + 'px'); }).observe(deckEl);
      new ResizeObserver(function () { root.style.setProperty('--top-h', (topEl.offsetHeight + 8) + 'px'); }).observe(topEl);
      var telEl = /** @type {HTMLElement} */ ($('.st-tel'));
      new ResizeObserver(function () { root.style.setProperty('--tel-h', (telEl.offsetHeight + 8) + 'px'); }).observe(telEl);
    }
    document.addEventListener('visibilitychange', function () {
      if (!audio) return;
      if (document.hidden && audio.ctx.state === 'running') audio.ctx.suspend();
      else if (!document.hidden && active) audio.ctx.resume();
    });
    window.addEventListener('pagehide', function () { alive = false; teardown(); leaveHud(); });

    syncControls();
    showStage('intro');
  }

  function scan() { document.querySelectorAll('[data-sb-demo="spatialtuner"]').forEach(mount); }
  scan();
  var mo = new MutationObserver(function () { scan(); if (document.querySelector('[data-sb-demo="spatialtuner"][data-ready]')) mo.disconnect(); });
  mo.observe(document.body, { childList: true, subtree: true });
})();
