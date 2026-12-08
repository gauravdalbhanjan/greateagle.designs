/* GREAT EAGLE DESIGNS - Product walkthrough (HUD tour). Launched from the command palette ("Take the tour") or index.html#tour. */
(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var IS_PREVIEW = /(?:\?|&)ged_preview=1(?:&|$)/.test(location.search);
  window.GED = window.GED || {};
  var tour = document.getElementById('gtour');
  var spot = document.getElementById('gtourSpot');        // reticle
  var arrow = document.getElementById('gtourArrow');      // leader SVG
  var leaderPath = document.getElementById('hudLeaderPath');
  var leaderDot = document.getElementById('hudLeaderDot');
  var tCard = document.getElementById('gtourCard');       // info panel
  var tHead = document.getElementById('gtourHead');       // decorative header
  var tTitle = document.getElementById('gtourTitle');     // plain title
  var tText = document.getElementById('gtourText');       // typed body
  var tHint = document.getElementById('gtourHint');       // accent action hint
  var tChips = document.getElementById('gtourChips');
  var tReadouts = document.getElementById('gtourReadouts');
  var tProgress = document.getElementById('gtourProgress');
  var tBoot = document.getElementById('gtourBoot');
  var tBootTxt = document.getElementById('gtourBootTxt');
  var hudScan = document.getElementById('hudScan');
  var ringTicks = document.getElementById('hudRingTicks');
  var hudClock = document.getElementById('hudClock');
  var typeTimer = null, roTimer = null, seqTimer = null, clockTimer = null;

  // Build the ticked ring (12 ticks) once.
  if (ringTicks) {
    var tk = '';
    for (var a = 0; a < 12; a++) {
      var rad = a * 30 * Math.PI / 180;
      var x1 = 60 + Math.cos(rad) * 52, y1 = 60 + Math.sin(rad) * 52;
      var x2 = 60 + Math.cos(rad) * 58, y2 = 60 + Math.sin(rad) * 58;
      tk += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>';
    }
    ringTicks.innerHTML = tk;
  }
  // Build the segmented progress (one per step).
  if (tProgress) { var pb = ''; for (var s = 0; s < (window.GED_STEP_OVERRIDES ? window.GED_STEP_OVERRIDES.length : 8); s++) pb += '<i></i>'; tProgress.innerHTML = pb; }
  function setProgress(idx) {
    if (!tProgress) return;
    Array.prototype.forEach.call(tProgress.children, function (seg, k) {
      seg.className = k < idx ? 'done' : (k === idx ? 'active' : '');
    });
  }
  // (Sound removed entirely — no WebAudio, no mute toggle.)

  // Small inline icons (kept for potential reuse; HUD uses text callouts).
  var TIC = {
    options: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-2.7 1.1V21a2 2 0 1 1-4 0v-.1A1.6 1.6 0 0 0 7 19.4a1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0-1.1-2.7H1a2 2 0 1 1 0-4h.1A1.6 1.6 0 0 0 2.6 7a1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.6 1.6 0 0 0 7 2.6 1.6 1.6 0 0 0 8 1.1V1a2 2 0 1 1 4 0v.1A1.6 1.6 0 0 0 15 2.6"/></svg>',
    theme: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.8A8 8 0 1 1 11.2 3a6 6 0 0 0 9.8 9.8z"/></svg>',
    home: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11l9-8 9 8"/><path d="M5 10v10h14V10"/></svg>',
    work: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="7" width="20" height="14" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>',
    compass: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>',
    user: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/></svg>',
    store: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 9l1-5h16l1 5"/><path d="M4 9v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V9"/><path d="M9 13h6"/></svg>',
    filter: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M3 5h18l-7 8v6l-4-2v-4z"/></svg>',
    scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 5v14M6 13l6 6 6-6"/></svg>',
    badge: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="9" r="4"/><path d="M8 13l-1 8 5-3 5 3-1-8"/></svg>',
    dot: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/></svg>',
    doc: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M6 2h8l4 4v16H6z"/><path d="M14 2v4h4M9 13h6M9 17h6"/></svg>',
    mail: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="m2 7 10 6 10-6"/></svg>',
    phone: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6 19.8 19.8 0 0 1-3.1-8.7A2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1.9.3 1.8.6 2.7a2 2 0 0 1-.5 2.1L8.1 9.6a16 16 0 0 0 6 6l1.1-1.1a2 2 0 0 1 2.1-.5c.9.3 1.8.5 2.7.6a2 2 0 0 1 1.7 2z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M7 10v7M7 7v.01M11 17v-4a2 2 0 0 1 4 0v4M11 13v4"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s7-5.4 7-11a7 7 0 0 0-14 0c0 5.6 7 11 7 11z"/><circle cx="12" cy="10" r="2.5"/></svg>',
    clock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>',
    blog: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 4h16v16H4z"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>'
  };
  // Each step names a live target. Optional `palette` opens the command
  // palette, and optional `targets` lets scroll-morphing move through real
  // cards/filter buttons inside the same-origin preview iframe.
  var STEPS = [
    { sel: '#cmdPaletteOpen', panelSel: '#cmdPalette', listSel: '#cmdList', palette: true, name: 'Search',
      title: 'Search & command palette',
      body: 'Open the command palette, then scroll to morph the live page from desktop to phone width.',
      hint: 'Scroll to morph. Click Next when you are ready.',
      readouts: [ ['ROUTES', '\u221E'], ['PREVIEW', 'LIVE'] ] },
    { sel: '#navThemeToggle', name: 'Theme',
      title: 'Light or dark mode',
      body: "Switch the site's look to whatever is easier on your eyes. It remembers your choice.",
      hint: 'Scroll to morph the live header.',
      readouts: [ ['LUMENS', '72%', 0.72], ['MODE', 'DUAL'] ] },
    { sel: '#featuredGrid', name: 'Featured work',
      title: 'Featured work, from desktop to phone',
      body: 'Scroll to move through OPEX, SousChef Lite, Alexa and BMW while the real grid responds to the preview width.',
      hint: 'Scroll to morph and move through the four cards.',
      targets: [
        '#featuredGrid .work-card[href="home/opex-allocation.html"]',
        '#featuredGrid .work-card[href="home/sous-chef-device.html"]',
        '#featuredGrid .work-card[href="home/alexa-virtual-assistant.html"]',
        '#featuredGrid .work-card[href="home/bmw-workspace.html"]'
      ],
      readouts: [ ['PROJECTS', '04'], ['GRID', 'LIVE'] ] },
    { sel: '#moreWorkFilters', name: 'Work filters',
      title: 'One grid, five live filters',
      body: 'Keep scrolling to cycle All, Product & UX, Enterprise & FinTech, AI & Privacy, and Industrial & Spatial.',
      hint: 'Scroll to morph and cycle all five filters.',
      targets: [
        '#moreWorkFilters .filter-btn[data-filter="all"]',
        '#moreWorkFilters .filter-btn[data-filter="product"]',
        '#moreWorkFilters .filter-btn[data-filter="fintech"]',
        '#moreWorkFilters .filter-btn[data-filter="ai"]',
        '#moreWorkFilters .filter-btn[data-filter="spatial"]'
      ],
      filterCycle: true,
      chips2: ['All', 'Product & UX', 'Enterprise & FinTech', 'AI & Privacy', 'Industrial & Spatial'],
      readouts: [ ['VIEWS', '05'], ['FILTER', 'LIVE'] ] },
    { sel: '#moreWorkGrid', name: 'Case studies',
      title: 'Deep-dive case studies',
      body: 'Scroll to move between Executive Metrics and the FP&A Design System while the project grid responds.',
      hint: 'Scroll to morph and switch case studies.',
      targets: [
        '#moreWorkGrid .work-card[href="home/executive-metrics.html"]',
        '#moreWorkGrid .work-card[href="home/design-system-comment-panel.html"]'
      ],
      readouts: [ ['FILES', '02'], ['ACCESS', 'GRANTED'] ] }
  ];
  /* New homepage: use the updated step targets, and drop any step whose
     target is missing instead of breaking the tour. */
  STEPS = (window.GED_STEP_OVERRIDES || STEPS).filter(function (s) {
    return s.sel.split(',').some(function (q) { return document.querySelector(q.trim()); });
  });
  var stepIdx = 0;
  var focusEl = null;
  var menuGroup = null, gedHeader = null;

  /* ─── Responsive preview + scroll-morph state ─────────────────
     The live homepage runs in a same-origin iframe. Its width is driven
     continuously from the full stage width down to 390px so the page's real
     @media rules respond. The HUD stays in the parent document. */
  var preview = {
    stage: null, frame: null, win: null, doc: null, ready: false, pending: null,
    width: window.innerWidth, targetWidth: window.innerWidth, virtual: 0,
    raf: null, idleTimer: null, state: 'IDLE', targetIndex: -1,
    filterIndex: -1, panelOpen: false, morphFrom: window.innerWidth,
    morphStart: 0, morphDur: 180
  };
  var scrollPrompt = null;
  if (tCard) {
    scrollPrompt = document.createElement('div');
    scrollPrompt.id = 'gtourScrollPrompt';
    scrollPrompt.className = 'hud-scroll-prompt';
    scrollPrompt.setAttribute('role', 'status');
    scrollPrompt.textContent = 'Click Next for next step';
    tCard.appendChild(scrollPrompt);
  }
  function tourDoc() { return preview.doc || document; }
  function tourWin() { return preview.win || window; }
  function q(sel) { return tourDoc().querySelector(sel); }
  function qAll(sel) { return Array.prototype.slice.call(tourDoc().querySelectorAll(sel)); }
  function firstEl(sel) {
    return (sel || '').split(',').map(function (s) { return q(s.trim()); }).filter(Boolean)[0] || null;
  }
  function currentStepEl(step) {
    if (!step) return null;
    if (step.palette && preview.panelOpen) {
      var panel = q(step.panelSel); if (panel) return panel;
    }
    if (step.targets && step.targets.length && preview.virtual > 0.001) {
      var idx = Math.min(step.targets.length - 1, Math.floor(preview.virtual * step.targets.length));
      var target = q(step.targets[idx]); if (target && target.getClientRects().length) return target;
    }
    return firstEl(step.sel);
  }
  function fullPreviewWidth() { return preview.stage ? preview.stage.clientWidth : window.innerWidth; }
  function minPreviewWidth() { return Math.min(390, fullPreviewWidth()); }
  function showScrollPrompt(on) { if (scrollPrompt) scrollPrompt.classList.toggle('on', !!on); }
  function applyPreviewWidth() {
    if (!preview.frame) return;
    preview.frame.style.width = Math.round(preview.width) + 'px';
  }
  function syncPanelHighlights(step) {
    qAll('.gtour-panel-target').forEach(function (el) { el.classList.remove('gtour-panel-target'); });
    if (step && step.palette && preview.panelOpen) {
      [step.panelSel, step.listSel].forEach(function (sel) {
        var el = sel && q(sel); if (el) el.classList.add('gtour-panel-target');
      });
    }
  }
  function closeStepSurface() {
    if (preview.panelOpen && preview.win && preview.doc) {
      try { preview.doc.dispatchEvent(new preview.win.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); } catch (e) {}
    }
    preview.panelOpen = false;
    qAll('.gtour-panel-target').forEach(function (el) { el.classList.remove('gtour-panel-target'); });
  }
  function openStepSurface(step) {
    if (step && step.palette && preview.win && preview.win.GED && typeof preview.win.GED.openPalette === 'function') {
      try { preview.win.GED.openPalette(); preview.panelOpen = true; } catch (e) { preview.panelOpen = false; }
    }
    syncPanelHighlights(step);
  }
  function syncPreviewRefs() {
    preview.doc = preview.frame.contentDocument;
    preview.win = preview.frame.contentWindow;
    gedHeader = preview.doc.getElementById('gedHeader') || preview.doc.querySelector('.ged-header') || preview.doc.getElementById('site-header');
    menuGroup = preview.doc.getElementById('gedMenuGroup');
  }
  function clearFocus() {
    if (focusEl) { focusEl.classList.remove('gtour-focus'); focusEl = null; }
    if (gedHeader) { gedHeader.classList.remove('gtour-focus'); gedHeader.classList.remove('gtour-above-scrim'); }
    if (menuGroup) menuGroup.classList.remove('ged-fly-open');
    closeStepSurface();
  }
  function setFocusTarget(el) {
    if (!el || focusEl === el) return;
    if (focusEl) focusEl.classList.remove('gtour-focus');
    focusEl = el;
    focusEl.classList.add('gtour-focus');
  }
  var hovering = false, autoTimer = null;   // hover pauses auto-advance
  var passToken = 0;                         // cancels stale positioning passes
  var settleTimer = null, revealReposTimer = null;
  function clearTimers() {
    clearTimeout(seqTimer); clearTimeout(autoTimer); clearTimeout(typeTimer); clearTimeout(roTimer);
    clearTimeout(settleTimer); clearTimeout(revealReposTimer); clearTimeout(preview.idleTimer);
    if (typeof dialStop === 'function') dialStop();
  }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ── Same-origin preview stage ─────────────────────────────────── */
  function createPreview(cb) {
    if (preview.ready) { if (cb) cb(); return; }
    if (cb) (preview.pending = preview.pending || []).push(cb);
    if (preview.stage) return;
    var stage = document.createElement('div');
    stage.className = 'gtour-preview-stage';
    stage.id = 'gtourPreviewStage';
    stage.setAttribute('aria-hidden', 'true');
    var frame = document.createElement('iframe');
    frame.className = 'gtour-preview-frame';
    frame.id = 'gtourPreviewFrame';
    frame.title = 'Responsive portfolio preview';
    frame.setAttribute('aria-hidden', 'true');
    frame.tabIndex = -1;
    preview.stage = stage; preview.frame = frame;
    stage.appendChild(frame);
    document.body.appendChild(stage);
    frame.addEventListener('load', function () {
      syncPreviewRefs();
      preview.ready = true;
      preview.width = fullPreviewWidth();
      preview.targetWidth = preview.width;
      applyPreviewWidth();
      attachPreviewInput();
      requestAnimationFrame(function () { stage.classList.add('on'); });
      var cbs = preview.pending || []; preview.pending = [];
      cbs.forEach(function (fn) { try { fn(); } catch (e) {} });
    });
    var url = new URL('index.html', location.href);
    url.searchParams.set('ged_preview', '1');
    url.hash = '';
    frame.src = url.href;
  }

  function closePreview(cb) {
    if (!preview.stage) { if (cb) cb(); return; }
    var stage = preview.stage;
    stage.classList.remove('on');
    setTimeout(function () {
      if (stage.parentNode) stage.parentNode.removeChild(stage);
      if (preview.raf) { cancelAnimationFrame(preview.raf); preview.raf = null; }
      clearTimeout(preview.idleTimer);
      preview.stage = null; preview.frame = null; preview.win = null; preview.doc = null;
      preview.ready = false; preview.pending = null; preview.panelOpen = false;
      preview.virtual = 0; preview.targetIndex = -1; preview.filterIndex = -1;
      gedHeader = null; menuGroup = null;
      if (cb) cb();
    }, reduce ? 0 : 220);
  }

  function attachPreviewInput() {
    if (!preview.doc || preview.doc.__gedTourInput) return;
    preview.doc.__gedTourInput = true;
    preview.doc.addEventListener('wheel', onPreviewWheel, { passive: false });
    preview.doc.addEventListener('touchstart', onPreviewTouchStart, { passive: true });
    preview.doc.addEventListener('touchmove', onPreviewTouchMove, { passive: false });
    // Keep the preview on the homepage while still allowing buttons, fields,
    // filter tabs and the command palette to work.
    preview.doc.addEventListener('click', function (e) {
      if (!tourActive()) return;
      var block = e.target.closest && e.target.closest('a[href], [role="option"]');
      if (block) { e.preventDefault(); e.stopPropagation(); }
    }, true);
    preview.win.addEventListener('scroll', function () {
      if (tourActive() && !ending && preview.state !== 'MORPHING') repositionCurrent();
    }, { passive: true });
  }

  function onPreviewWheel(e) {
    if (!tourActive() || e.ctrlKey) return;
    e.preventDefault();
    if (preview.state === 'RESET_WIDTH') return;
    var unit = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? tourWin().innerHeight : 1;
    handleMorphDelta(e.deltaY * unit);
  }
  var previewTouchY = 0;
  function onPreviewTouchStart(e) {
    if (e.touches && e.touches.length === 1) previewTouchY = e.touches[0].clientY;
  }
  function onPreviewTouchMove(e) {
    if (!tourActive()) return;
    e.preventDefault();
    if (preview.state === 'RESET_WIDTH') return;
    if (!e.touches || e.touches.length !== 1) return;
    var y = e.touches[0].clientY;
    var delta = previewTouchY - y;
    previewTouchY = y;
    handleMorphDelta(delta);
  }

  function handleMorphDelta(delta) {
    if (!tourActive() || ending || preview.state === 'RESET_WIDTH') return;
    if (preview.state === 'AUTO_RUNNING') {
      clearTimeout(autoTimer);
      dialPause();
      preview.state = 'MORPHING';
    } else if (preview.state === 'FROZEN') {
      preview.state = 'MORPHING';
    } else if (preview.state !== 'MORPHING') {
      return;
    }
    showScrollPrompt(false);
    preview.virtual = Math.max(0, Math.min(1, preview.virtual + delta / 900));
    preview.targetWidth = fullPreviewWidth() - preview.virtual * (fullPreviewWidth() - minPreviewWidth());
    preview.morphFrom = preview.width;
    preview.morphStart = (window.performance && performance.now) ? performance.now() : Date.now();
    preview.morphDur = 180;
    if (!preview.raf) preview.raf = requestAnimationFrame(morphLoop);
    clearTimeout(preview.idleTimer);
    preview.idleTimer = setTimeout(freezeMorph, 1000);
  }

  function updateMorphTargets() {
    var step = STEPS[stepIdx]; if (!step) return;
    if (step.targets && step.targets.length) {
      var idx = Math.min(step.targets.length - 1, Math.floor(preview.virtual * step.targets.length));
      if (idx !== preview.targetIndex) preview.targetIndex = idx;
      if (step.filterCycle && idx !== preview.filterIndex) {
        preview.filterIndex = idx;
        var btn = q(step.targets[idx]);
        if (btn) btn.click();                 // real click updates aria-selected + grid
      }
    }
    var desired = currentStepEl(step);
    if (desired && !step.palette) setFocusTarget(desired);
  }

  function freezeMorph() {
    if (preview.state !== 'MORPHING') return;
    preview.state = 'FROZEN';
    // Keep easing toward the scroll-selected width, then hold it. The state
    // (not the animation) is frozen, so no auto-advance can occur.
    updateMorphTargets();
    repositionCurrent();
    showScrollPrompt(true);                   // no auto-advance: wait for Next
  }

  function morphLoop() {
    preview.raf = null;
    if (preview.state === 'RESET_WIDTH') {
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      var p = preview.resetDur ? Math.min(1, (now - preview.resetStart) / preview.resetDur) : 1;
      var ease = 1 - Math.pow(1 - p, 3);
      preview.width = preview.resetFrom + (preview.targetWidth - preview.resetFrom) * ease;
      applyPreviewWidth();
      repositionCurrent();
      if (p < 1) { preview.raf = requestAnimationFrame(morphLoop); return; }
      preview.width = preview.targetWidth;
      applyPreviewWidth();
      preview.state = 'AUTO_RUNNING';
      var done = preview.resetDone; preview.resetDone = null;
      if (done) done();
      return;
    }
    if (preview.state !== 'MORPHING' && preview.state !== 'FROZEN') return;
    var nowM = (window.performance && performance.now) ? performance.now() : Date.now();
    var mp = preview.morphDur ? Math.min(1, (nowM - preview.morphStart) / preview.morphDur) : 1;
    var me = 1 - Math.pow(1 - mp, 3);
    preview.width = preview.morphFrom + (preview.targetWidth - preview.morphFrom) * me;
    applyPreviewWidth();
    updateMorphTargets();
    repositionCurrent();
    if (mp < 1) { preview.raf = requestAnimationFrame(morphLoop); return; }
    preview.width = preview.targetWidth;
    applyPreviewWidth();
    updateMorphTargets();
    repositionCurrent();
    preview.raf = null;
  }

  function resetMorph(cb) {
    clearTimeout(preview.idleTimer);
    showScrollPrompt(false);
    preview.virtual = 0;
    preview.targetIndex = -1;
    preview.filterIndex = -1;
    // Do not carry a restrictive filter into the deep-dive step.
    var all = q('#moreWorkFilters .filter-btn[data-filter="all"]');
    if (all && all.getAttribute('aria-selected') !== 'true') all.click();
    if (!preview.frame || !preview.ready) {
      preview.state = 'AUTO_RUNNING';
      if (cb) cb();
      return;
    }
    var full = fullPreviewWidth();
    if (Math.abs(preview.width - full) < 1 || reduce) {
      if (preview.raf) { cancelAnimationFrame(preview.raf); preview.raf = null; }
      preview.width = full; preview.targetWidth = full;
      applyPreviewWidth();
      preview.state = 'AUTO_RUNNING';
      if (cb) cb();
      return;
    }
    preview.state = 'RESET_WIDTH';
    preview.targetWidth = full;
    preview.resetFrom = preview.width;
    preview.resetStart = (window.performance && performance.now) ? performance.now() : Date.now();
    preview.resetDur = 240;
    preview.resetDone = cb;
    if (preview.raf) cancelAnimationFrame(preview.raf);
    preview.raf = requestAnimationFrame(morphLoop);
  }

  // Wait until scrolling has truly settled before measuring positions.
  // Prefers the native 'scrollend' event; falls back to rAF-polling the
  // target's rect until it stops moving for 3 consecutive frames, with a
  // hard 600ms ceiling so we never hang.
  function whenSettled(el, cb) {
    if (reduce) { cb(); return; }
    var done = false;
    var start = (window.performance && performance.now) ? performance.now() : Date.now();
    function finish() { if (done) return; done = true; cleanup(); cb(); }
    function cleanup() {
      tourWin().removeEventListener('scrollend', onScrollEnd);
      clearTimeout(settleTimer);
    }
    function onScrollEnd() { finish(); }
    // Native signal (Chromium/Firefox): fires once momentum stops.
    tourWin().addEventListener('scrollend', onScrollEnd, { once: true });
    // rAF poll as the primary/fallback path.
    var last = el.getBoundingClientRect().top, stable = 0;
    (function poll() {
      if (done) return;
      var now = (window.performance && performance.now) ? performance.now() : Date.now();
      var t = el.getBoundingClientRect().top;
      if (Math.abs(t - last) < 0.5) { stable++; } else { stable = 0; }
      last = t;
      if (stable >= 3) { finish(); return; }
      if (now - start >= 600) { finish(); return; }   // hard ceiling
      requestAnimationFrame(poll);
    })();
    // Absolute safety net.
    settleTimer = setTimeout(finish, 650);
  }

  // Pure layout: measures the target + (already full-size) panel and places
  // the reticle, card and leader line. Called after scroll settles, and again
  // on resize / scrollend / shortly after reveal so nothing lands stale.
  //
  // Spec: brackets hug the target (6px). The ring only shows for small/round
  // targets (header buttons); large blocks use brackets only. The card sits
  // 60–80px from the brackets, never overlapping the target/brackets/ring:
  // we test each side for an intersection and pick the side with the most
  // free viewport space (preferring up then right). The card is clamped fully
  // inside the viewport with 16px padding. The leader runs from the nearest
  // bracket corner into the nearest card edge, ending in a small dot.
  function rectsIntersect(a, b) {
    return !(a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom);
  }

  /* Spotlight window: the scrim keeps the page dim but cuts a clear, outlined
     window exactly around the target, so the box being explained is always
     fully visible. This does not depend on lifting the element above the scrim
     (which fails when a parent section creates its own stacking layer). */
  function cutWindow(x, y, w, h) {
    if (!tourScrim) return;
    var vw = window.innerWidth, vh = window.innerHeight, r = 8;
    x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
    var outer = 'M0 0H' + vw + 'V' + vh + 'H0Z';
    var inner = 'M' + (x + r) + ' ' + y + 'H' + (x + w - r) + 'Q' + (x + w) + ' ' + y + ' ' + (x + w) + ' ' + (y + r) +
      'V' + (y + h - r) + 'Q' + (x + w) + ' ' + (y + h) + ' ' + (x + w - r) + ' ' + (y + h) +
      'H' + (x + r) + 'Q' + x + ' ' + (y + h) + ' ' + x + ' ' + (y + h - r) + 'V' + (y + r) + 'Q' + x + ' ' + y + ' ' + (x + r) + ' ' + y + 'Z';
    /* The window's own huge shadow now does the dimming (works in every browser);
       the scrim stays in place, transparent, only to block clicks on the page. */
    tourScrim.classList.add('gtour-scrim--win');
    var ring = document.getElementById('gtourWin');
    if (!ring) { ring = document.createElement('div'); ring.id = 'gtourWin'; ring.className = 'gtour-win'; ring.setAttribute('aria-hidden', 'true'); document.body.appendChild(ring); }
    ring.style.left = x + 'px'; ring.style.top = y + 'px'; ring.style.width = w + 'px'; ring.style.height = h + 'px';
    ring.classList.add('on');
  }
  function clearWindow() {
    if (tourScrim) tourScrim.classList.remove('gtour-scrim--win');
    var ring = document.getElementById('gtourWin'); if (ring) ring.classList.remove('on');
  }
  function layoutStep(el, step) {
    var r0 = el.getBoundingClientRect();
    var fr = preview.frame ? preview.frame.getBoundingClientRect() : { left: 0, top: 0 };
    // Convert iframe-local coordinates into the parent HUD's viewport.
    var sr = { left: r0.left + fr.left, top: r0.top + fr.top, width: r0.width, height: r0.height };
    var BR = 6;                                   // tight bracket margin
    // Reticle box = target + 6px on each side.
    var rx = sr.left - BR, ry = sr.top - BR, rw = sr.width + BR * 2, rh = sr.height + BR * 2;
    spot.style.left = rx + 'px'; spot.style.top = ry + 'px';
    spot.style.width = rw + 'px'; spot.style.height = rh + 'px';
    cutWindow(rx - 6, ry - 6, rw + 12, rh + 12);

    // Ring only for small / roughly-round targets (header buttons). Large
    // blocks get brackets only (no ring sprawl).
    var isSmallRound = sr.width <= 90 && sr.height <= 90 &&
      Math.abs(sr.width - sr.height) <= Math.max(sr.width, sr.height) * 0.6;
    spot.classList.toggle('hud-no-ring', !isSmallRound);

    var cw = tCard.offsetWidth || 300, ch = tCard.offsetHeight || 150;
    var vw = window.innerWidth, vh = window.innerHeight;
    var PAD = 16;                                 // viewport padding
    var TOP_SAFE = 84;
    var dockEl = document.querySelector('.gtour-dock');
    var DOCK_SAFE = (dockEl ? dockEl.offsetHeight : 64) + 70;   // dock + progress
    var BOT_SAFE = vh - DOCK_SAFE;
    // The reticle rect (brackets) the card must never overlap.
    var ret = { left: rx, top: ry, right: rx + rw, bottom: ry + rh };
    // Gap from the brackets to the card: aim for ~70px (60–80 band).
    var GAP = 70;

    // Candidate card rects for each side, with the free space each offers.
    function clampX(x) { return Math.min(Math.max(PAD, x), vw - cw - PAD); }
    function clampY(y) { return Math.min(Math.max(TOP_SAFE, y), Math.max(TOP_SAFE, BOT_SAFE - ch)); }
    var cxCenter = clampX(sr.left + sr.width / 2 - cw / 2);
    var cyMiddle = clampY(sr.top + sr.height / 2 - ch / 2);
    var cands = [
      { side: 'above', x: cxCenter,              y: ret.top - GAP - ch,     free: ret.top - TOP_SAFE },
      { side: 'right', x: ret.right + GAP,        y: cyMiddle,               free: vw - ret.right - PAD },
      { side: 'below', x: cxCenter,              y: ret.bottom + GAP,       free: BOT_SAFE - ret.bottom },
      { side: 'left',  x: ret.left - GAP - cw,    y: cyMiddle,               free: ret.left - PAD }
    ];
    // Prefer up, then right, then down, then left when free space ties.
    var order = { above: 3, right: 2, below: 1, left: 0 };
    cands.sort(function (a, b) {
      var d = b.free - a.free;
      if (Math.abs(d) > 24) return d;             // clearly more room wins
      return order[b.side] - order[a.side];       // otherwise prefer up-right
    });
    // Pick the first candidate whose clamped rect clears the reticle; else
    // fall back to the one with the most free space.
    var chosen = null;
    for (var i = 0; i < cands.length; i++) {
      var c = cands[i];
      var x = clampX(c.x), y = clampY(c.y);
      var cardRect = { left: x, top: y, right: x + cw, bottom: y + ch };
      if (!rectsIntersect(cardRect, ret)) { chosen = { side: c.side, x: x, y: y }; break; }
    }
    if (!chosen) { var f = cands[0]; chosen = { side: f.side, x: clampX(f.x), y: clampY(f.y) }; }
    var cx = chosen.x, cy = chosen.y, side = chosen.side;
    tCard.style.left = cx + 'px'; tCard.style.top = cy + 'px';

    // ── Leader line: from the nearest bracket corner, an angled run, then a
    // short straight segment into the nearest card edge, ending in a dot. ──
    arrow.setAttribute('width', vw); arrow.setAttribute('height', vh);
    arrow.setAttribute('viewBox', '0 0 ' + vw + ' ' + vh);
    // Card edge anchor (nearest edge midpoint toward the target).
    var ex, ey;
    if (side === 'above') { ex = cx + cw / 2; ey = cy + ch; }
    else if (side === 'below') { ex = cx + cw / 2; ey = cy; }
    else if (side === 'left') { ex = cx + cw; ey = cy + ch / 2; }
    else { ex = cx; ey = cy + ch / 2; }           // right
    // Nearest bracket corner of the reticle to that card edge.
    var corners = [
      [ret.left, ret.top], [ret.right, ret.top], [ret.left, ret.bottom], [ret.right, ret.bottom]
    ];
    var bc = corners[0], bestD = Infinity;
    corners.forEach(function (c) { var d = Math.hypot(c[0] - ex, c[1] - ey); if (d < bestD) { bestD = d; bc = c; } });
    var bx = bc[0], by = bc[1];
    // Angled segment from the bracket corner toward the card, then a short
    // straight run (~18px) into the card edge.
    var dx = ex - bx, dy = ey - by;
    var dist = Math.hypot(dx, dy) || 1;
    var ux = dx / dist, uy = dy / dist;
    var straight = Math.min(18, dist * 0.4);
    var kneeX = ex - ux * straight, kneeY = ey - uy * straight;
    var path = 'M' + Math.round(bx) + ' ' + Math.round(by) +
               ' L' + Math.round(kneeX) + ' ' + Math.round(kneeY) +
               ' L' + Math.round(ex) + ' ' + Math.round(ey);
    var len = Math.round(dist) + 8;
    leaderPath.style.setProperty('--len', len);
    leaderPath.setAttribute('d', path);
    // End dot at the card edge.
    if (leaderDot) { leaderDot.setAttribute('cx', Math.round(ex)); leaderDot.setAttribute('cy', Math.round(ey)); }
  }

  // Build the readout list with a fixed 10-segment bar (filled by ratio).
  function renderReadouts(step) {
    tReadouts.innerHTML = (step.readouts || []).map(function (r) {
      var bar = '';
      if (r[2] != null) {
        var filled = Math.round(r[2] * 10);
        var segs = '';
        for (var si = 0; si < 10; si++) segs += '<span class="hud-ro-seg' + (si < filled ? ' on' : '') + '"></span>';
        bar = '<span class="hud-ro-bar">' + segs + '</span>';
      }
      return '<div class="hud-ro">' + r[0] + '<b>' + r[1] + '</b>' + bar + '</div>';
    }).join('');
  }

  // Re-run layout for the current step if the tour is live (resize/scrollend).
  function repositionCurrent() {
    if (!tour.classList.contains('on')) return;
    var step = STEPS[stepIdx]; if (!step) return;
    var el = currentStepEl(step);
    if (el) layoutStep(el, step);
  }

  function positionStep() {
    var step = STEPS[stepIdx];
    clearTimers(); clearFocus();
    openStepSurface(step);
    var el = currentStepEl(step);
    if (!el) { nextStep(); return; }
    preview.state = 'AUTO_RUNNING';
    preview.virtual = 0;
    preview.targetIndex = -1;
    preview.filterIndex = -1;
    showScrollPrompt(false);
    var myPass = ++passToken;                  // cancels any in-flight pass
    advanceLock = true;                        // hold advances while positioning
    tour.classList.add('gtour-staging');
    // reset per-step animation classes
    spot.classList.remove('lock', 'scanning'); arrow.classList.remove('draw'); tCard.classList.remove('glitch');

    // Final step gets an alert accent (amber in light, warm red in dark).
    tour.classList.toggle('final-step', stepIdx === STEPS.length - 1);
    // Fill the FULL content up front (body hidden) so the panel is already at
    // its true final size when we measure — no clipping, no reflow surprise.
    tHead.textContent = 'TARGET ' + pad2(stepIdx + 1) + '/' + pad2(STEPS.length) + ' \u00b7 ' + step.name.toUpperCase();
    tTitle.textContent = step.title || step.name;
    tHint.textContent = step.hint || '';
    if (tChips) {
      tChips.innerHTML = (step.chips2 || []).map(function (c) {
        return '<i>' + c.replace(/[&<>]/g, function (m) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[m]; }) + '</i>';
      }).join('');
    }
    renderReadouts(step);
    tText.textContent = step.body || '';
    tText.style.visibility = 'hidden';

    // Lift the explained control above the scrim (unchanged behavior).
    var liftTarget = (step.palette && preview.panelOpen && q(step.panelSel)) || el;
    focusEl = liftTarget; liftTarget.classList.add('gtour-focus');
    if (gedHeader && (gedHeader === liftTarget || gedHeader.contains(liftTarget))) gedHeader.classList.add('gtour-above-scrim');

    clearWindow();
    var PHONE = preview.width <= 600;
    try {
      if (step.palette) {
        // The command palette is a fixed overlay inside the preview; no scroll.
      } else if (PHONE) {
        var rr = el.getBoundingClientRect();
        tourWin().scrollTo({ top: Math.max(0, tourWin().scrollY + rr.top - 96), behavior: reduce ? 'auto' : 'smooth' });
      } else {
        el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'center' });
      }
    } catch (e) {}

    whenSettled(el, function () {
      if (myPass !== passToken) return;        // a newer step took over — bail
      if (ending) return;                      // tour aborted/finished mid-scroll — don't re-reveal
      // Measure + place everything now that scrolling has stopped.
      layoutStep(el, step);
      tour.classList.remove('gtour-staging');
      setProgress(stepIdx);
      updateBack();
      // Positioning finished — release the advance lock after a brief grace.
      setTimeout(function () { if (myPass === passToken) advanceLock = false; }, 300);
      // One more pass ~300ms after reveal to absorb any late layout shift.
      clearTimeout(revealReposTimer);
      revealReposTimer = setTimeout(function () { if (myPass === passToken) layoutStep(el, step); }, 300);

      if (reduce) {
        spot.classList.add('lock'); arrow.classList.add('draw');
        tText.style.visibility = ''; tText.textContent = step.body || '';
        startAuto();
        return;
      }
      // 1) target lock (brackets snap)
      void spot.offsetWidth; spot.classList.add('lock');
      // 2) scan sweep (~320ms)
      spot.classList.add('scanning');
      seqTimer = setTimeout(function () {
        if (myPass !== passToken) return;
        spot.classList.remove('scanning');
        // 3) leader line draws
        void arrow.offsetWidth; arrow.classList.add('draw');
        // 4) panel glitch-in + typed body
        void tCard.offsetWidth; tCard.classList.add('glitch');
        tText.style.visibility = '';
        typeText(step.body || '');
        startAuto();
      }, 320);
    });
  }

  function typeText(str) {
    clearTimeout(typeTimer);
    if (reduce) { tText.textContent = str; return; }
    var i = 0;
    (function tick() {
      tText.innerHTML = str.slice(0, i) + '<span class="cur"> </span>';
      if (i <= str.length) { i++; typeTimer = setTimeout(tick, 18); }
      else { tText.textContent = str; }
    })();
  }
  // Auto-advance based on read time: ~1s per 4 words of body, min 4s.
  // Paused while hovering the panel.
  // ── Countdown dial ───────────────────────────────────────────────────
  var cdEl = document.getElementById('hudCountdown');
  var cdArc = document.getElementById('hudCdArc');
  var cdNum = document.getElementById('hudCdNum');
  var cdLabel = document.getElementById('hudCdLabel');
  var cdTicks = document.getElementById('hudCdTicks');
  var CD_R = 42, CD_CIRC = 2 * Math.PI * CD_R;          // ring circumference
  var cdRAF = null, cdStart = 0, cdDur = 0, cdPaused = false, cdLeftAtPause = 0;
  if (cdArc) cdArc.style.setProperty('--cd-circ', CD_CIRC.toFixed(1));
  // Build 12 tick marks once.
  if (cdTicks) {
    var ct = '';
    for (var ti = 0; ti < 12; ti++) {
      var ra = ti * 30 * Math.PI / 180;
      var x1 = 50 + Math.cos(ra) * 46, y1 = 50 + Math.sin(ra) * 46;
      var x2 = 50 + Math.cos(ra) * 49, y2 = 50 + Math.sin(ra) * 49;
      ct += '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '"/>';
    }
    cdTicks.innerHTML = ct;
  }
  function cdSetLabel() {
    if (!cdLabel) return;
    cdLabel.textContent = (stepIdx >= STEPS.length - 1) ? 'END' : 'NEXT';
  }
  function cdRender(leftMs) {
    if (!cdArc || !cdNum) return;
    var frac = cdDur > 0 ? Math.max(0, Math.min(1, leftMs / cdDur)) : 0;
    // Ring drains clockwise: full at start, empty at 0.
    cdArc.style.strokeDashoffset = (CD_CIRC * (1 - frac)).toFixed(1);
    cdNum.textContent = pad2(Math.ceil(leftMs / 1000)) + 's';
    // Colour by time ELAPSED: 0–33% green, 33–66% yellow, 66–100% red.
    var elapsed = 1 - frac;
    var col = elapsed < 0.33 ? '#2ecc71' : (elapsed < 0.66 ? '#f5c518' : '#ff4b3a');
    if (cdEl) cdEl.style.setProperty('--cd-color', col);
  }
  function cdLoop() {
    if (cdPaused) return;
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    var left = cdDur - (now - cdStart);
    if (left <= 0) { cdRender(0); cdRAF = null; return; }
    cdRender(left);
    cdRAF = requestAnimationFrame(cdLoop);
  }
  var cdTick = null;
  function dialStop() {
    if (cdRAF) { cancelAnimationFrame(cdRAF); cdRAF = null; }
    if (cdTick) { clearInterval(cdTick); cdTick = null; }
  }
  function dialStart(ms) {
    dialStop();
    if (!cdEl) return;
    cdPaused = false; cdEl.classList.remove('paused');
    cdDur = ms; cdStart = (window.performance && performance.now) ? performance.now() : Date.now();
    cdSetLabel();
    cdRender(ms);
    if (reduce) {
      // No smooth drain — update the number once per second.
      cdTick = setInterval(function () {
        var now = (window.performance && performance.now) ? performance.now() : Date.now();
        var left = cdDur - (now - cdStart);
        if (left <= 0) { cdRender(0); clearInterval(cdTick); cdTick = null; return; }
        cdRender(left);
      }, 1000);
      return;
    }
    cdRAF = requestAnimationFrame(cdLoop);
  }
  function dialPause() {
    if (!cdEl) return;
    cdPaused = true; cdEl.classList.add('paused');
    if (cdLabel) cdLabel.textContent = 'PAUSED';
    var now = (window.performance && performance.now) ? performance.now() : Date.now();
    cdLeftAtPause = Math.max(0, cdDur - (now - cdStart));
    if (cdRAF) { cancelAnimationFrame(cdRAF); cdRAF = null; }
    if (cdTick) { clearInterval(cdTick); cdTick = null; }
    cdRender(cdLeftAtPause);
  }
  function dialResume() {
    if (!cdEl || !cdPaused) return;
    cdPaused = false; cdEl.classList.remove('paused');
    cdSetLabel();
    // Resume from where it froze.
    cdDur = cdLeftAtPause;                               // remaining becomes the new window
    cdStart = (window.performance && performance.now) ? performance.now() : Date.now();
    if (reduce) {
      cdTick = setInterval(function () {
        var now = (window.performance && performance.now) ? performance.now() : Date.now();
        var left = cdDur - (now - cdStart);
        if (left <= 0) { cdRender(0); clearInterval(cdTick); cdTick = null; return; }
        cdRender(left);
      }, 1000);
    } else {
      cdRAF = requestAnimationFrame(cdLoop);
    }
  }

  // Read-time per step: ~1s per 4 words of body, min 4s. Shared by the
  // auto-advance timer AND the countdown dial so they always agree.
  function stepDuration(idx) {
    var body = (STEPS[idx] && STEPS[idx].body || '').trim();
    var words = body ? body.split(/\s+/).length : 0;
    return Math.max(4000, Math.round(words / 4) * 1000);
  }
  function startAuto() {
    clearTimeout(autoTimer);
    if (preview.state === 'MORPHING' || preview.state === 'FROZEN' || preview.state === 'RESET_WIDTH') {
      dialPause();
      return;
    }
    preview.state = 'AUTO_RUNNING';
    if (hovering) { dialPause(); return; }
    var ms = stepDuration(stepIdx);
    autoTimer = setTimeout(function () { nextStep(); }, ms);
    dialStart(ms);
  }
  if (tCard) {
    tCard.addEventListener('mouseenter', function () {
      hovering = true; clearTimeout(autoTimer); dialPause();
    });
    tCard.addEventListener('mouseleave', function () {
      hovering = false;
      // Scroll-morph owns the timer until the next step; never auto-resume.
      if (preview.state === 'MORPHING' || preview.state === 'FROZEN' || preview.state === 'RESET_WIDTH') return;
      // Resume from the frozen remaining time (keep dial + auto-timer in sync).
      var remain = cdLeftAtPause > 0 ? cdLeftAtPause : stepDuration(stepIdx);
      clearTimeout(autoTimer);
      autoTimer = setTimeout(function () { nextStep(); }, remain);
      dialResume();
    });
  }

  var backBtn2 = document.getElementById('gtourBackBtn');
  var nextLabel = document.getElementById('gtourNextLabel');
  function updateBack() {
    if (backBtn2) { backBtn2.disabled = (stepIdx === 0); }   // dimmed via :disabled CSS
    // On the last step the Next button reads "Finish".
    if (nextLabel) nextLabel.textContent = (stepIdx >= STEPS.length - 1) ? 'Finish' : 'Next';
  }
  function showStep() { positionStep(); }

  // Short lock so rapid/double clicks (and clicks landing during positioning)
  // cannot skip steps. Engaged on every advance and while a step positions.
  var advanceLock = false;
  function lockAdvance(ms) { advanceLock = true; setTimeout(function () { advanceLock = false; }, ms || 300); }

  function nextStep() {
    if (advanceLock || preview.state === 'RESET_WIDTH') return;
    clearTimers();
    lockAdvance(360);
    resetMorph(function () {
      if (stepIdx >= STEPS.length - 1) { finishTour(); return; }   // last step → MISSION COMPLETE
      stepIdx++;
      showStep();
    });
  }
  function prevStep() {
    if (advanceLock || preview.state === 'RESET_WIDTH') return;
    clearTimers();
    if (stepIdx <= 0) return;
    lockAdvance(360);
    resetMorph(function () { stepIdx--; showStep(); });
  }

  var tourScrim = document.getElementById('gtourScrim');
  function startClock() {
    clearInterval(clockTimer);
    function tick() { if (hudClock) { var n = new Date(); hudClock.textContent = pad2(n.getHours()) + ':' + pad2(n.getMinutes()) + ':' + pad2(n.getSeconds()); } }
    tick(); clockTimer = setInterval(tick, 1000);
  }
  function startTour() {
    if (IS_PREVIEW) return;                    // never nest a tour inside the preview
    stepIdx = 0;
    ending = false; advanceLock = false;
    clearAbortTimers();
    tour.classList.remove('abort', 'abort-flicker', 'abort-collapse', 'abort-crt', 'gtour-chrome-off', 'final-step');
    if (tAbort) { tAbort.classList.remove('on', 'glitch'); tAbort.setAttribute('aria-hidden', 'true'); }
    tour.classList.add('on'); tour.setAttribute('aria-hidden', 'false');
    if (tourScrim) { tourScrim.classList.add('on'); tourScrim.classList.add('gtour-preview-mode'); }
    startClock();
    var bootDone = false, previewDone = false;
    function maybeStart() { if (bootDone && previewDone) showStep(); }
    createPreview(function () { previewDone = true; maybeStart(); });
    // Boot sequence, then first step.
    if (reduce) { bootDone = true; maybeStart(); return; }
    var lines = ['INITIALIZING\u2026', 'CALIBRATING OPTICS', 'SYSTEMS ONLINE'];
    var li = 0;
    tBoot.classList.add('on'); tBootTxt.textContent = lines[0];
    var bt = setInterval(function () {
      li++;
      if (li < lines.length) { tBootTxt.textContent = lines[li]; }
      else { clearInterval(bt); tBoot.classList.remove('on'); bootDone = true; maybeStart(); }
    }, 520);
  }
  // Expose the walkthrough launcher so the Options "Walkthrough demo" bubble
  // and the top-centre "Experience walkthrough" card can start it directly.
  window.GED = window.GED || {};
  window.GED.startWalkthrough = startTour;
  var tComplete = document.getElementById('gtourComplete');
  var tAbort = document.getElementById('gtourAbort');
  var tAbortScan = document.getElementById('gtourAbortScan');
  var ending = false;                            // guards against double-end

  // Tear the tour chrome down and land on the hero headline.
  function tourScrollToHero() {
    /* Back to the opening position: the very top of the homepage. */
    var top = 0;
    try { window.scrollTo({ top: top, behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { window.scrollTo(0, top); }
    try { sessionStorage.setItem('ged_chat_dismissed', '1'); } catch (e) {}
  }
  // Hide the step CHROME (reticle, leader, card, dock, ambient, progress,
  // scrim) but KEEP #gtour displayed so the ending overlay (which lives inside
  // #gtour) can still show. The container is torn down later by hideTourShell.
  function hideTourChrome() {
    tour.classList.add('gtour-chrome-off');
    if (tourScrim) tourScrim.classList.remove('on');
    clearWindow();
    if (tBoot) tBoot.classList.remove('on');
    spot.classList.remove('lock', 'scanning'); arrow.classList.remove('draw');
    clearFocus();
  }
  // Fully remove the tour container after the ending animation has played.
  function hideTourShell() {
    tour.classList.remove('on', 'gtour-chrome-off', 'final-step'); tour.setAttribute('aria-hidden', 'true');
    if (tourScrim) tourScrim.classList.remove('gtour-preview-mode');
    closePreview();
  }

  // Normal finish on the LAST step → centered MISSION COMPLETE panel with a
  // scan + ripple, auto-fades after ~2.5s, then scrolls to the hero.
  function finishTour() {
    if (ending) return; ending = true;
    clearTimers(); advanceLock = true;
    resetMorph(function () { closePreview(); });
    hideTourChrome();
    tourScrollToHero();                          // scroll home while MISSION COMPLETE shows
    if (!tComplete) { hideTourShell(); ending = false; return; }
    tComplete.classList.remove('fade'); tComplete.classList.add('on'); tComplete.setAttribute('aria-hidden', 'false');
    var HOLD = reduce ? 1600 : 2500;
    setTimeout(function () {
      if (!reduce) tComplete.classList.add('fade');
      setTimeout(function () {
        tComplete.classList.remove('on', 'fade'); tComplete.setAttribute('aria-hidden', 'true');
        hideTourShell();
        tourScrollToHero();
        ending = false;
      }, reduce ? 0 : 600);
    }, HOLD);
  }

  // End via End button / Esc → red MISSION ABORTED sequence (~1.6s):
  // flicker → collapse+fade → red scan → glitch-in panel → CRT power-off.
  // Reduced motion: skip flicker/collapse/squeeze; fade the panel for ~1s.
  var abortTimers = [];
  function aT(fn, ms) { var id = setTimeout(fn, ms); abortTimers.push(id); return id; }
  function clearAbortTimers() { abortTimers.forEach(clearTimeout); abortTimers = []; }
  function abortTour() {
    if (ending) return; ending = true;
    clearTimers();                               // cancels autoTimer, typing, dial rAF, etc.
    advanceLock = true;
    resetMorph(function () { closePreview(); });
    // Stop any in-flight per-step animation classes immediately.
    spot.classList.remove('lock', 'scanning'); arrow.classList.remove('draw'); tCard.classList.remove('glitch');
    clearFocus();
    if (tourScrim) tourScrim.classList.remove('on');
    clearWindow();
    if (tBoot) tBoot.classList.remove('on');
    tourScrollToHero();                          // scroll home while MISSION ABORTED shows

    function finish() {
      if (tAbort) { tAbort.classList.remove('on', 'glitch'); tAbort.setAttribute('aria-hidden', 'true'); }
      tour.classList.remove('abort', 'abort-flicker', 'abort-collapse', 'abort-crt');
      hideTourShell();
      tourScrollToHero();
      ending = false;
    }

    tour.classList.add('abort');                 // turns HUD lines red (theme-aware)

    if (reduce || !tAbort) {
      // Simple fade: show the panel ~1s, then clean up.
      tour.classList.add('gtour-chrome-off');    // hide chrome instantly
      if (tAbort) { tAbort.classList.add('on'); tAbort.setAttribute('aria-hidden', 'false'); }
      aT(finish, 1000);
      return;
    }

    // (a) flicker 2–3×  (b) collapse brackets/ring/leader/dial inward + fade
    tour.classList.add('abort-flicker');
    aT(function () {
      tour.classList.remove('abort-flicker');
      tour.classList.add('abort-collapse');
      // (c) red scan line sweep (driven by the .abort-scan element animation)
      if (tAbortScan) { tAbortScan.classList.remove('run'); void tAbortScan.offsetWidth; tAbortScan.classList.add('run'); }
    }, 360);
    // After collapse completes, drop the chrome entirely and glitch the panel in.
    aT(function () {
      tour.classList.add('gtour-chrome-off');
      tAbort.classList.add('on', 'glitch'); tAbort.setAttribute('aria-hidden', 'false');
    }, 820);
    // (e) CRT power-off squeeze of the whole scene, then (f) finish.
    aT(function () { tour.classList.add('abort-crt'); }, 1300);
    aT(finish, 1750);
  }
  // Back-compat alias (anything still calling endTour aborts).
  function endTour() { abortTour(); }
  var endBtn = document.getElementById('gtourEndBtn');
  var nextBtn = document.getElementById('gtourNextBtn');
  var backBtn = document.getElementById('gtourBackBtn');
  var dockEl2 = document.querySelector('.gtour-dock');
  // Dock buttons. Each manual action resets the auto-advance timer.
  if (endBtn) endBtn.addEventListener('click', function () { endTour(); });
  var escBadge = document.getElementById('gtourEsc');
  if (escBadge) escBadge.addEventListener('click', function () { abortTour(); });
  if (nextBtn) nextBtn.addEventListener('click', function () { clearTimeout(autoTimer); nextStep(); });
  if (backBtn) backBtn.addEventListener('click', function () { clearTimeout(autoTimer); prevStep(); });

  function tourActive() { return tour.classList.contains('on') && !ending; }

  // ── Click anywhere on the screen advances the tour ──────────────────────
  // Capture-phase so the click is intercepted BEFORE any underlying page
  // element (project cards, links, buttons) can act on it. Clicks inside the
  // info card or the control dock are left alone (they have their own UI).
  document.addEventListener('click', function (e) {
    if (!tourActive()) return;
    if ((tCard && tCard.contains(e.target)) || (dockEl2 && dockEl2.contains(e.target)) ||
        (escBadge && escBadge.contains(e.target))) {
      return;                                     // let card/dock/ESC handle their own clicks
    }
    e.preventDefault();
    e.stopPropagation();
    if (typeof e.stopImmediatePropagation === 'function') e.stopImmediatePropagation();
    clearTimeout(autoTimer);
    nextStep();                                   // on the last step this finishes (MISSION COMPLETE)
  }, true);                                        // <-- capture phase

  // ── Keyboard ────────────────────────────────────────────────────────────
  // Space = next (prevent page scroll; if a dock button is focused let the
  // browser's own activation run so we don't double-advance). Right = next,
  // Left = back, Esc = end. Enter does nothing.
  document.addEventListener('keydown', function (e) {
    if (!tourActive()) return;
    var k = e.key;
    if (k === 'Escape') { e.preventDefault(); endTour(); return; }
    if (k === 'ArrowRight') { e.preventDefault(); clearTimeout(autoTimer); nextStep(); return; }
    if (k === 'ArrowLeft') { e.preventDefault(); clearTimeout(autoTimer); prevStep(); return; }
    if (k === ' ' || k === 'Spacebar') {
      e.preventDefault();                          // stop the page from scrolling
      var onDockBtn = document.activeElement && dockEl2 && dockEl2.contains(document.activeElement)
        && document.activeElement.tagName === 'BUTTON';
      if (onDockBtn) return;                        // let the focused button activate natively
      clearTimeout(autoTimer); nextStep();
      return;
    }
    // Enter: intentionally does nothing.
  });

  window.addEventListener('resize', function () {
    if (preview.frame) {
      var full = fullPreviewWidth();
      if (preview.state === 'AUTO_RUNNING') { preview.width = full; preview.targetWidth = full; applyPreviewWidth(); }
      else { preview.width = Math.min(preview.width, full); preview.targetWidth = Math.min(preview.targetWidth, full); applyPreviewWidth(); }
    }
    repositionCurrent();
  }, { passive: true });
  window.addEventListener('scroll', function () { if (tour.classList.contains('on') && !tour.classList.contains('gtour-staging') && !ending) repositionCurrent(); }, { passive: true });
  window.addEventListener('scrollend', function () { repositionCurrent(); }, { passive: true });
  window.addEventListener('wheel', onPreviewWheel, { passive: false });
  window.addEventListener('touchstart', onPreviewTouchStart, { passive: true });
  window.addEventListener('touchmove', onPreviewTouchMove, { passive: false });
  if (location.hash === '#tour' && !IS_PREVIEW) {
    try { history.replaceState(null, '', location.pathname + location.search); } catch (e) {}
    setTimeout(startTour, 700);
  }
})();
