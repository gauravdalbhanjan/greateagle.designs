// @ts-check
/* ══════════════════════════════════════════════════════════════════════
   SpatialTuner: live prototype for the case study (home/spatialtuner.html).
   Zero backend. Mounts into [data-sb-demo="spatialtuner"] once the sketchbook
   renderer has drawn that sheet.

   Launch: "Start the demo" opens a full-screen HUD on the same tap (native
   fullscreen where allowed, otherwise a fixed 100dvh layer). "Exit demo" in
   the HUD (or Esc) tears everything down and returns to the page.

   Pipelines
   - Audio:   Web Audio "radio tuning" (carrier + bandpassed pink-noise static,
              stereo pan, sonic icons).
   - Haptics: navigator.vibrate() where supported, a waveform visualiser always,
              and an optional sub-bass thump (off by default).
   - Voice:   SpeechRecognition (if present) + speechSynthesis with ducking.
   - Vision:  optional live camera, shown full-bleed behind the HUD. Back camera:
              luminance-triggered torch. Front: MediaPipe FaceDetector
              (self-hosted, loaded on demand) + device yaw. Distances are
              SIMULATED and labelled so.
   - Practice room: a top-down room (and a tabletop for hand search) used
              whenever the camera is off, not allowed or not available.
   All text written into the page uses textContent; markup strings are static.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /** @typedef {'low'|'balanced'|'high'} HapticLevel */
  /** @typedef {'room'|'reach'} Cone */
  /** @typedef {'important'|'details'} AlertStyle */
  /** @typedef {'sweep'|'spiral'|'grid'} Pattern */
  /** @typedef {'face'|'left'|'right'|'forward'} Pose */
  /** @typedef {{ carrier:number, staticFloor:number, haptic:HapticLevel, cone:Cone, alerts:AlertStyle, subBass:boolean, speak:boolean, volume:number }} Profile */
  /** @typedef {{ id:string, label:string, x:number, y:number, r:number, kind:'static'|'drop'|'moving'|'wall', vx?:number }} Obstacle */
  /** @typedef {{ d:number|null, target:Obstacle|null, angle:number, pan:number, signal:number, hazard:boolean, near?:Obstacle|null }} Reading */
  /** @typedef {'S1'|'S2'|'S3'|'S4'|'S5'} SensorState */

  var SCRIPT = /** @type {HTMLScriptElement|null} */ (document.currentScript);
  var BASE = SCRIPT && SCRIPT.src ? new URL('.', SCRIPT.src).href : '../assets/spatialtuner/';
  var STORE_KEY = 'spatialtuner:profile';

  /** @type {Profile} */
  var DEFAULTS = { carrier: 330, staticFloor: 0.35, haptic: 'balanced', cone: 'room', alerts: 'important', subBass: false, speak: true, volume: 0.7 };
  var CONE_M = { room: 3.0, reach: 0.8 };
  var BAND_MIN = 0.3, BAND_MAX = 4.0, CRITICAL_DROP = 0.6, FRONT_MAX = 1.0, YAW_LIMIT = 25;
  var LEVEL = { low: { dur: 0.6, gap: 1.3 }, balanced: { dur: 1, gap: 1 }, high: { dur: 1.4, gap: 0.8 } };
  var PATTERN = { edge: [20, 40, 20], hazard: [120, 60, 120, 60, 250] };

  /** @param {number} v @param {number} a @param {number} b */
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  /** @param {number} a @param {number} b @param {number} t */
  function lerp(a, b, t) { return a + (b - a) * t; }
  /** @param {number} m */
  function metres(m) { return m < 1 ? Math.round(m * 100) + ' centimetres' : (Math.round(m * 10) / 10) + ' metres'; }
  /** @param {number} m */
  function short(m) { return m < 1 ? Math.round(m * 100) + ' cm' : (Math.round(m * 10) / 10).toFixed(1) + ' m'; }
  /** @param {number} deg */
  function side(deg) { return Math.abs(deg) < 10 ? 'straight ahead' : (deg < 0 ? 'to your left' : 'to your right'); }

  function loadProfile() {
    try { var p = JSON.parse(localStorage.getItem(STORE_KEY) || 'null'); if (p) return /** @type {Profile} */ (Object.assign({}, DEFAULTS, p)); } catch (e) { /* storage blocked */ }
    return /** @type {Profile} */ (Object.assign({}, DEFAULTS));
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
    var pan = ctx.createStereoPanner(); pan.connect(master);
    duck.connect(pan);
    var fxPan = ctx.createStereoPanner(); fxPan.connect(master);

    var carrierGain = ctx.createGain(); carrierGain.gain.value = 0; carrierGain.connect(duck);
    var osc = ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = profile.carrier; osc.connect(carrierGain);
    var osc2 = ctx.createOscillator(); osc2.type = 'triangle'; osc2.frequency.value = profile.carrier * 2.003;
    var osc2g = ctx.createGain(); osc2g.gain.value = 0.18; osc2.connect(osc2g); osc2g.connect(carrierGain);

    /* pink noise (Paul Kellet's filter), 2 s loop */
    var len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), data = buf.getChannelData(0);
    var b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
    for (var i = 0; i < len; i++) {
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

    var T = 0.06;
    /** @param {AudioParam} p @param {number} v @param {number} [tc] */
    function to(p, v, tc) { p.setTargetAtTime(v, ctx.currentTime, tc || T); }
    /** @param {{ type?:OscillatorType, f:number, f2?:number, dur:number, gain:number, panTo?:number }} o */
    function tone(o) {
      var t = ctx.currentTime, g = ctx.createGain(), s = ctx.createOscillator();
      s.type = o.type || 'sine'; s.frequency.setValueAtTime(o.f, t);
      if (o.f2) s.frequency.exponentialRampToValueAtTime(o.f2, t + o.dur);
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.gain, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
      fxPan.pan.setValueAtTime(o.panTo || 0, t);
      s.connect(g); g.connect(fxPan); s.start(t); s.stop(t + o.dur + 0.05);
    }
    /** @param {{ lp?:number, bp?:number, q?:number, dur:number, gain:number, panTo?:number }} o */
    function burst(o) {
      var t = ctx.currentTime, src = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
      src.buffer = buf; f.type = o.bp ? 'bandpass' : 'lowpass'; f.frequency.value = o.bp || o.lp || 300; f.Q.value = o.q || 0.8;
      g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(o.gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + o.dur);
      fxPan.pan.setValueAtTime(o.panTo || 0, t);
      src.connect(f); f.connect(g); g.connect(fxPan); src.start(t, Math.random()); src.stop(t + o.dur + 0.05);
    }
    return {
      ctx: ctx,
      /** @param {{ freq:number, signal:number, pan:number, staticFloor:number, mute?:boolean }} s */
      tune: function (s) {
        to(osc.frequency, s.freq); to(osc2.frequency, s.freq * 2.003);
        to(carrierGain.gain, s.mute ? 0 : 0.015 + 0.15 * s.signal);
        to(noiseGain.gain, s.staticFloor * (0.25 + 0.75 * (1 - s.signal)) * 0.5);
        to(band.frequency, 700 + 2600 * (1 - s.signal), 0.12);
        to(pan.pan, clamp(s.pan, -1, 1));
      },
      silence: function () { to(carrierGain.gain, 0); to(noiseGain.gain, 0); },
      /** clear path: two-partial harmonic ping @param {number} p */
      ping: function (p) { tone({ f: 1320, dur: 0.18, gain: 0.12, panTo: p }); tone({ f: 1980, dur: 0.14, gain: 0.05, panTo: p }); },
      /** approaching obstacle: soft low-pass thud @param {number} p */
      thud: function (p) { burst({ lp: 240, dur: 0.22, gain: 0.5, panTo: p }); tone({ f: 90, f2: 55, dur: 0.2, gain: 0.25, panTo: p }); },
      /** critical hazard ONLY: radio-static burst through a narrow "voice band" @param {number} p */
      hazard: function (p) { burst({ bp: 1800, q: 9, dur: 0.45, gain: 0.9, panTo: p }); tone({ type: 'square', f: 880, f2: 660, dur: 0.3, gain: 0.05, panTo: p }); },
      /** edge lock: crisp tick @param {number} p */
      tick: function (p) { tone({ f: 2400, dur: 0.035, gain: 0.08, panTo: p }); },
      /** sub-bass tactile thump (opt-in) @param {number} ms */
      thump: function (ms) { tone({ f: 48, f2: 40, dur: Math.max(0.05, ms / 1000), gain: 0.5 }); },
      /** @param {boolean} on */
      duck: function (on) { to(duck.gain, on ? 0.18 : 1, 0.08); },
      /** @param {number} v */
      volume: function (v) { to(master.gain, v); },
      close: function () { try { osc.stop(); osc2.stop(); noise.stop(); } catch (e) { /* already stopped */ } return ctx.close().catch(function () {}); }
    };
  }

  /* ─── Markup (static strings only) ─────────────────────────────────── */
  function seg(/** @type {string} */ name, /** @type {string} */ legend, /** @type {[string,string][]} */ opts, /** @type {string} */ cls) {
    return '<fieldset class="st-seg' + (cls ? ' ' + cls : '') + '"><legend>' + legend + '</legend>' + opts.map(function (o) {
      return '<label><input type="radio" name="' + name + '" value="' + o[0] + '"><span>' + o[1] + '</span></label>';
    }).join('') + '</fieldset>';
  }
  var MARKUP =
    /* in-page launcher */
    '<div class="st-intro" data-stage="intro">' +
      '<p class="st-title"><span class="st-dot" aria-hidden="true"></span>SpatialTuner \u00B7 live prototype</p>' +
      '<p class="st-lede">Hear the room like a radio. Turn a dial to scan: the tone gets clearer as something gets closer, and your phone buzzes. A voice speaks only for real dangers, or when you ask.</p>' +
      '<ul class="st-facts">' +
        '<li>Opens full screen. Sound on; headphones help you hear left and right.</li>' +
        '<li>Camera and microphone are optional. You\u2019re asked only if you turn them on. Without them, a practice room shows everything.</li>' +
        '<li>Distances are simulated in this prototype. Face detection and the light check are real when the camera is on.</li>' +
      '</ul>' +
      '<button type="button" class="st-btn st-btn--go" data-act="start">Start the demo</button>' +
      '<p class="st-note" data-saved hidden></p>' +
    '</div>' +

    /* full-screen HUD */
    '<div class="st-hud" data-hud hidden>' +
      '<div class="st-view" data-viewport>' +
        '<canvas class="st-canvas" data-canvas tabindex="0" role="img" aria-label="Practice room"></canvas>' +
        '<video class="st-video" data-video playsinline muted hidden></video>' +
        '<canvas class="st-overlay" data-overlay aria-hidden="true" hidden></canvas>' +
      '</div>' +

      '<header class="st-top">' +
        '<div class="st-card st-cam" data-cam><span class="st-cam-dot" aria-hidden="true"></span><span><b>Camera status:</b> <span data-tel="camera"></span></span></div>' +
        '<dl class="st-card st-tel" aria-label="Status">' +
          '<div><dt>Phone direction</dt><dd data-tel="lock"></dd></div>' +
          '<div><dt>Flashlight</dt><dd data-tel="torch"></dd></div>' +
          '<div><dt>Scanning</dt><dd data-tel="fps"></dd></div>' +
          '<div><dt>Battery</dt><dd data-tel="battery"></dd></div>' +
          '<div><dt>Battery use</dt><dd data-tel="power"></dd></div>' +
        '</dl>' +
        '<button type="button" class="st-btn st-btn--exit" data-act="exit">Exit demo</button>' +
      '</header>' +

      /* calibration */
      '<section class="st-card st-cal" data-stage="cal" hidden aria-labelledby="st-cal-h">' +
        '<h2 class="st-cal-h" id="st-cal-h">Set it up for you</h2>' +
        '<ol class="st-steps" aria-label="Setup steps"><li data-step-tab="1">1 \u00B7 Sound</li><li data-step-tab="2">2 \u00B7 Buzz</li><li data-step-tab="3">3 \u00B7 Search &amp; alerts</li></ol>' +
        '<section class="st-step" data-step="1" aria-labelledby="st-s1h">' +
          '<h3 id="st-s1h" tabindex="-1">Pick a tone you like</h3>' +
          '<p class="st-help">Turn the dial to choose the tone pitch. Then set the background hiss: the soft static you hear when nothing is nearby.</p>' +
          '<div class="st-row st-row--center"><div data-dial="carrier"></div></div>' +
          '<label class="st-range"><span>Background hiss</span><input type="range" min="0" max="100" step="1" data-ctl="static"><output data-out="static"></output></label>' +
          '<label class="st-range"><span>Sound level</span><input type="range" min="0" max="100" step="1" data-ctl="volume"><output data-out="volume"></output></label>' +
        '</section>' +
        '<section class="st-step" data-step="2" aria-labelledby="st-s2h" hidden>' +
          '<h3 id="st-s2h" tabindex="-1">How strong should the buzz be?</h3>' +
          '<p class="st-help">Pick a buzz strength, then try each kind of buzz. iPhones and computers can\u2019t vibrate from a web page, so the buzz also shows as a moving line below.</p>' +
          seg('st-haptic', 'Buzz strength', [['low', 'Gentle'], ['balanced', 'Medium'], ['high', 'Strong']]) +
          '<div class="st-row">' +
            '<button type="button" class="st-btn" data-test="edge">Try: touching an edge</button>' +
            '<button type="button" class="st-btn" data-test="prox">Try: getting closer</button>' +
            '<button type="button" class="st-btn" data-test="hazard">Try: danger warning</button>' +
          '</div>' +
          '<label class="st-check"><input type="checkbox" data-ctl="subbass"><span>Also play each buzz as a deep sound (off unless you turn it on)</span></label>' +
          '<div data-haptic-viz-cal></div>' +
        '</section>' +
        '<section class="st-step" data-step="3" aria-labelledby="st-s3h" hidden>' +
          '<h3 id="st-s3h" tabindex="-1">How far to search, and how much to say</h3>' +
          seg('st-cone', 'Search distance', [['reach', 'Close to you (arm\u2019s reach)'], ['room', 'Across the room']], 'st-seg--wide') +
          seg('st-alerts', 'Alert style', [['important', 'Only important warnings'], ['details', 'Extra details (names things as you pass them)']], 'st-seg--wide') +
          '<label class="st-check"><input type="checkbox" data-ctl="speak"><span>Read alerts out loud (they always show on screen too)</span></label>' +
        '</section>' +
        '<div class="st-row st-row--nav">' +
          '<button type="button" class="st-btn st-btn--ghost" data-act="back">Back</button>' +
          '<button type="button" class="st-btn st-btn--ghost" data-act="skip">Skip, use my saved settings</button>' +
          '<button type="button" class="st-btn st-btn--go" data-act="next">Next</button>' +
        '</div>' +
      '</section>' +

      /* live navigation */
      '<div class="st-live" data-stage="live" hidden>' +
        '<h2 class="st-sr" tabindex="-1" data-live-h>Navigation</h2>' +
        '<ul class="st-callouts" data-callouts aria-label="What the demo sees"></ul>' +
        '<p class="st-card st-readout" data-readout aria-live="off"></p>' +
        '<div class="st-card st-deck" role="group" aria-label="Controls">' +
          '<div class="st-deck-l">' +
            seg('st-pat', 'How to search', [['sweep', 'Walking: sweep side to side'], ['spiral', 'Find by hand: spiral out'], ['grid', 'Find by hand: row by row']], 'st-seg--stack') +
            seg('st-dist', 'Search distance', [['reach', 'Close to you (arm\u2019s reach)'], ['room', 'Across the room']], 'st-seg--stack') +
          '</div>' +
          '<div class="st-deck-dial"><div data-dial="sweep"></div>' +
            '<label class="st-check st-check--s"><input type="checkbox" data-ctl="auto"><span>Scan for me</span></label></div>' +
          '<div class="st-deck-r">' +
            '<button type="button" class="st-btn st-mic" data-act="mic" aria-pressed="false">Voice control: off</button>' +
            '<div class="st-chips" role="group" aria-label="Say or tap a command">' +
              '<button type="button" class="st-chip" data-cmd="widen search">Search farther</button>' +
              '<button type="button" class="st-chip" data-cmd="narrow focus">Search closer</button>' +
              '<button type="button" class="st-chip" data-cmd="tactile reach mode">Find by hand</button>' +
              '<button type="button" class="st-chip" data-cmd="switch camera">Switch camera</button>' +
              '<button type="button" class="st-chip" data-cmd="recalibrate">Reset direction</button>' +
              '<button type="button" class="st-chip" data-cmd="what\u2019s ahead">What\u2019s ahead?</button>' +
            '</div>' +
            seg('st-src', 'Show', [['sandbox', 'Practice room'], ['camera', 'My camera']], 'st-seg--s') +
            '<button type="button" class="st-btn st-btn--warn" data-act="fail">Test: back camera stops working</button>' +
            '<button type="button" class="st-btn st-btn--ghost" data-act="rear" hidden>Go back to the back camera</button>' +
            '<details class="st-more"><summary>Practice room settings</summary><div class="st-more-b">' +
              seg('st-light', 'Room light', [['bright', 'Bright'], ['dark', 'Dark']], 'st-seg--s') +
              '<label class="st-check st-check--s"><input type="checkbox" data-ctl="torch" checked><span>Phone has a flashlight</span></label>' +
              '<label class="st-sel"><span>Move an object</span><select data-ctl="obstacle"></select></label>' +
              '<p class="st-hint">Drag objects on the map, or select the map and use the arrow keys.</p>' +
              '<div data-pose-set hidden>' + seg('st-pose', 'Pretend the front camera is', [['face', 'Facing me'], ['left', 'Turned left'], ['right', 'Turned right'], ['forward', 'Facing my path']], 'st-seg--s') + '</div>' +
              '<label class="st-check st-check--s"><input type="checkbox" data-ctl="subbass2"><span>Deep sound with each buzz</span></label>' +
              '<label class="st-check st-check--s"><input type="checkbox" data-ctl="speak2"><span>Read alerts out loud</span></label>' +
              '<button type="button" class="st-btn st-btn--ghost st-btn--s" data-act="recal">Change my settings</button>' +
            '</div></details>' +
          '</div>' +
        '</div>' +
        '<div class="st-card st-side">' +
          '<div data-haptic-viz></div>' +
          '<p class="st-label">Spoken and shown alerts</p><ol class="st-log" data-log role="log" aria-live="polite" aria-relevant="additions"></ol>' +
        '</div>' +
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
    var size = o.size || 180, R = size / 2, value = o.value, dragging = false;
    var ticks = '';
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
      value = clamp(Math.round(v / o.step) * o.step, o.min, o.max);
      var deg = -135 + ((value - o.min) / (o.max - o.min)) * 270;
      ptr.setAttribute('transform', 'rotate(' + deg.toFixed(1) + ' ' + R + ' ' + R + ')');
      dial.setAttribute('aria-valuenow', String(value));
      dial.setAttribute('aria-valuetext', o.text(value));
      val.textContent = o.text(value);
      if (emit) o.onInput(value);
    }
    function refresh() { set(value, false); }
    /** @param {PointerEvent} e */
    function fromPointer(e) {
      var r = dial.getBoundingClientRect(), dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      var deg = Math.atan2(dx, -dy) * 180 / Math.PI;
      set(o.min + ((clamp(deg, -135, 135) + 135) / 270) * (o.max - o.min), true);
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
    set(value, false);
    return { set: set, get: function () { return value; }, refresh: refresh };
  }

  /* ─── Buzz visualiser ─────────────────────────────────────────────── */
  /** @param {Element} host */
  function makeViz(host) {
    host.innerHTML = '<figure class="st-viz"><canvas aria-hidden="true"></canvas><figcaption><span data-vname>Buzz: off</span> \u00B7 <span data-vsupport></span></figcaption></figure>';
    var cv = /** @type {HTMLCanvasElement} */ (host.querySelector('canvas'));
    /** @type {HTMLElement} */ (host.querySelector('[data-vsupport]')).textContent = 'vibrate' in navigator ? 'this phone can buzz' : 'this browser can\u2019t buzz, so it shows here';
    return { canvas: cv, name: /** @type {HTMLElement} */ (host.querySelector('[data-vname]')) };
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
    var stage = 'intro', step = 1, raf = 0, alive = true, visible = true, active = false, native = false;
    /** @type {Pattern} */
    var pattern = profile.cone === 'reach' ? 'spiral' : 'sweep';
    var cone = CONE_M[profile.cone];
    /** @type {SensorState} */
    var sensor = 'S1';
    var source = 'sandbox';
    /** @type {Pose} */
    var pose = 'face';
    var sim = { light: 'bright', torchAvail: true, darkSince: 0, torchOn: false, torchSince: 0 };
    var lastDialMove = 0, autoSweep = false, autoT = 0, lastTel = 0;
    /** @type {Reading} */
    var reading = { d: null, target: null, angle: 0, pan: 0, signal: 0, hazard: false };
    var lastTargetId = '', lastHazardAt = 0, lastPingAt = 0, lastProxAt = 0, lastThudBand = 9, gateSpoken = '', lastDetailAt = 0;
    /** @type {{ t:number, dur:number }[]} */
    var pulses = [];
    var pulseName = 'Buzz: off';

    /* practice room: metres, user at (3, 0.5) facing +y */
    var ROOM = { w: 6, h: 5 }, USER = { x: 3, y: 0.5 };
    /** @type {Obstacle[]} */
    var obstacles = [
      { id: 'chair', label: 'Chair', x: 2.3, y: 1.9, r: 0.3, kind: 'static' },
      { id: 'table', label: 'Table', x: 3.9, y: 3.0, r: 0.5, kind: 'static' },
      { id: 'drop', label: 'Step down (stairs)', x: 3.15, y: 1.25, r: 0.28, kind: 'drop' },
      { id: 'person', label: 'Person walking', x: 1.4, y: 3.6, r: 0.25, kind: 'moving', vx: 0.45 }
    ];
    /** tabletop for hand search: metres around the anchor (hand rest) */
    /** @type {Obstacle[]} */
    var TABLE = [
      { id: 'mug', label: 'Mug', x: 0.24, y: 0.14, r: 0.045, kind: 'static' },
      { id: 'keys', label: 'Keys', x: -0.31, y: 0.26, r: 0.035, kind: 'static' },
      { id: 'phone', label: 'Phone', x: -0.12, y: -0.36, r: 0.05, kind: 'static' }
    ];
    var selected = 'chair';

    /* live camera */
    /** @type {MediaStream|null} */
    var stream = null;
    /** @type {any} */
    var detector = null;
    var faceSeen = false, yaw = /** @type {number|null} */ (null), yawAnchor = /** @type {number|null} */ (null);
    /** @type {{x:number,y:number,w:number,h:number}|null} */
    var faceBox = null;
    var lumaAvg = 128, motionLevel = 1, lastMotionAt = 0, procTimer = 0, fps = 30;
    var lumaCanvas = document.createElement('canvas'); lumaCanvas.width = 32; lumaCanvas.height = 24;

    /* voice */
    var SR = /** @type {any} */ (window).SpeechRecognition || /** @type {any} */ (window).webkitSpeechRecognition;
    /** @type {any} */
    var recog = null;
    var listening = false, speaking = false;
    /** @type {string|null} */
    var pendingSpeech = null;

    var cvs = /** @type {HTMLCanvasElement} */ ($('[data-canvas]'));
    var overlay = /** @type {HTMLCanvasElement} */ ($('[data-overlay]'));
    var video = /** @type {HTMLVideoElement} */ ($('[data-video]'));
    var vizCal = makeViz($('[data-haptic-viz-cal]'));
    var vizLive = makeViz($('[data-haptic-viz]'));
    /** @type {Comment|null} */
    var placeholder = null;
    /** @type {Element[]} */
    var inerted = [];

    /* ── captions + speech ── */
    /** @param {string} text @param {'info'|'warn'|'alert'} [kind] */
    function caption(text, kind) {
      var log = $('[data-log]'), li = document.createElement('li'), t = new Date();
      li.className = 'st-cue st-cue--' + (kind || 'info');
      var time = document.createElement('span'); time.className = 'st-cue-t';
      time.textContent = String(t.getHours()).padStart(2, '0') + ':' + String(t.getMinutes()).padStart(2, '0') + ':' + String(t.getSeconds()).padStart(2, '0');
      var msg = document.createElement('span'); msg.textContent = text;
      li.appendChild(time); li.appendChild(msg);
      log.insertBefore(li, log.firstChild);
      while (log.children.length > 5) log.removeChild(/** @type {Node} */ (log.lastChild));
      if (kind === 'alert') $('[data-alert]').textContent = text;
    }
    /** Concise, non-overlapping speech. Urgent cues cut in; others wait (only the latest waits).
     * @param {string} text @param {'info'|'warn'|'alert'} [kind] */
    function say(text, kind) {
      caption(text, kind);
      if (!profile.speak || !('speechSynthesis' in window)) return;
      var urgent = kind === 'alert';
      if (speaking && !urgent) { pendingSpeech = text; return; }
      if (urgent) { pendingSpeech = null; window.speechSynthesis.cancel(); }
      speakNow(text);
    }
    /** @param {string} text */
    function speakNow(text) {
      var u = new SpeechSynthesisUtterance(text); u.rate = 1.05; u.lang = 'en-US';
      u.onstart = function () { speaking = true; if (audio) audio.duck(true); };
      u.onend = u.onerror = function () {
        speaking = false; if (audio) audio.duck(false);
        if (pendingSpeech && alive && active) { var next = pendingSpeech; pendingSpeech = null; setTimeout(function () { if (profile.speak) speakNow(next); }, 120); }
      };
      window.speechSynthesis.speak(u);
    }

    /* ── haptics ── */
    /** @param {number[]} pat @param {string} name */
    function vibrate(pat, name) {
      var L = LEVEL[profile.haptic];
      var scaled = pat.map(function (v, i) { return Math.round(i % 2 === 0 ? v * L.dur : v); });
      try { if ('vibrate' in navigator) navigator.vibrate(scaled); } catch (e) { /* blocked */ }
      var t = performance.now(), acc = 0;
      scaled.forEach(function (v, i) {
        if (i % 2 === 0) { pulses.push({ t: t + acc, dur: v }); if (profile.subBass && audio) { setTimeout(function () { if (audio) audio.thump(v); }, acc); } }
        acc += v;
      });
      pulseName = name;
      if (pulses.length > 60) pulses.splice(0, pulses.length - 60);
    }
    function palette() {
      var css = getComputedStyle(root);
      /** @param {string} k @param {string} d */
      function v(k, d) { return css.getPropertyValue(k).trim() || d; }
      return { paper: v('--st-paper', '#0B0E12'), ink: v('--st-ink', '#F2F3F5'), ink2: v('--st-ink-2', '#C8CCD3'), rule: v('--st-rule', 'rgba(255,255,255,.22)'), red: v('--st-text-hot', '#FFB089'), mark: v('--st-mark', '#FF5500'), warn: v('--st-warn', '#FF2A00'), grid: v('--st-grid', 'rgba(255,255,255,.05)') };
    }
    /** @param {{canvas:HTMLCanvasElement, name:HTMLElement}} viz @param {number} now */
    function drawViz(viz, now) {
      var c = viz.canvas, w = c.clientWidth || 300, h = 56, dpr = Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      var g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')), P = palette();
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      g.strokeStyle = P.rule; g.lineWidth = 1; g.beginPath(); g.moveTo(0, h / 2); g.lineTo(w, h / 2); g.stroke();
      var span = 3000, on0 = false;
      g.strokeStyle = P.mark; g.lineWidth = 2; g.beginPath();
      for (var x = 0; x < w; x++) {
        var tt = now - span + (x / w) * span, on = false;
        for (var i = 0; i < pulses.length; i++) { var p = pulses[i]; if (tt >= p.t && tt <= p.t + p.dur) { on = true; break; } }
        if (x === w - 1) on0 = on;
        var y = on ? h / 2 + Math.sin(tt / 3) * (h * 0.36) : h / 2;
        if (x === 0) g.moveTo(x, y); else g.lineTo(x, y);
      }
      g.stroke();
      var txt = on0 ? 'Buzzing: ' + pulseName : (now - (pulses.length ? pulses[pulses.length - 1].t : -1e9) < 1500 ? 'Last buzz: ' + pulseName : 'Buzz: off');
      if (viz.name.textContent !== txt) viz.name.textContent = txt;
    }

    /* ── dials ── */
    var carrierDial = makeDial($('[data-dial="carrier"]'), {
      label: 'Tone pitch', min: 180, max: 520, step: 10, value: profile.carrier,
      text: function (v) { return (v < 280 ? 'Low' : v < 420 ? 'Medium' : 'High') + ' (' + v + ' Hz)'; },
      onInput: function (v) { profile.carrier = v; }
    });
    var sweepDial = makeDial($('[data-dial="sweep"]'), {
      label: 'Turn to scan', min: 0, max: 100, step: 1, value: 50, size: 176,
      text: function (v) {
        if (pattern !== 'sweep') return 'Hand ' + v + '% along the path';
        var d = Math.round((v - 50) * 1.2); return d === 0 ? 'Straight ahead' : Math.abs(d) + '\u00B0 ' + (d < 0 ? 'left' : 'right');
      },
      onInput: function () { lastDialMove = performance.now(); if (autoSweep) setAuto(false); }
    });

    /* ── settings ── */
    function syncControls() {
      /** @type {HTMLInputElement} */ ($('[data-ctl="static"]')).value = String(Math.round(profile.staticFloor * 100));
      $('[data-out="static"]').textContent = Math.round(profile.staticFloor * 100) + '%';
      /** @type {HTMLInputElement} */ ($('[data-ctl="volume"]')).value = String(Math.round(profile.volume * 100));
      $('[data-out="volume"]').textContent = Math.round(profile.volume * 100) + '%';
      $$('input[name="st-haptic"]').forEach(function (r) { r.checked = r.value === profile.haptic; });
      $$('input[name="st-cone"]').forEach(function (r) { r.checked = r.value === profile.cone; });
      $$('input[name="st-alerts"]').forEach(function (r) { r.checked = r.value === profile.alerts; });
      $$('input[name="st-pat"]').forEach(function (r) { r.checked = r.value === pattern; });
      $$('input[name="st-dist"]').forEach(function (r) { r.checked = r.value === (cone >= 1.5 ? 'room' : 'reach'); });
      ['subbass', 'subbass2'].forEach(function (k) { /** @type {HTMLInputElement} */ ($('[data-ctl="' + k + '"]')).checked = profile.subBass; });
      ['speak', 'speak2'].forEach(function (k) { /** @type {HTMLInputElement} */ ($('[data-ctl="' + k + '"]')).checked = profile.speak; });
      carrierDial.set(profile.carrier, false);
      sweepDial.refresh();
    }
    $('[data-ctl="static"]').addEventListener('input', function (e) { profile.staticFloor = +(/** @type {HTMLInputElement} */ (e.target)).value / 100; syncControls(); });
    $('[data-ctl="volume"]').addEventListener('input', function (e) { profile.volume = +(/** @type {HTMLInputElement} */ (e.target)).value / 100; if (audio) audio.volume(profile.volume); syncControls(); });
    $$('input[name="st-haptic"]').forEach(function (r) { r.addEventListener('change', function () { profile.haptic = /** @type {HapticLevel} */ (r.value); }); });
    $$('input[name="st-cone"]').forEach(function (r) { r.addEventListener('change', function () { profile.cone = /** @type {Cone} */ (r.value); }); });
    $$('input[name="st-alerts"]').forEach(function (r) { r.addEventListener('change', function () { profile.alerts = /** @type {AlertStyle} */ (r.value); }); });
    ['subbass', 'subbass2'].forEach(function (k) { $('[data-ctl="' + k + '"]').addEventListener('change', function (e) { profile.subBass = /** @type {HTMLInputElement} */ (e.target).checked; saveProfile(profile); syncControls(); }); });
    ['speak', 'speak2'].forEach(function (k) { $('[data-ctl="' + k + '"]').addEventListener('change', function (e) { profile.speak = /** @type {HTMLInputElement} */ (e.target).checked; if (!profile.speak && 'speechSynthesis' in window) window.speechSynthesis.cancel(); saveProfile(profile); syncControls(); }); });
    root.querySelectorAll('[data-test]').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-test');
        if (k === 'edge') { vibrate(PATTERN.edge, 'touching an edge'); if (audio) audio.tick(0); }
        else if (k === 'hazard') { vibrate(PATTERN.hazard, 'danger warning'); if (audio) audio.hazard(0); }
        else {
          var L = LEVEL[profile.haptic], seq = [], d;
          for (d = 1.5; d >= 0.3; d -= 0.15) { seq.push(30); seq.push(Math.round(lerp(700, 120, (1.5 - d) / 1.2) * L.gap)); }
          seq.pop(); vibrate(seq, 'getting closer (1.5 m to 30 cm)');
          if (audio) audio.thud(0);
        }
      });
    });

    /** @param {string} s */
    function showStage(s) {
      stage = s;
      root.querySelectorAll('[data-stage]').forEach(function (el) { /** @type {HTMLElement} */ (el).hidden = el.getAttribute('data-stage') !== s; });
      /** @type {HTMLElement} */ ($('[data-hud]')).hidden = s === 'intro';
      root.classList.toggle('is-live', s === 'live');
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

    /* ── launch: full screen on the same tap ── */
    function enterHud() {
      if (active) return;
      active = true;
      // move the demo to <body> so it can cover the whole page; hide everything else from AT and Tab
      placeholder = document.createComment('spatialtuner');
      /** @type {Node} */ (root.parentNode).insertBefore(placeholder, root);
      document.body.appendChild(root);
      inerted = Array.prototype.filter.call(document.body.children, function (/** @type {Element} */ el) { return el !== root && !el.hasAttribute('inert') && el.tagName !== 'SCRIPT'; });
      inerted.forEach(function (el) { el.setAttribute('inert', ''); });
      root.classList.add('is-active');
      document.documentElement.classList.add('st-lock');
      native = false;
      if (root.requestFullscreen) {
        root.requestFullscreen({ navigationUI: 'hide' }).then(function () { native = true; }).catch(function () { native = false; });
      }
    }
    function leaveHud() {
      if (!active) return;
      active = false;
      if (document.fullscreenElement === root && document.exitFullscreen) document.exitFullscreen().catch(function () {});
      native = false;
      root.classList.remove('is-active', 'is-live');
      document.documentElement.classList.remove('st-lock');
      inerted.forEach(function (el) { el.removeAttribute('inert'); }); inerted = [];
      if (placeholder && placeholder.parentNode) { placeholder.parentNode.insertBefore(root, placeholder); placeholder.parentNode.removeChild(placeholder); }
      placeholder = null;
    }
    function start() {
      enterHud();                                   // first: same user gesture
      if (!audio) {
        try { audio = createAudio(profile); } catch (e) { audio = null; caption('Sound isn\u2019t available in this browser. Buzz and on-screen alerts still work.', 'warn'); }
      } else if (audio.ctx.state === 'suspended') audio.ctx.resume();
      syncControls();
      showStage('cal'); showStep(1);
      if (!raf) raf = requestAnimationFrame(tick);
      readBattery();
    }
    function enterLive() {
      var saved = saveProfile(profile);
      pattern = profile.cone === 'reach' ? 'spiral' : 'sweep';
      cone = CONE_M[profile.cone];
      syncControls();
      showStage('live');
      $('[data-live-h]').focus();
      say((saved ? 'Settings saved. ' : '') + (pattern === 'sweep' ? 'Scanning across the room. Turn the dial to look left and right.' : 'Finding by hand. The dial moves your hand in a spiral from the starting point.'));
      updateHud(true);
    }
    /** Full teardown: camera, mic, speech, audio, timers. Safe to call twice. */
    function teardown() {
      stopCamera();
      stopListening();
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      speaking = false; pendingSpeech = null;
      if (audio) { var a = audio; audio = null; a.close(); }
      if (raf) cancelAnimationFrame(raf); raf = 0;
      if (procTimer) clearTimeout(procTimer); procTimer = 0;
      setAuto(false);
      source = 'sandbox'; sensor = 'S1';
      cvs.hidden = false; video.hidden = true; overlay.hidden = true;
    }
    function exitDemo() {
      teardown(); leaveHud(); showStage('intro');
      /** @type {HTMLElement} */ ($('[data-act="start"]')).focus();
    }
    root.addEventListener('click', function (e) {
      var t = /** @type {HTMLElement} */ (e.target).closest('[data-act]'); if (!t) return;
      var act = t.getAttribute('data-act');
      if (act === 'start') start();
      else if (act === 'next') { if (step < 3) showStep(step + 1); else enterLive(); }
      else if (act === 'back') showStep(Math.max(1, step - 1));
      else if (act === 'skip') enterLive();
      else if (act === 'exit') exitDemo();
      else if (act === 'recal') { if (source === 'camera') setSource('sandbox'); showStage('cal'); showStep(1); }
      else if (act === 'mic') toggleListening();
      else if (act === 'fail') goFront('The back camera stopped working.');
      else if (act === 'rear') goRear();
    });
    root.querySelectorAll('[data-cmd]').forEach(function (b) { b.addEventListener('click', function () { command(String(b.getAttribute('data-cmd')), /** @type {HTMLElement} */ (b).textContent || ''); }); });
    document.addEventListener('fullscreenchange', function () { if (active && native && document.fullscreenElement !== root) exitDemo(); });
    root.addEventListener('keydown', function (e) { if (e.key === 'Escape' && active && !native) exitDemo(); });

    try { if (localStorage.getItem(STORE_KEY)) { var n = $('[data-saved]'); n.hidden = false; n.textContent = 'Your saved settings were found on this device. You can skip setup after starting.'; } } catch (e) { /* ignore */ }

    /* ── live controls ── */
    $$('input[name="st-pat"]').forEach(function (r) { r.addEventListener('change', function () { setPattern(/** @type {Pattern} */ (r.value)); }); });
    $$('input[name="st-dist"]').forEach(function (r) { r.addEventListener('change', function () { setDistance(r.value === 'room' ? CONE_M.room : CONE_M.reach); }); });
    $$('input[name="st-light"]').forEach(function (r) { r.addEventListener('change', function () { sim.light = r.value; sim.darkSince = performance.now(); caption('Practice room light: ' + r.value + '.'); }); });
    $('[data-ctl="torch"]').addEventListener('change', function (e) { sim.torchAvail = /** @type {HTMLInputElement} */ (e.target).checked; sim.darkSince = performance.now(); });
    $$('input[name="st-pose"]').forEach(function (r) { r.addEventListener('change', function () { pose = /** @type {Pose} */ (r.value); gateSpoken = ''; }); });
    $$('input[name="st-src"]').forEach(function (r) { r.addEventListener('change', function () { setSource(r.value); }); });
    $('[data-ctl="auto"]').addEventListener('change', function (e) { setAuto(/** @type {HTMLInputElement} */ (e.target).checked); });
    var obSel = /** @type {HTMLSelectElement} */ ($('[data-ctl="obstacle"]'));
    obstacles.forEach(function (o) { var op = document.createElement('option'); op.value = o.id; op.textContent = o.label; obSel.appendChild(op); });
    obSel.addEventListener('change', function () { selected = obSel.value; });

    /** @param {boolean} on */
    function setAuto(on) { autoSweep = on; var c = /** @type {HTMLInputElement|null} */ (root.querySelector('[data-ctl="auto"]')); if (c) c.checked = on; }
    /** @param {Pattern} p */
    function setPattern(p) {
      pattern = p;
      if (p !== 'sweep') cone = CONE_M.reach; else if (cone < 1) cone = CONE_M.room;
      sweepDial.set(p === 'sweep' ? 50 : 0, false);
      syncControls();
      say(p === 'sweep' ? 'Walking mode. Sweep side to side, up to ' + metres(cone) + '.' : (p === 'spiral' ? 'Finding by hand. Spiral out from your starting point, ' : 'Finding by hand. Row by row, ') + 'within arm\u2019s reach.');
    }
    /** @param {number} m */
    function setDistance(m) {
      cone = m;
      if (m < 1 && pattern === 'sweep') say('Searching close to you, within arm\u2019s reach.');
      else if (m >= 1 && pattern !== 'sweep') { pattern = 'sweep'; say('Searching across the room. Walking mode.'); }
      else if (m >= 1) say('Searching across the room, up to ' + metres(m) + '.');
      syncControls();
    }

    /* ── sensor state machine ── */
    /** @param {SensorState} s @param {string} [why] */
    function setSensor(s, why) {
      if (s === sensor) return;
      sensor = s;
      var front = s === 'S3' || s === 'S4';
      /** @type {HTMLElement} */ ($('[data-pose-set]')).hidden = !(front && source === 'sandbox');
      if (front && source === 'sandbox') { var m = /** @type {HTMLDetailsElement} */ (root.querySelector('.st-more')); if (m) m.open = true; }
      $('[data-act="fail"]').hidden = front;
      $('[data-act="rear"]').hidden = !front;
      if (s === 'S2') say('It\u2019s dark. Flashlight on.');
      if (s === 'S1' && why) say(why);
      if (s === 'S3') { gateSpoken = ''; yawAnchor = yaw; say((why ? why + ' ' : '') + 'Switching to the front camera. Hold still.', 'warn'); }
      updateHud(true);
    }
    /** @param {string} why */
    function goFront(why) { if (source === 'camera') startCamera('user', why); else setSensor('S3', why); }
    function goRear() {
      if (source === 'camera') startCamera('environment', 'Back camera on again.');
      else { pose = 'face'; $$('input[name="st-pose"]').forEach(function (r) { r.checked = r.value === 'face'; }); setSensor('S1', 'Back camera on again.'); }
    }
    /** front-camera gate: null when aligned, else the spoken correction */
    function gate() {
      if (sensor !== 'S3' && sensor !== 'S4') return null;
      var face, off;
      if (source === 'sandbox') { face = pose === 'face'; off = pose === 'left' ? 30 : pose === 'right' ? -30 : 0; }
      else { face = faceSeen; off = yaw != null && yawAnchor != null ? wrap(yaw - yawAnchor) : 0; }
      if (face) return { key: 'face', text: 'Front camera active\u2014pointing at your face. Turn the screen away from you toward your path.' };
      if (Math.abs(off) > YAW_LIMIT) {
        var l = off > 0;   // alpha grows counter-clockwise: positive delta = turned left
        return { key: l ? 'left' : 'right', text: 'Front camera active\u2014angled ' + (l ? 'left' : 'right') + '. Rotate slightly ' + (l ? 'right' : 'left') + ' to face your path.' };
      }
      return null;
    }
    /** @param {number} d */
    function wrap(d) { return ((d + 180) % 360 + 360) % 360 - 180; }

    /* ── measurement ── */
    /** @param {number} deg @param {number} max */
    function raycast(deg, max) {
      var a = deg * Math.PI / 180, dx = Math.sin(a), dy = Math.cos(a), best = max + 1, hit = /** @type {Obstacle|null} */ (null);
      obstacles.forEach(function (o) {
        var fx = USER.x - o.x, fy = USER.y - o.y, b = fx * dx + fy * dy, c = fx * fx + fy * fy - o.r * o.r, disc = b * b - c;
        if (disc < 0) return;
        var t = -b - Math.sqrt(disc); if (t < 0) t = -b + Math.sqrt(disc);
        if (t > 0 && t < best) { best = t; hit = o; }
      });
      var tw = Math.min(dx > 0 ? (ROOM.w - USER.x) / dx : dx < 0 ? -USER.x / dx : Infinity, dy > 0 ? (ROOM.h - USER.y) / dy : Infinity);
      if (tw < best) { best = tw; hit = { id: 'wall', label: 'Wall', x: 0, y: 0, r: 0, kind: 'wall' }; }
      return best <= max ? { d: best, target: hit } : { d: null, target: null };
    }
    /** @param {number} t 0..1 along the hand-search path */
    function probe(t) {
      if (pattern === 'spiral') { var r = 0.04 + t * (cone - 0.04), th = t * Math.PI * 7; return { x: r * Math.cos(th), y: r * Math.sin(th) }; }
      var rows = 8, rt = t * rows, row = Math.min(rows - 1, Math.floor(rt)), f = rt - row, half = cone * 0.7;
      return { x: row % 2 === 0 ? lerp(-half, half, f) : lerp(half, -half, f), y: lerp(-half, half, row / (rows - 1)) };
    }
    /** @returns {Reading} */
    function measure() {
      var v = sweepDial.get() / 100, front = sensor === 'S3' || sensor === 'S4';
      var max = Math.min(front ? FRONT_MAX : BAND_MAX, cone);
      if (pattern === 'sweep') {
        var deg = (v - 0.5) * 120, rc = raycast(deg, max);
        var d = rc.d != null ? Math.max(BAND_MIN, rc.d) : null, t = rc.target;
        var signal = d == null ? 0 : clamp(1 - (d - BAND_MIN) / (max - BAND_MIN), 0, 1);
        var hazard = !!(t && d != null && ((t.kind === 'drop' && d < CRITICAL_DROP) || (t.kind === 'moving' && d < 1.5)));
        return { d: d, target: t, angle: deg, pan: deg / 60, signal: signal, hazard: hazard };
      }
      var p = probe(v), best = 9, tgt = /** @type {Obstacle|null} */ (null);
      TABLE.forEach(function (o) { var dd = Math.hypot(p.x - o.x, p.y - o.y) - o.r; if (dd < best) { best = dd; tgt = o; } });
      return { d: best <= 0 ? 0 : best, target: best <= 0 ? tgt : null, angle: Math.atan2(p.x, p.y) * 180 / Math.PI, pan: p.x / cone, signal: clamp(1 - best / 0.25, 0, 1), hazard: false, near: tgt };
    }

    /* ── per frame ── */
    var lastFrame = performance.now();
    /** @param {number} now */
    function tick(now) {
      raf = alive && active ? requestAnimationFrame(tick) : 0;
      var dt = Math.min(0.1, (now - lastFrame) / 1000); lastFrame = now;
      obstacles.forEach(function (o) { if (o.kind === 'moving' && o.vx) { o.x += o.vx * dt; if (o.x < 0.6 || o.x > ROOM.w - 0.6) o.vx = -o.vx; } });
      if (autoSweep && stage === 'live') { autoT += dt * 0.12; sweepDial.set((Math.sin(autoT * Math.PI * 2) * 0.5 + 0.5) * 100, false); lastDialMove = now; }
      if (stage === 'cal') { calTick(now); if (source === 'sandbox') drawSandbox(); }
      if (stage === 'live') liveTick(now);
      if (stage !== 'intro') drawViz(stage === 'cal' ? vizCal : vizLive, now);
    }
    /** @param {number} now */
    function calTick(now) {
      if (!audio || !visible) return;
      if (step === 1) audio.tune({ freq: profile.carrier * 1.4, signal: 0.45 + 0.1 * Math.sin(now / 900), pan: 0, staticFloor: profile.staticFloor });
      else audio.silence();
    }
    /** @param {number} now */
    function liveTick(now) {
      simulateLight(now);
      var g = gate();
      if (g) {
        if (gateSpoken !== g.key) { gateSpoken = g.key; say(g.text, 'warn'); }
        if (sensor === 'S4') setSensor('S3');
      } else if (sensor === 'S3') {
        setSensor('S4'); gateSpoken = 'ok';
        say('Front camera active\u2014facing forward. Close-range mode only, within one meter.');
      }
      reading = measure();
      var blocked = sensor === 'S3';
      if (audio && visible) audio.tune({ freq: profile.carrier * (1 + reading.signal), signal: blocked ? 0 : reading.signal, pan: reading.pan, staticFloor: profile.staticFloor, mute: blocked });
      if (!blocked) cues(now);
      if (source === 'sandbox') drawSandbox(); else drawOverlay();
      if (now - lastTel > 200) { lastTel = now; updateHud(false); }
    }
    /** @param {number} now */
    function cues(now) {
      var r = reading, id = r.target ? r.target.id : '';
      if (id !== lastTargetId) {
        if (id && id !== 'wall') {
          vibrate(PATTERN.edge, 'touching an edge'); if (audio) audio.tick(r.pan);
          if (profile.alerts === 'details' && now - lastDetailAt > 1800 && r.target) {
            lastDetailAt = now;
            say(r.target.label + (pattern === 'sweep' ? ', ' + metres(/** @type {number} */ (r.d)) + ', ' + side(r.angle) : ', under your hand') + '.');
          }
        }
        lastTargetId = id; lastThudBand = 9;
      }
      if (r.hazard && now - lastHazardAt > 2500) {
        lastHazardAt = now; vibrate(PATTERN.hazard, 'danger warning');
        if (audio) audio.hazard(r.pan);
        var t = /** @type {Obstacle} */ (r.target);
        say('Stop. ' + (t.kind === 'drop' ? 'Step down' : 'Person moving') + ', ' + metres(/** @type {number} */ (r.d)) + ', ' + side(r.angle) + '.', 'alert');
      }
      if (pattern === 'sweep') {
        if (r.d != null && r.target && r.target.kind !== 'wall') {
          var band = r.d < 0.8 ? 0 : r.d < 1.5 ? 1 : 2;
          if (band < lastThudBand && band < 2 && audio) audio.thud(r.pan);
          lastThudBand = band;
          if (r.d <= 1.5) {
            var interval = lerp(700, 120, clamp((1.5 - r.d) / 1.2, 0, 1)) * LEVEL[profile.haptic].gap;
            if (now - lastProxAt > interval) { lastProxAt = now; vibrate([30], 'getting closer, ' + short(r.d)); }
          }
        } else if (Math.abs(r.angle) < 10 && now - lastPingAt > 2500) { lastPingAt = now; if (audio) audio.ping(r.pan); }
      } else if (r.target && now - lastPingAt > 900) { lastPingAt = now; if (audio) audio.ping(r.pan); }
    }
    /** practice-room light model (the live camera measures real light instead) @param {number} now */
    function simulateLight(now) {
      if (source !== 'sandbox' || sensor === 'S3' || sensor === 'S4' || sensor === 'S5') return;
      var dark = sim.light === 'dark';
      if (dark && sensor === 'S1' && now - sim.darkSince > 500) {
        if (sim.torchAvail) { sim.torchSince = now; setSensor('S2'); }
        else if (now - sim.darkSince > 2000) goFront('Too dark, and there\u2019s no flashlight.');
      } else if (!dark && sensor === 'S2' && now - sim.darkSince > 2000) setSensor('S1', 'Lights are on. Flashlight off.');
      else if (dark && sensor === 'S2' && !sim.torchAvail) goFront('The flashlight isn\u2019t available.');
    }

    /* ── HUD text + callouts ── */
    var battery = '';
    function readBattery() {
      var nav = /** @type {any} */ (navigator);
      if (nav.getBattery) nav.getBattery().then(/** @param {any} b */ function (b) { battery = Math.round(b.level * 100) + '%' + (b.charging ? ', charging' : ''); }).catch(function () { battery = ''; });
    }
    /** @param {boolean} force */
    function updateHud(force) {
      var front = sensor === 'S3' || sensor === 'S4', cam = source === 'camera' && !!stream;
      text('[data-tel="camera"]', cam ? 'ON (' + (front ? 'Front' : 'Back') + ' camera)' : 'OFF (Practice room view' + (front ? ', front camera pretend' : '') + ')');
      root.classList.toggle('is-cam', cam);
      var g = gate();
      text('[data-tel="lock"]', !front ? 'Not needed with the back camera' : g ? (g.key === 'face' ? 'Pointing at you' : 'Turned ' + g.key) : 'Facing your path');
      var torch = sensor === 'S2';
      text('[data-tel="torch"]', torch ? 'ON (it\u2019s dark)' : front ? 'Not used (front camera)' : 'Off');
      var idle = performance.now() - lastDialMove > 2000 && !autoSweep && (source === 'sandbox' || performance.now() - lastMotionAt > 2000);
      fps = idle ? 12 : 30;
      text('[data-tel="fps"]', idle ? 'Slower while you\u2019re still (saves battery)' : 'Full speed');
      var mins = torch ? Math.floor((performance.now() - sim.torchSince) / 60000) : 0;
      text('[data-tel="power"]', torch ? 'Higher: flashlight on (phone may warm up after about 15\u201320 min, estimate). ' + mins + ' min so far' : cam ? 'Normal: camera on' : 'Low: practice room');
      text('[data-tel="battery"]', battery || 'This browser doesn\u2019t share it');
      var r = reading, simTag = 'Simulated \u00B7 ';
      text('[data-readout]', stage !== 'live' ? '' :
        sensor === 'S3' ? 'Guidance paused until the camera faces your path' :
        r.target ? simTag + r.target.label + ' \u00B7 ' + short(/** @type {number} */ (r.d)) + ' \u00B7 ' + (pattern === 'sweep' ? side(r.angle) : 'under your hand') :
        pattern === 'sweep' ? simTag + 'Nothing within ' + short(Math.min(cone, front ? FRONT_MAX : BAND_MAX)) + ' \u00B7 ' + side(r.angle) :
        simTag + (r.near ? 'Nearest: ' + r.near.label + ', ' + short(Math.max(0.01, /** @type {number} */ (r.d))) + ' from your hand' : 'Searching'));
      renderCallouts(g, cam, front, torch);
      if (force || Math.random() < 0.1) cvs.setAttribute('aria-label', describeRoom());
    }
    /** @param {{key:string,text:string}|null} g @param {boolean} cam @param {boolean} front @param {boolean} torch */
    function renderCallouts(g, cam, front, torch) {
      /** @type {[string,string,string][]} kind, label, text */
      var items = [];
      if (front) {
        if (g && g.key === 'face') items.push(['warn', cam ? 'Face detected' : 'Face detected (pretend)', 'Turn the screen away from you, toward your path']);
        else if (g) items.push(['warn', 'Phone turned ' + g.key, 'Rotate slightly ' + (g.key === 'left' ? 'right' : 'left')]);
        else items.push(['ok', 'Front camera facing your path', 'Close range only: within 1 m']);
      }
      if (torch) items.push(['info', 'Flashlight ON', 'Room is dark']);
      else if (!front && (cam ? lumaAvg < 60 : sim.light === 'dark')) items.push(['info', 'Low light', 'Flashlight turns on automatically']);
      if (reading.hazard && reading.target) items.push(['alert', 'Danger (simulated)', (reading.target.kind === 'drop' ? 'Step down' : 'Person moving') + ', ' + short(/** @type {number} */ (reading.d))]);
      else if (reading.target && reading.target.kind !== 'wall') items.push(['info', 'Closest (simulated)', reading.target.label + ', ' + short(/** @type {number} */ (reading.d))]);
      if (!cam) items.push(['muted', 'Camera OFF', 'Showing the practice room']);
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
    /** @param {string} sel @param {string} v */
    function text(sel, v) { var el = $(sel); if (el && el.textContent !== v) el.textContent = v; }
    function describeRoom() {
      if (pattern !== 'sweep') return 'Practice tabletop seen from above. Your hand starts in the middle. Objects: ' + TABLE.map(function (o) { return o.label; }).join(', ') + '.';
      return 'Practice room seen from above. You are at the bottom, facing up. ' + obstacles.map(function (o) {
        var dx = o.x - USER.x, dy = o.y - USER.y, dist = Math.max(0, Math.hypot(dx, dy) - o.r), deg = Math.atan2(dx, dy) * 180 / Math.PI;
        return o.label + ' ' + short(dist) + ' ' + side(deg);
      }).join('; ') + '.';
    }

    /* ── voice commands ── */
    /** @param {string} raw @param {string} [shown] */
    function command(raw, shown) {
      var c = raw.toLowerCase().replace(/[\u2019']/g, '');
      caption('You said: \u201C' + (shown || raw) + '\u201D');
      if (/widen|farther|further/.test(c)) { setDistanceQuiet(clamp(cone + 0.5, 0.5, pattern === 'sweep' ? BAND_MAX : 1.0)); say('Searching farther: ' + metres(cone) + '.'); }
      else if (/narrow|closer/.test(c)) { setDistanceQuiet(clamp(cone - 0.5, pattern === 'sweep' ? 0.5 : 0.3, BAND_MAX)); say('Searching closer: ' + metres(cone) + '.'); }
      else if (/tactile|reach|by hand/.test(c)) setPattern('spiral');
      else if (/horizon|walk/.test(c)) setPattern('sweep');
      else if (/switch camera/.test(c)) { if (sensor === 'S3' || sensor === 'S4') goRear(); else goFront('Camera switched.'); }
      else if (/recalibrat|reset/.test(c)) { yawAnchor = yaw; gateSpoken = ''; say('Direction reset. Hold the phone toward your path.'); }
      else if (/ahead/.test(c)) {
        if (pattern !== 'sweep') { var r = reading; say(r.target ? r.target.label + ', under your hand.' : r.near ? 'Nearest: ' + r.near.label + ', ' + metres(Math.max(0.01, /** @type {number} */ (r.d))) + ' from your hand.' : 'Nothing within reach.'); }
        else { var best = raycast(0, cone); say(best.target ? best.target.label + ', ' + metres(/** @type {number} */ (best.d)) + ', straight ahead.' : 'Clear for ' + metres(cone) + ' ahead.'); }
      }
      else say('Sorry, I didn\u2019t catch that. Try: search farther, search closer, find by hand, switch camera, reset direction, or what\u2019s ahead.');
      updateHud(true);
    }
    /** @param {number} m */
    function setDistanceQuiet(m) { cone = m; if (m >= 1 && pattern !== 'sweep') pattern = 'sweep'; syncControls(); }
    function toggleListening() { if (listening) stopListening(); else startListening(); }
    function startListening() {
      var btn = $('[data-act="mic"]');
      if (!SR) { caption('This browser can\u2019t listen for voice. Tap the command buttons instead.', 'warn'); btn.setAttribute('aria-disabled', 'true'); return; }
      try {
        recog = new SR(); recog.lang = 'en-US'; recog.continuous = true; recog.interimResults = false;
        recog.onresult = /** @param {any} e */ function (e) { var r = e.results[e.results.length - 1]; if (r.isFinal) command(String(r[0].transcript).trim()); };
        recog.onerror = /** @param {any} e */ function (e) { if (e.error === 'not-allowed' || e.error === 'service-not-allowed') { caption('Microphone not allowed. Tap the command buttons instead.', 'warn'); stopListening(); } };
        recog.onend = function () { if (listening && alive) { try { recog.start(); } catch (x) { /* already started */ } } };
        recog.start(); listening = true;
        btn.setAttribute('aria-pressed', 'true'); btn.textContent = 'Voice control: listening';
        caption('Listening. Say a command.');
      } catch (e) { caption('Couldn\u2019t start the microphone. Tap the command buttons instead.', 'warn'); }
    }
    function stopListening() {
      listening = false;
      if (recog) { try { recog.onend = null; recog.abort(); } catch (e) { /* ignore */ } recog = null; }
      var btn = root.querySelector('[data-act="mic"]'); if (btn) { btn.setAttribute('aria-pressed', 'false'); btn.textContent = 'Voice control: off'; }
    }

    /* ── live camera ── */
    /** @param {string} s */
    function setSource(s) {
      if (s === 'camera') { source = 'camera'; startCamera('environment', ''); }
      else { stopCamera(); source = 'sandbox'; cvs.hidden = false; video.hidden = true; overlay.hidden = true; setSensor('S1'); }
      $$('input[name="st-src"]').forEach(function (r) { r.checked = r.value === source; });
      updateHud(true);
    }
    /** @param {'environment'|'user'} facing @param {string} why */
    function startCamera(facing, why) {
      stopCamera();
      if (!window.isSecureContext || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) { fallbackToSandbox(window.isSecureContext ? 'This browser can\u2019t use the camera.' : 'The camera needs a secure (https) page.'); return; }
      requestOrientation();
      navigator.mediaDevices.getUserMedia({ video: { facingMode: { ideal: facing }, width: { ideal: 1280 }, height: { ideal: 720 } }, audio: false }).then(function (s) {
        if (!alive || !active || source !== 'camera') { s.getTracks().forEach(function (t) { t.stop(); }); return; }
        stream = s; video.srcObject = s; video.hidden = false; overlay.hidden = false; cvs.hidden = true;
        video.play().catch(function () {});
        var track = s.getVideoTracks()[0], settings = track.getSettings ? track.getSettings() : {};
        var isFront = facing === 'user' || settings.facingMode === 'user';
        video.classList.toggle('is-mirror', isFront);
        if (isFront) { setSensor('S3', why); loadDetector(); } else setSensor('S1', why);
        process();
        updateHud(true);
      }).catch(function (err) {
        if (facing === 'environment') { caption('The back camera isn\u2019t available.', 'warn'); startCamera('user', 'The back camera isn\u2019t available.'); }
        else fallbackToSandbox(err && err.name === 'NotAllowedError' ? 'Camera not allowed.' : 'No camera found.');
      });
    }
    /** @param {string} why */
    function fallbackToSandbox(why) {
      source = 'sandbox'; cvs.hidden = false; video.hidden = true; overlay.hidden = true;
      $$('input[name="st-src"]').forEach(function (r) { r.checked = r.value === 'sandbox'; });
      setSensor('S1'); say(why + ' Showing the practice room.', 'warn'); updateHud(true);
    }
    function stopCamera() {
      if (procTimer) { clearTimeout(procTimer); procTimer = 0; }
      if (stream) { stream.getTracks().forEach(function (t) { t.stop(); }); stream = null; }
      video.srcObject = null; sim.torchOn = false; faceSeen = false; faceBox = null;
      if (detector) { try { detector.close(); } catch (e) { /* ignore */ } detector = null; }
    }
    /** @param {boolean} on */
    function setTorch(on) {
      if (!stream) return;
      var track = stream.getVideoTracks()[0], caps = /** @type {any} */ (track.getCapabilities ? track.getCapabilities() : {});
      if (!caps.torch) { if (on) goFront('Too dark, and this phone\u2019s flashlight can\u2019t be used from the browser.'); return; }
      track.applyConstraints(/** @type {any} */ ({ advanced: [{ torch: on }] })).then(function () {
        sim.torchOn = on; if (on) { sim.torchSince = performance.now(); setSensor('S2'); } else setSensor('S1', 'Lights are on. Flashlight off.');
      }).catch(function () { if (on) goFront('The flashlight isn\u2019t available.'); });
    }
    /** adaptive-rate loop: real light level (back) or real face detection (front) */
    function process() {
      if (!stream || !alive) return;
      var now = performance.now();
      if (video.readyState >= 2) {
        var g = /** @type {CanvasRenderingContext2D} */ (lumaCanvas.getContext('2d', { willReadFrequently: true }));
        g.drawImage(video, 0, 0, 32, 24);
        var px = g.getImageData(0, 0, 32, 24).data, sum = 0;
        for (var i = 0; i < px.length; i += 4) sum += 0.2126 * px[i] + 0.7152 * px[i + 1] + 0.0722 * px[i + 2];
        lumaAvg = lerp(lumaAvg, sum / (px.length / 4), 0.3);
        if (sensor === 'S1' && lumaAvg < 40) { if (!sim.darkSince) sim.darkSince = now; else if (now - sim.darkSince > 500) { sim.darkSince = 0; setTorch(true); } }
        else if (sensor === 'S2' && lumaAvg > 110 && now - sim.torchSince > 2000) setTorch(false);
        else if (lumaAvg >= 40) sim.darkSince = 0;
        if (detector && (sensor === 'S3' || sensor === 'S4')) {
          try {
            var res = detector.detectForVideo(video, now), det = res && res.detections && res.detections[0];
            faceSeen = !!det;
            faceBox = det && det.boundingBox ? { x: det.boundingBox.originX, y: det.boundingBox.originY, w: det.boundingBox.width, h: det.boundingBox.height } : null;
          } catch (e) { /* frame not ready */ }
        }
      }
      procTimer = window.setTimeout(process, 1000 / fps);
    }
    function loadDetector() {
      if (detector) return;
      caption('Loading face detection. It runs on this device.');
      import(BASE + 'vendor/mediapipe/vision_bundle.mjs').then(function (vision) {
        return vision.FilesetResolver.forVisionTasks(BASE + 'vendor/mediapipe/wasm').then(/** @param {any} files */ function (files) {
          return vision.FaceDetector.createFromOptions(files, { baseOptions: { modelAssetPath: BASE + 'vendor/mediapipe/blaze_face_short_range.tflite', delegate: 'CPU' }, runningMode: 'VIDEO', minDetectionConfidence: 0.5 });
        });
      }).then(/** @param {any} d */ function (d) {
        if (!alive || !stream) { try { d.close(); } catch (e) { /* ignore */ } return; }
        detector = d; caption('Face detection ready.');
      }).catch(function () { caption('Face detection couldn\u2019t load. Using the phone\u2019s direction sensor only.', 'warn'); });
    }
    function requestOrientation() {
      var DOE = /** @type {any} */ (window).DeviceOrientationEvent;
      function listen() { window.addEventListener('deviceorientation', onOrient); window.addEventListener('devicemotion', onMotion); }
      if (DOE && typeof DOE.requestPermission === 'function') DOE.requestPermission().then(/** @param {string} s */ function (s) { if (s === 'granted') listen(); }).catch(function () {});
      else listen();
    }
    /** @param {DeviceOrientationEvent} e */
    function onOrient(e) { if (e.alpha != null) { yaw = e.alpha; if (yawAnchor == null) yawAnchor = yaw; } }
    /** @param {DeviceMotionEvent} e */
    function onMotion(e) {
      var a = e.acceleration; if (!a || a.x == null) return;
      motionLevel = lerp(motionLevel, Math.hypot(a.x || 0, a.y || 0, a.z || 0), 0.2);
      if (motionLevel > 0.15) lastMotionAt = performance.now();
    }

    /* ── drawing ── */
    /** @param {HTMLCanvasElement} c @param {number} w @param {number} h */
    function fit(c, w, h) {
      var dpr = Math.min(2, window.devicePixelRatio || 1);
      if (c.width !== Math.round(w * dpr) || c.height !== Math.round(h * dpr)) { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); }
      var g = /** @type {CanvasRenderingContext2D} */ (c.getContext('2d')); g.setTransform(dpr, 0, 0, dpr, 0, 0); return g;
    }
    /** the map is drawn in the part of the screen the HUD cards leave free */
    function freeArea(/** @type {number} */ w, /** @type {number} */ h) {
      var top = 0, bottom = h, rr = root.getBoundingClientRect();
      var t = root.querySelector('.st-top'), d = root.querySelector(stage === 'live' ? '.st-deck' : '.st-cal');
      if (t) top = t.getBoundingClientRect().bottom - rr.top + 8;
      if (d && stage === 'live') bottom = d.getBoundingClientRect().top - rr.top - (w <= 700 ? 52 : 8);   // leave room for the readout on phones
      if (bottom - top < 160) { top = 0; bottom = h; }
      return { top: top, bottom: bottom };
    }
    var view = { s: 1, ox: 0, oy: 0 };
    function drawSandbox() {
      var w = cvs.clientWidth || 600, h = cvs.clientHeight || 400, g = fit(cvs, w, h), P = palette(), dark = sim.light === 'dark';
      g.fillStyle = P.paper; g.fillRect(0, 0, w, h);
      g.strokeStyle = P.grid; g.lineWidth = 1;
      for (var x = 0; x < w; x += 8) { g.beginPath(); g.moveTo(x + 0.5, 0); g.lineTo(x + 0.5, h); g.stroke(); }
      for (var y = 0; y < h; y += 8) { g.beginPath(); g.moveTo(0, y + 0.5); g.lineTo(w, y + 0.5); g.stroke(); }
      g.font = '500 13px "IBM Plex Sans", system-ui, sans-serif';
      var fa = freeArea(w, h);
      if (pattern === 'sweep') drawRoom(g, w, fa, P, dark); else drawTable(g, w, fa, P);
    }
    /** @param {CanvasRenderingContext2D} g @param {number} w @param {{top:number,bottom:number}} fa @param {ReturnType<typeof palette>} P @param {boolean} dark */
    function drawRoom(g, w, fa, P, dark) {
      var ah = fa.bottom - fa.top, pad = 16, s = Math.min((w - pad * 2) / ROOM.w, (ah - pad * 2) / ROOM.h), ox = (w - ROOM.w * s) / 2, oy = fa.top + (ah + ROOM.h * s) / 2;
      view = { s: s, ox: ox, oy: oy };
      /** @param {number} mx @param {number} my */
      function X(mx, my) { return [ox + mx * s, oy - my * s]; }
      g.strokeStyle = P.ink; g.lineWidth = 2; g.strokeRect(ox, oy - ROOM.h * s, ROOM.w * s, ROOM.h * s);
      g.fillStyle = P.ink2; g.fillText('Practice room (simulated) \u00B7 seen from above', ox + 8, oy - ROOM.h * s + 18);
      var u = X(USER.x, USER.y), front = sensor === 'S3' || sensor === 'S4', max = Math.min(front ? FRONT_MAX : BAND_MAX, cone);
      g.fillStyle = 'rgba(255,85,0,0.10)';
      g.beginPath(); g.moveTo(u[0], u[1]); g.arc(u[0], u[1], max * s, -Math.PI / 2 - Math.PI / 3, -Math.PI / 2 + Math.PI / 3); g.closePath(); g.fill();
      g.strokeStyle = P.rule; g.setLineDash([4, 4]); g.stroke(); g.setLineDash([]);
      [1, 2, 3, 4].forEach(function (m) { if (m > max + 0.01) return; g.beginPath(); g.arc(u[0], u[1], m * s, -Math.PI / 2 - Math.PI / 3, -Math.PI / 2 + Math.PI / 3); g.strokeStyle = P.rule; g.stroke(); g.fillStyle = P.ink2; g.fillText(m + ' m', u[0] + 6, u[1] - m * s - 4); });
      obstacles.forEach(function (o) {
        var c = X(o.x, o.y);
        g.beginPath(); g.arc(c[0], c[1], Math.max(5, o.r * s), 0, Math.PI * 2);
        if (o.kind === 'drop') { g.fillStyle = 'rgba(255,42,0,0.22)'; g.fill(); g.strokeStyle = P.warn; g.lineWidth = 2.5; g.setLineDash([4, 3]); g.stroke(); g.setLineDash([]); }
        else { g.fillStyle = 'rgba(255,255,255,0.10)'; g.fill(); g.strokeStyle = o.id === selected ? P.mark : P.ink; g.lineWidth = o.id === selected ? 3 : 1.5; g.stroke(); }
        g.fillStyle = P.ink; g.fillText(o.label, c[0] + o.r * s + 6, c[1] + 4);
      });
      var a = reading.angle * Math.PI / 180, len = (reading.d != null ? reading.d : max) * s;
      g.strokeStyle = P.mark; g.lineWidth = 3; g.beginPath(); g.moveTo(u[0], u[1]); g.lineTo(u[0] + Math.sin(a) * len, u[1] - Math.cos(a) * len); g.stroke();
      if (reading.d != null) { g.fillStyle = P.mark; g.beginPath(); g.arc(u[0] + Math.sin(a) * len, u[1] - Math.cos(a) * len, 5, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = P.ink; g.beginPath(); g.moveTo(u[0], u[1] - 11); g.lineTo(u[0] - 8, u[1] + 8); g.lineTo(u[0] + 8, u[1] + 8); g.closePath(); g.fill();
      g.fillText('You', u[0] + 12, u[1] + 8);
      if (dark) { g.fillStyle = sensor === 'S2' ? 'rgba(0,0,0,0.25)' : 'rgba(0,0,0,0.5)'; g.fillRect(ox, oy - ROOM.h * s, ROOM.w * s, ROOM.h * s); }
    }
    /** @param {CanvasRenderingContext2D} g @param {number} w @param {{top:number,bottom:number}} fa @param {ReturnType<typeof palette>} P */
    function drawTable(g, w, fa, P) {
      var R = 0.85, ah = fa.bottom - fa.top, s = Math.min(w, ah) / (R * 2.3), cx = w / 2, cy = fa.top + ah / 2;
      view = { s: 0, ox: 0, oy: 0 };
      g.strokeStyle = P.ink; g.lineWidth = 2; g.strokeRect(cx - R * s, cy - R * s, R * 2 * s, R * 2 * s);
      g.fillStyle = P.ink2; g.fillText('Practice tabletop (simulated) \u00B7 ' + Math.round(cone * 100) + ' cm reach', cx - R * s + 8, cy - R * s + 18);
      g.strokeStyle = P.rule; g.lineWidth = 1; g.beginPath();
      for (var i = 0; i <= 240; i++) { var p = probe(i / 240); if (i === 0) g.moveTo(cx + p.x * s, cy - p.y * s); else g.lineTo(cx + p.x * s, cy - p.y * s); }
      g.stroke();
      g.strokeStyle = P.ink; g.beginPath(); g.moveTo(cx - 9, cy); g.lineTo(cx + 9, cy); g.moveTo(cx, cy - 9); g.lineTo(cx, cy + 9); g.stroke();
      g.fillStyle = P.ink; g.fillText('Start', cx + 12, cy + 16);
      TABLE.forEach(function (o) { g.beginPath(); g.arc(cx + o.x * s, cy - o.y * s, o.r * s, 0, Math.PI * 2); g.fillStyle = 'rgba(255,255,255,0.12)'; g.fill(); g.strokeStyle = P.ink; g.lineWidth = 1.5; g.stroke(); g.fillStyle = P.ink; g.fillText(o.label, cx + o.x * s + o.r * s + 6, cy - o.y * s + 4); });
      var pr = probe(sweepDial.get() / 100);
      g.fillStyle = P.mark; g.beginPath(); g.arc(cx + pr.x * s, cy - pr.y * s, 7, 0, Math.PI * 2); g.fill();
      g.strokeStyle = P.mark; g.lineWidth = 2; g.beginPath(); g.arc(cx + pr.x * s, cy - pr.y * s, 14, 0, Math.PI * 2); g.stroke();
      g.fillStyle = P.ink; g.fillText('Your hand', cx + pr.x * s + 18, cy - pr.y * s - 10);
    }
    /** live camera: simulated distance zones, the scan line and the real face box */
    function drawOverlay() {
      var w = overlay.clientWidth || 600, h = overlay.clientHeight || 400, g = fit(overlay, w, h), P = palette();
      g.clearRect(0, 0, w, h);
      var front = sensor === 'S3' || sensor === 'S4';
      var zones = front ? [['rgba(255,42,0,0.16)', 0.5], ['rgba(255,170,0,0.08)', 1]] : [['rgba(255,42,0,0.16)', 0.22], ['rgba(255,170,0,0.09)', 0.48], ['rgba(0,200,150,0.06)', 1]];
      var prev = h;
      zones.forEach(function (z) { var top = h - h * /** @type {number} */ (z[1]) * 0.7; g.fillStyle = /** @type {string} */ (z[0]); g.fillRect(0, top, w, prev - top); prev = top; });
      g.font = '600 13px "IBM Plex Sans", system-ui, sans-serif'; g.fillStyle = '#FFFFFF';
      g.fillText('Simulated distance zones', 14, h - h * 0.7 + 18);
      var a = reading.angle * Math.PI / 180;
      g.strokeStyle = P.mark; g.lineWidth = 3; g.beginPath(); g.moveTo(w / 2, h); g.lineTo(w / 2 + Math.sin(a) * h * 0.75, h - Math.cos(a) * h * 0.75); g.stroke();
      if (faceBox && video.videoWidth) {
        // map video pixels to the object-fit: cover box (mirrored for the front camera)
        var vw = video.videoWidth, vh = video.videoHeight, sc = Math.max(w / vw, h / vh), dx = (w - vw * sc) / 2, dy = (h - vh * sc) / 2;
        var bx = faceBox.x * sc + dx, by = faceBox.y * sc + dy, bw = faceBox.w * sc, bh = faceBox.h * sc;
        if (video.classList.contains('is-mirror')) bx = w - bx - bw;
        g.strokeStyle = P.warn; g.lineWidth = 3; g.strokeRect(bx, by, bw, bh);
        g.fillStyle = 'rgba(11,14,18,0.86)'; g.fillRect(bx, by - 26, 118, 24);
        g.fillStyle = '#FFFFFF'; g.fillText('Face detected', bx + 8, by - 9);
      }
      if (sensor === 'S3') { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(0, 0, w, h); }
    }

    /* ── practice room: drag + keyboard ── */
    /** @param {PointerEvent} e */
    function toRoom(e) { var r = cvs.getBoundingClientRect(); return { x: (e.clientX - r.left - view.ox) / view.s, y: (view.oy - (e.clientY - r.top)) / view.s }; }
    var dragId = '';
    cvs.addEventListener('pointerdown', function (e) {
      if (pattern !== 'sweep' || !view.s || stage !== 'live') return;
      var p = toRoom(e), best = 0.6, pick = '';
      obstacles.forEach(function (o) { var d = Math.hypot(o.x - p.x, o.y - p.y); if (d < best) { best = d; pick = o.id; } });
      if (pick) { dragId = pick; selected = pick; obSel.value = pick; try { cvs.setPointerCapture(e.pointerId); } catch (x) { /* ignore */ } }
    });
    cvs.addEventListener('pointermove', function (e) { if (!dragId) return; var p = toRoom(e), o = obstacles.find(function (q) { return q.id === dragId; }); if (o) moveTo(o, p.x, p.y); });
    ['pointerup', 'pointercancel'].forEach(function (t) { cvs.addEventListener(t, function () { if (dragId) { dragId = ''; cvs.setAttribute('aria-label', describeRoom()); } }); });
    cvs.addEventListener('keydown', function (e) {
      var o = obstacles.find(function (q) { return q.id === selected; }); if (!o || pattern !== 'sweep') return;
      var st = e.shiftKey ? 0.5 : 0.1, k = e.key;
      if (k === 'ArrowLeft') moveTo(o, o.x - st, o.y); else if (k === 'ArrowRight') moveTo(o, o.x + st, o.y);
      else if (k === 'ArrowUp') moveTo(o, o.x, o.y + st); else if (k === 'ArrowDown') moveTo(o, o.x, o.y - st);
      else return;
      e.preventDefault();
      var dist = Math.max(0, Math.hypot(o.x - USER.x, o.y - USER.y) - o.r);
      $('[data-alert]').textContent = o.label + ' ' + short(dist) + ' ' + side(Math.atan2(o.x - USER.x, o.y - USER.y) * 180 / Math.PI);
    });
    /** @param {Obstacle} o @param {number} x @param {number} y */
    function moveTo(o, x, y) { o.x = clamp(x, o.r, ROOM.w - o.r); o.y = clamp(y, Math.max(o.r, USER.y + 0.35), ROOM.h - o.r); }

    /* keep the readout and side card just above the control deck, whatever its height */
    var deckEl = /** @type {HTMLElement} */ ($('.st-deck')), topEl = /** @type {HTMLElement} */ ($('.st-top'));
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () { root.style.setProperty('--deck-h', (deckEl.offsetHeight + 12) + 'px'); }).observe(deckEl);
      new ResizeObserver(function () { root.style.setProperty('--top-h', (topEl.offsetHeight + 8) + 'px'); }).observe(topEl);
    }

    /* ── lifecycle ── */
    document.addEventListener('visibilitychange', function () {
      if (!audio) return;
      if (document.hidden && audio.ctx.state === 'running') audio.ctx.suspend();
      else if (!document.hidden && active) audio.ctx.resume();
    });
    window.addEventListener('pagehide', function () { alive = false; teardown(); leaveHud(); });

    syncControls();
    showStage('intro');
  }

  /* ─── wait for the sketchbook renderer to draw the sheet ── */
  function scan() { document.querySelectorAll('[data-sb-demo="spatialtuner"]').forEach(mount); }
  scan();
  var mo = new MutationObserver(function () { scan(); if (document.querySelector('[data-sb-demo="spatialtuner"] [data-ready], [data-sb-demo="spatialtuner"][data-ready]')) mo.disconnect(); });
  mo.observe(document.body, { childList: true, subtree: true });
})();
