/* ══════════════════════════════════════════════════════════════════════
   ENGINEER'S SKETCHBOOK - case-study renderer
   Consumes window.CASE_STUDY when it has `layout: "sketchbook"` and renders
   the component kit (see assets/sketchbook.css) into #sb-root.

   Data shape (see data/opex.js for a full example):
     sheets: [ { type:'titleBlock', ... }, { label, nav, heading, text?, blocks:[...] }, ... ]
   Block types: dimension, fieldNote, reenactment, methods, findings, turn,
                beforeAfter, figures, decisions, results, reflection.
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var D = window.CASE_STUDY;
  if (!D || D.layout !== 'sketchbook') return;
  var root = document.getElementById('sb-root') || document.getElementById('cs-root');
  if (!root) return;

  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var raf = window.requestAnimationFrame.bind(window);

  /* ─── helpers ──────────────────────────────────────────────────────── */
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&(?!#?[a-zA-Z0-9]+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }
  var CIRCLE_SVG = '<svg class="sb-circle-svg" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
    '<path class="sb-draw" pathLength="1" d="M9 21 C 6 5, 90 0, 96 16 C 102 34, 18 40, 5 25"/></svg>';
  /* Colour keys: one table (D.colorKeys) feeds the legend, the callout swatches and any [key:id] in text. */
  var KEYS = {};
  ((D.colorKeys && D.colorKeys.groups) || []).forEach(function (g) { g.items.forEach(function (it) { KEYS[it.id] = it; }); });
  function keyChip(id, bare) {
    var k = KEYS[id]; if (!k) return '';
    return '<span class="sb-key sb-hue--' + (k.hue || k.id) + '"><i aria-hidden="true"></i>' + (bare ? '' : esc(k.label)) + '</span>';
  }
  /* **bold**, ~~struck~~, {{red-pen circle}}, [key:id] */
  function rich(s) {
    return esc(s)
      .replace(/\[([^\]\[]+)\]\(([^)\s]+)\)/g, '<a class="sb-link" href="$2">$1</a>')
      .replace(/\[\^(\d+)\]/g, function (m, n) { return '<sup class="sb-sup"><a href="#src-' + (curSheet ? 's' + curSheet + '-' : '') + n + '" aria-label="Source ' + n + '">' + n + '</a></sup>'; })
      .replace(/\[key:([a-z]+)\]/g, function (m, id) { return keyChip(id); })
      .replace(/\{\{(.+?)\}\}/g, '<span class="sb-circle" data-draw>$1' + CIRCLE_SVG + '</span>')
      .replace(/~~(.+?)~~/g, '<s class="sb-strike">$1</s>')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
  }
  function plain(s) {
    return String(s == null ? '' : s).replace(/\[\^\d+\]/g, '').replace(/\[key:([a-z]+)\]/g, function (m, id) { return KEYS[id] ? KEYS[id].label : ''; }).replace(/\{\{|\}\}|\*\*|~~/g, '');
  }
  function crops() {
    return '<span class="sb-crop sb-crop--tl"></span><span class="sb-crop sb-crop--tr"></span>' +
           '<span class="sb-crop sb-crop--bl"></span><span class="sb-crop sb-crop--br"></span>';
  }
  function sheetLabel(n, text) { return '<p class="sb-label">Sheet ' + pad(n) + ' \u2014 ' + esc(text) + '</p>'; }

  /* ═══ 2 · DimensionStat ═════════════════════════════════════════════ */
  function dimension(d) {
    if (d.variant === 'plain') {
      return '<div class="sb-stat"><span class="sb-num">' + esc(d.value) + '</span>' +
        (d.label ? '<span class="sb-stat-label">' + rich(d.label) + '</span>' : '') +
        (d.sub ? '<span class="sb-stat-sub">' + rich(d.sub) + '</span>' : '') + '</div>';
    }
    var a = d.from, b = d.to;
    function row(kind, v) {
      return '<div class="sb-dim-row sb-dim-row--' + kind + '">' +
        '<svg class="sb-dim-svg" aria-hidden="true" focusable="false"><path class="sb-draw" pathLength="1" d=""/></svg>' +
        '<span class="sb-dim-label"><span class="sb-num">' + esc(v.value) + '</span><span class="sb-dim-unit">' + esc(v.unit) + '</span></span></div>';
    }
    return '<figure class="sb-dim" data-draw data-from="' + a.amount + '" data-to="' + b.amount + '" aria-label="' +
      esc(a.value + ' ' + a.unit + ' down to ' + b.value + ' ' + b.unit + ', drawn to scale') + '">' +
      row('long', a) + row('short', b) +
      (d.caption ? '<figcaption class="sb-dim-cap">' + esc(d.caption) + '</figcaption>' : '') + '</figure>';
  }

  /* Draw the SVG dimension lines to scale at the row's real pixel width. */
  function drawDims(scope) {
    var figs = (scope || document).querySelectorAll('.sb-dim');
    function layout(fig) {
      var rows = fig.querySelectorAll('.sb-dim-row');
      if (rows.length < 2) return;
      var W = Math.floor(rows[0].getBoundingClientRect().width);
      if (!W) return;
      var ratio = (+fig.getAttribute('data-to')) / (+fig.getAttribute('data-from'));
      var H = 28, y = 14;
      function setSvg(row, d) {
        var svg = row.querySelector('svg');
        svg.setAttribute('width', W); svg.setAttribute('height', H); svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        row.querySelector('path').setAttribute('d', d);
      }
      var lw = W - 1;                                    // long line spans the whole row
      var lab0 = rows[0].querySelector('.sb-dim-label');
      var gap = Math.min(W - 60, Math.ceil(lab0.getBoundingClientRect().width) + 28);
      var gl = Math.floor((W - gap) / 2), gr = W - gl;   // the line breaks around its label, like a real dimension
      setSvg(rows[0],
        'M0.5 2V26M' + (W - 0.5) + ' 2V26M0.5 ' + y + 'H' + gl + 'M' + gr + ' ' + y + 'H' + (W - 0.5) +
        'M7 ' + (y - 4) + 'L0.5 ' + y + 'L7 ' + (y + 4) + 'M' + (W - 7) + ' ' + (y - 4) + 'L' + (W - 0.5) + ' ' + y + 'L' + (W - 7) + ' ' + (y + 4));
      // the short line is the same scale: its length is ratio x the long line
      var pad0 = 14, sw = Math.max(2, lw * ratio), x0 = pad0 + 0.5, x1 = x0 + sw, d2;
      var outside = sw < 30;
      if (outside) {
        d2 = 'M' + x0 + ' 2V26M' + x1 + ' 2V26' +
             'M' + (x0 - 14) + ' ' + y + 'H' + x0 + 'M' + x1 + ' ' + y + 'H' + (x1 + 14) +
             'M' + (x0 - 7) + ' ' + (y - 4) + 'L' + x0 + ' ' + y + 'L' + (x0 - 7) + ' ' + (y + 4) +
             'M' + (x1 + 7) + ' ' + (y - 4) + 'L' + x1 + ' ' + y + 'L' + (x1 + 7) + ' ' + (y + 4);
      } else {
        d2 = 'M' + x0 + ' 2V26M' + x1 + ' 2V26M' + x0 + ' ' + y + 'H' + x1 +
             'M' + (x0 + 7) + ' ' + (y - 4) + 'L' + x0 + ' ' + y + 'L' + (x0 + 7) + ' ' + (y + 4) +
             'M' + (x1 - 7) + ' ' + (y - 4) + 'L' + x1 + ' ' + y + 'L' + (x1 - 7) + ' ' + (y + 4);
      }
      setSvg(rows[1], d2);
      var lab = rows[1].querySelector('.sb-dim-label');
      lab.style.left = (x1 + (outside ? 14 : 0) + 16) + 'px';
    }
    function start(fig) {
      layout(fig);
      if ('ResizeObserver' in window) {
        var last = 0;
        new ResizeObserver(function () {
          var w = fig.getBoundingClientRect().width;
          if (Math.abs(w - last) < 1) return; last = w; raf(function () { layout(fig); });
        }).observe(fig);
      } else { window.addEventListener('resize', function () { layout(fig); }); }
    }
    /* Measure only when a figure is near the viewport: forcing layout for every sheet as it streams in is the costly part. */
    if (!('IntersectionObserver' in window)) { figs.forEach(start); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); start(e.target); } });
    }, { rootMargin: '400px 0px' });
    figs.forEach(function (f) { io.observe(f); });
  }
  /* ═══ 4 · AnnotatedFigure ═══════════════════════════════════════════ */
  var DIRS = { n: [0, -1], ne: [0.7071, -0.7071], e: [1, 0], se: [0.7071, 0.7071], s: [0, 1], sw: [-0.7071, 0.7071], w: [-1, 0], nw: [-0.7071, -0.7071] };
  function callout(c, n, id) {
    var v = DIRS[c.dir || 'ne'] || DIRS.ne, L = c.len || 34;
    var dx = Math.round(v[0] * L), dy = Math.round(v[1] * L);
    return '<div class="sb-co" style="left:' + c.x + '%;top:' + c.y + '%" data-n="' + n + '">' +
      '<span class="sb-anchor"></span>' +
      '<svg class="sb-leader" width="1" height="1" aria-hidden="true" focusable="false"><path class="sb-draw" pathLength="1" d="M0 0L' + dx + ' ' + dy + '"/></svg>' +
      /* title = native browser tooltip on hover, with the same text as the numbered note below the figure */
      '<button type="button" class="sb-co-btn" style="left:' + dx + 'px;top:' + dy + 'px" aria-describedby="' + id + '-n' + n +
        '" aria-label="Callout ' + n + ': ' + esc(plain(c.label)) + '" title="' + n + '. ' + esc(plain(c.label)) + '">' + n + '</button></div>';
  }
  /* Underlines drawn over the Vendor / Owner names so they read as links (the screenshot has them as plain text). */
  function linkOverlay(l) {
    var lines = '';
    l.rows.forEach(function (y) { l.cols.forEach(function (c) { lines += '<line x1="' + c.x + '" y1="' + (y + 0.9) + '" x2="' + (c.x + c.w) + '" y2="' + (y + 0.9) + '"/>'; }); });
    return '<svg class="sb-ul" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">' + lines + '</svg>';
  }
  function legend() {
    var groups = (D.colorKeys && D.colorKeys.groups) || [];
    return '<div class="sb-legend" role="group" aria-label="Colour keys">' + groups.map(function (g) {
      return '<span class="sb-legend-group"><span class="sb-legend-title">' + esc(g.label) + '</span>' + g.items.map(function (it) {
        return '<span class="sb-key sb-hue--' + (it.hue || it.id) + '"><i aria-hidden="true"></i>' + esc(it.label) + (it.name ? '<span class="sb-key-eq"> = ' + esc(it.name) + '</span>' : '') + '</span>';
      }).join('') + '</span>';
    }).join('') + '</div>';
  }
  var figSeq = 0;
  var curSheet = 0;
  /* HTML table drawn in place of a screenshot (sharp at any size). f.table = { caption, cols:[...], rows:[[...]], colors:{colIndex:{value:hue}}, chev:true, link:colIndex }.
     Callouts still use x / y as a percentage of the frame. */
  function htmlTable(tb) {
    var head = '<thead><tr>' + (tb.chev ? '<th class="sbt-chev" aria-hidden="true"></th>' : '') + tb.cols.map(function (c) { return '<th scope="col">' + esc(c) + '</th>'; }).join('') + '</tr></thead>';
    var body = '<tbody>' + tb.rows.map(function (r) {
      return '<tr>' + (tb.chev ? '<td class="sbt-chev" aria-hidden="true">\u203A</td>' : '') + r.map(function (v, i) {
        var hue = tb.colors && tb.colors[i] && tb.colors[i][v];
        var inner = tb.link === i ? '<span class="sbt-link">' + esc(v) + '</span>' : esc(v);
        return '<td' + (hue ? ' class="sbt-hue sbt-hue--' + hue + '"' : '') + '>' + inner + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody>';
    return '<div class="sbt-wrap"><table class="sbt"><caption class="sb-sr">' + esc(tb.caption) + '</caption>' + head + body + '</table></div>';
  }
  function figure(f, opts) {
    opts = opts || {};
    var w = f.img.w, h = f.img.h;
    var id = 'fig-' + (f.id ? String(f.id).replace(/[^0-9a-z]+/gi, '-') : 'x' + (++figSeq));
    var cos = (f.callouts || []).map(function (c, i) { return callout(c, i + 1, id); }).join('');
    var notes = (f.callouts || []).map(function (c, i) {
      return '<li id="' + id + '-n' + (i + 1) + '" data-n="' + (i + 1) + '"><span class="sb-notes-n">' + (i + 1) + '</span><span>' + (c.key ? keyChip(c.key, true) + ' ' : '') + rich(c.label) + '</span></li>';
    }).join('');
    var hero = opts.hero;
    var frameAttrs = hero
      ? ' tabindex="0" role="group" aria-label="Animated preview. Hover or focus to play." data-hero' + (f.fineOnly ? ' data-fine' : '') + ' data-poster="' + esc(f.img.src) + '" data-loop="' + esc(f.loop) + '"'
      : '';
    return '<figure class="sb-fig" id="' + id + '">' +
      '<div class="sb-fig-frame' + (hero ? ' sb-hero-frame' : '') + '" data-draw style="--w:' + (f.maxw || w) + '"' + frameAttrs + '>' + crops() +
        (f.zoom ? '<button type="button" class="sb-zoom" data-zoom="' + esc(f.zoom) + '" data-alt="' + esc(f.img.alt) + '" aria-label="Enlarge Fig. ' + esc(f.id) + ' (opens a viewer)">' : '') +
        (f.table ? htmlTable(f.table) : '<img src="' + esc(f.img.src) + '" alt="' + esc(f.img.alt) + '" width="' + w + '" height="' + h + '" ' +
          'loading="lazy" decoding="async"' + '>') + (f.zoom ? '<span class="sb-zoom-tag" aria-hidden="true">Enlarge</span></button>' : '') +
        (f.links ? linkOverlay(f.links) : '') + cos + '</div>' +
      (f.legend ? legend() : '') +
      '<figcaption>' + (f.id ? '<span class="sb-figno">Fig. ' + esc(f.id) + '</span> \u2014 ' : '') + esc(f.title) + (hero && !reduce ? ' <span class="sb-hint' + (f.fineOnly ? ' sb-hint--fine' : '') + '">Hover or focus to play</span>' : '') + '</figcaption>' +
      (f.text ? '<p class="sb-fig-text">' + rich(f.text) + '</p>' : '') +
      (f.downloads ? '<ul class="sb-dl" aria-label="Downloads">' + f.downloads.map(function (d) { return '<li><a href="' + esc(d.href) + '" download>' + esc(d.label) + '</a></li>'; }).join('') + '</ul>' : '') +
      (notes ? '<ol class="sb-notes" aria-label="Callouts for Fig. ' + esc(f.id) + '">' + notes + '</ol>' : '') +
    '</figure>';
  }

  /* ═══ 5 · BeforeAfter ═══════════════════════════════════════════════ */
  function beforeAfter(b) {
    function img(side) {
      var m = b[side];
      return '<img src="' + esc(m.poster) + '" data-loop="' + esc(m.loop) + '" alt="' + esc(m.alt) + '" width="' + m.w + '" height="' + m.h + '" loading="lazy" decoding="async">';
    }
    return '<figure class="sb-ba" id="fig-' + String(b.id).replace(/[^0-9a-z]+/gi, '-') + '">' +
      '<div class="sb-ba-frame" data-ba role="group" aria-label="Before and after comparison">' + crops() +
        '<span class="sb-ba-pane sb-ba-after">' + img('after') + '</span>' +
        '<span class="sb-ba-pane sb-ba-before">' + img('before') + '</span>' +
        '<span class="sb-ba-tag sb-ba-tag--before">' + esc(b.beforeLabel || 'Before') + '</span>' +
        '<span class="sb-ba-tag sb-ba-tag--after">' + esc(b.afterLabel || 'After') + '</span>' +
        '<div class="sb-ba-handle" role="slider" tabindex="0" aria-label="Drag, or use the arrow keys, to compare before and after" ' +
          'aria-valuemin="0" aria-valuemax="100" aria-valuenow="50" aria-valuetext="50% before"><span class="sb-ba-knob" aria-hidden="true">\u25C2\u25B8</span></div>' +
      '</div>' +
      '<figcaption><span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' + esc(b.caption) + '</figcaption></figure>';
  }
  function initBeforeAfter(scope) {
    (scope || document).querySelectorAll('.sb-ba').forEach(function (fig) {
      var frame = fig.querySelector('.sb-ba-frame'), handle = fig.querySelector('.sb-ba-handle');
      var pos = 50, dragging = false;
      function set(p) {
        pos = Math.max(0, Math.min(100, p));
        fig.style.setProperty('--p', pos + '%');
        handle.setAttribute('aria-valuenow', Math.round(pos));
        handle.setAttribute('aria-valuetext', Math.round(pos) + '% before');
      }
      function fromX(x) { var r = frame.getBoundingClientRect(); return ((x - r.left) / r.width) * 100; }
      /* mouse: the cursor position sets the reveal (as before); touch/pen: drag */
      frame.addEventListener('pointerdown', function (e) {
        if (e.pointerType === 'mouse' && e.button !== 0) return;
        dragging = true; try { frame.setPointerCapture(e.pointerId); } catch (x) {}
        set(fromX(e.clientX));
      });
      frame.addEventListener('pointermove', function (e) { if (dragging || e.pointerType === 'mouse') set(fromX(e.clientX)); });
      ['pointerup', 'pointercancel'].forEach(function (t) { frame.addEventListener(t, function () { dragging = false; }); });
      handle.addEventListener('keydown', function (e) {
        var k = e.key, step = e.shiftKey ? 20 : 5;
        if (k === 'ArrowLeft' || k === 'ArrowDown') set(pos - step);
        else if (k === 'ArrowRight' || k === 'ArrowUp') set(pos + step);
        else if (k === 'PageDown') set(pos - 20); else if (k === 'PageUp') set(pos + 20);
        else if (k === 'Home') set(0); else if (k === 'End') set(100);
        else return;
        e.preventDefault();
      });
      set(50);
    });
  }

  /* Static posters first; the animated loops load only when near the viewport. */
  function swapImg(img, src) {
    if (!src || img.getAttribute('src') === src) return;
    img.dataset.want = src;
    var im = new Image();
    im.onload = function () { if (img.dataset.want === src) img.src = src; };
    im.src = src;
  }
  function initLoops(scope) {
    if (reduce) return;
    scope = scope || document;
    var imgs = scope.querySelectorAll('.sb-ba img[data-loop]');
    if (!imgs.length) return;
    function go(host) { host.querySelectorAll('img[data-loop]').forEach(function (i) { swapImg(i, i.getAttribute('data-loop')); }); }
    if (!('IntersectionObserver' in window)) { imgs.forEach(function (i) { swapImg(i, i.getAttribute('data-loop')); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { go(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '300px 0px' });
    scope.querySelectorAll('.sb-ba').forEach(function (f) { io.observe(f); });
  }
  function initHero(scope) {
    (scope || document).querySelectorAll('[data-hero]').forEach(function (frame) {
      if (reduce) return;
      if (frame.hasAttribute('data-fine') && !window.matchMedia('(hover: hover) and (pointer: fine)').matches) { frame.removeAttribute('tabindex'); frame.removeAttribute('role'); frame.removeAttribute('aria-label'); return; }
      var img = frame.querySelector('img'), loop = frame.getAttribute('data-loop'), poster = frame.getAttribute('data-poster');
      function play() { swapImg(img, loop); }
      function stop() { img.dataset.want = poster; img.src = poster; }
      frame.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') play(); });
      frame.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') stop(); });
      frame.addEventListener('focus', play);
      frame.addEventListener('blur', stop);
      frame.addEventListener('click', function (e) { if (e.pointerType !== 'mouse' && e.detail !== 0) { img.getAttribute('src') === loop ? stop() : play(); } });
    });
  }

  /* ═══ 6 · Reenactment (ported from the legacyFlow renderer + engine) ═ */
  var FLOWS = [];
  function reenactment(f) {
    FLOWS.push(f);
    return '<div class="sb-lf sb-lf--pending" data-lf data-flow="' + (FLOWS.length - 1) + '" data-beats="' + f.beats.length + '" data-target="' + esc(f.targetId || '') + '" data-latency="' + (f.latencySeconds || 30) + '"></div>';
  }
  function reenactInner(f) {
    var n = f.beats.length, target = f.targetId || '';
    var idHtml = (f.ids || '').split(';').filter(Boolean).map(function (id) {
      var t = id.trim();
      return '<span class="lf-id' + (t === target ? ' lf-id--target' : '') + '">' + esc(t) + '</span><span class="lf-sep">;</span>';
    }).join('');
    var chev = '<span class="lf-chev">\u203A</span>';
    var tree =
      '<div class="lf-tree"><div class="lf-panel-lbl">Insertable objects</div>' +
        '<div class="lf-tree-row lf-tree-root" data-drill="0">' + chev + '24 Total Compensation</div>' +
        '<div class="lf-tree-row lf-drillrow" data-drill="1" style="--d:1">' + chev + 'organization</div>' +
        '<div class="lf-tree-row lf-drillrow" data-drill="2" style="--d:2">' + chev + 'organization</div>' +
        '<div class="lf-tree-row lf-drillrow lf-tree-folder-100" data-drill="3" style="--d:3">' + chev + '100</div>' +
        '<div class="lf-tree-row lf-drillrow lf-tree-hit" data-drill="4" style="--d:4">101</div>' +
        '<div class="lf-tree-row lf-drillrow" data-drill="4" style="--d:4">102</div>' +
        '<div class="lf-tree-row lf-drillrow" data-drill="4" style="--d:4">103</div>' +
        '<div class="lf-tree-row lf-drillrow" data-drill="3" style="--d:3">200</div>' +
        '<div class="lf-tree-row lf-drillrow" data-drill="3" style="--d:3">300</div>' +
        '<div class="lf-tree-row lf-drillrow" data-drill="1" style="--d:1">Currency</div>' +
        '<div class="lf-tree-row lf-drillrow" data-drill="1" style="--d:1">EmployeeList</div>' +
        '<div class="lf-tree-row lf-drillrow" data-drill="1" style="--d:1">Month</div>' +
      '</div>';
    var grid =
      '<div class="lf-grid">' +
        '<div class="lf-grid-search"><span class="lf-grid-search-lbl">Search value</span>' +
          '<span class="lf-grid-search-box"><span class="lf-typed"></span><span class="lf-caret2"></span></span><span class="lf-run">Run</span></div>' +
        '<div class="lf-grid-body">' +
          '<div class="lf-spinner"><span></span></div>' +
          '<div class="lf-latency">Retrieving\u2026 <b class="lf-timer">0.0</b> s</div>' +
          '<table class="lf-table"><thead><tr><th>YTD salary &amp; bonus</th><th>Jan</th><th>Feb</th><th>Mar</th></tr></thead><tbody>' +
            '<tr><td>101</td><td>46,072</td><td>90,142</td><td>136,042</td></tr>' +
            '<tr><td>102</td><td>37,061</td><td>74,121</td><td>111,082</td></tr>' +
            '<tr><td>103</td><td>50,712</td><td>101,424</td><td>151,136</td></tr>' +
          '</tbody></table></div></div>';
    var budget =
      '<div class="lf-app lf-app--budget">' +
        '<div class="lf-top"><b>Budget Planner</b><span>username</span></div>' +
        '<div class="lf-bp-main">' +
          '<div class="lf-tabsrow"><span>Reports</span><span class="on">Inputs</span><span>Results</span></div>' +
          '<div class="lf-bp-table">' +
            '<div class="lf-bp-tr lf-bp-th"><span>From</span><span>To</span><span>Code</span><span>ID</span><span>Owner</span><span>Type</span></div>' +
            '<div class="lf-bp-tr"><span>GRD-001</span><span>GRD-001</span><span>544</span><span>1000;103\u2026</span><span>John</span><span>To Product</span></div>' +
            '<div class="lf-bp-tr"><span>GRD-001</span><span>GRD-001</span><span>544</span><span>1171;117\u2026</span><span>John</span><span>To Product</span></div>' +
            '<div class="lf-bp-tr"><span>GRD-002</span><span>GRD-002</span><span>545</span><span>1288;131\u2026</span><span>Rob</span><span>To Product</span></div>' +
            '<div class="lf-bp-tr"><span>GRD-003</span><span>GRD-003</span><span>546</span><span>1305;142\u2026</span><span>John</span><span>To Region</span></div>' +
            '<div class="lf-bp-tr"><span>GRD-004</span><span>GRD-004</span><span>547</span><span>1410;151\u2026</span><span>Rob</span><span>To Product</span></div>' +
          '</div>' +
          '<div class="lf-bp-popover"><div class="lf-bp-pop-hd"><span>Particular values with changes</span><span class="lf-copied">Copied</span></div>' +
            '<div class="lf-ids">' + idHtml + '</div></div>' +
        '</div></div>';
    var cognos =
      '<div class="lf-app lf-app--cognos">' +
        '<div class="lf-menubar"><span>File</span><span>Edit</span><span>View</span><span>Settings</span><span>Run</span><span>Help</span></div>' +
        '<div class="lf-workspace">' + tree + grid + '</div></div>';
    var tabs = '';
    for (var i = 0; i < (f.tabs || 4); i++) tabs += '<div class="lf-tab"><span class="lf-tab-dot"></span>Query studio ' + (i + 1) + '<span class="lf-tab-spin"></span></div>';
    var caps = f.beats.map(function (b, i) { return '<p class="lf-caption" data-beat="' + i + '">' + rich(b.caption) + '</p>'; }).join('');
    return '<div class="lf-controls"><button type="button" class="lf-btn" data-lf-act="toggle" aria-pressed="false">Pause</button>' +
        '<button type="button" class="lf-btn" data-lf-act="prev">\u2190 Prev</button><button type="button" class="lf-btn" data-lf-act="next">Next \u2192</button>' +
        '<span class="lf-beatno" data-lf-beatno aria-hidden="true">Beat 1 / ' + n + '</span></div>' +
      '<div class="lf-stage">' +
        '<div class="lf-cursor" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 3l14 8-6 1.5L15 20l-3 1-2.5-7L5 17z"/></svg><span class="lf-cursor-tag"></span></div>' +
        '<div class="lf-screen" role="img" aria-label="A recreation of the legacy workflow: a Budget Planner screen listing four-digit cost pool IDs, and a Cognos query studio where each ID is pasted in and searched.">' +
          '<div class="lf-screen-bar"><span class="lf-screen-title"></span></div>' +
          '<div class="lf-screen-view" aria-hidden="true"><div class="lf-tabs">' + tabs + '</div>' + budget + cognos + '</div>' +
        '</div>' +
        '<div class="lf-load"><span class="lf-load-num">\u00d7' + (f.retrievalsPerCycle || 1000) + '</span> retrievals every cycle</div>' +
      '</div>' +
      '<div class="lf-captions" aria-live="polite">' + caps + '</div>';
  }

  function initReenactments(scope) {
    (scope || document).querySelectorAll('[data-lf]').forEach(function (placeholder) {
      function hydrate() {
        if (!placeholder.classList.contains('sb-lf--pending')) return;
        placeholder.innerHTML = reenactInner(FLOWS[+placeholder.getAttribute('data-flow')]);
        placeholder.classList.remove('sb-lf--pending');
        startReenact(placeholder);
      }
      if (reduce || !('IntersectionObserver' in window)) { hydrate(); return; }
      var pre = new IntersectionObserver(function (es) {
        if (es[0].isIntersecting) { pre.disconnect(); hydrate(); }
      }, { rootMargin: '700px 0px' });
      pre.observe(placeholder);
    });
  }
  function startReenact(sec) {
    {
      var n = +sec.getAttribute('data-beats') || 5;
      var target = sec.getAttribute('data-target') || '';
      var latency = +sec.getAttribute('data-latency') || 30;
      var typed = sec.querySelector('.lf-typed'), timer = sec.querySelector('.lf-timer');
      var title = sec.querySelector('.lf-screen-title'), beatNo = sec.querySelector('[data-lf-beatno]');
      var toggleBtn = sec.querySelector('[data-lf-act="toggle"]');

      function moveCursor(sel, tag) {
        var cursor = sec.querySelector('.lf-cursor'), stage = sec.querySelector('.lf-stage');
        var el = sel && sec.querySelector(sel);
        if (!cursor || !stage) return;
        if (!el) { cursor.style.opacity = '0'; return; }
        var sr = stage.getBoundingClientRect(), er = el.getBoundingClientRect();
        cursor.style.opacity = '1';
        cursor.style.transform = 'translate(' + ((er.left - sr.left) + Math.min(er.width * 0.5, 40)) + 'px,' + ((er.top - sr.top) + Math.min(er.height * 0.5, 16)) + 'px)';
        cursor.querySelector('.lf-cursor-tag').textContent = tag || '';
      }
      var shown = 0;                                   // the beat currently on screen
      function paint(beat, sub) {
        shown = beat;
        for (var i = 0; i < n; i++) sec.classList.toggle('lf-b' + i, i === beat);
        sec.classList.toggle('lf-copied-on', beat >= 1);
        sec.classList.toggle('lf-searching', beat >= 2);
        sec.classList.toggle('lf-tabs-on', beat >= 3);
        sec.classList.toggle('lf-load-on', beat >= 4);
        var onCognos = beat >= 2;
        sec.classList.toggle('lf-on-cognos', onCognos);
        sec.classList.toggle('lf-on-budget', !onCognos);
        if (title) title.textContent = onCognos ? 'IBM Cognos query studio \u2014 CostPool lookup' : 'Budget Planner \u2014 Sample Sim 1';
        if (typed) typed.textContent = target.slice(0, beat < 1 ? 0 : beat === 1 ? Math.round(sub * target.length) : target.length);
        if (timer) timer.textContent = (beat < 2 ? 0 : beat === 2 ? sub * latency : latency).toFixed(1);
        var maxDrill = beat < 4 ? 1 : 1 + Math.min(3, Math.floor(sub * 3 + 0.001) + 1);
        sec.querySelectorAll('.lf-drillrow').forEach(function (row) { row.classList.toggle('lf-drill-in', (+row.getAttribute('data-drill') || 0) <= maxDrill); });
        sec.classList.toggle('lf-drilling', beat >= 4);
        var sel, tag;
        if (beat === 0) { sel = '.lf-ids'; tag = 'scanning'; }
        else if (beat === 1) { sel = '.lf-id--target'; tag = 'copy'; }
        else if (beat === 2) { sel = sub < 0.6 ? '.lf-grid-search-box' : '.lf-run'; tag = sub < 0.6 ? 'paste' : 'run'; }
        else if (beat === 3) { sel = '.lf-tab'; tag = 'switch tabs'; }
        else { sel = maxDrill >= 4 ? '.lf-tree-hit' : '.lf-tree-folder-100'; tag = 'drill down'; }
        moveCursor(sel, tag);
        if (beatNo) beatNo.textContent = 'Beat ' + (beat + 1) + ' / ' + n;
      }

      /* Reduced motion: no playback, show the whole workflow at once. */
      if (reduce) { sec.classList.add('lf-static'); paint(n - 1, 1); return; }

      var dwell = [1600, 1400, 2600, 1800, 2400];
      var beat = 0, t0 = 0, playing = false, frameId = 0, userPaused = false, visible = false;
      function frame(ts) {
        if (!t0) t0 = ts;
        var sp = Math.min((ts - t0) / (dwell[beat] || 1800), 1);
        paint(beat, sp);
        if (sp >= 1) { beat++; t0 = ts; if (beat >= n) { beat = 0; t0 = ts + 900; } }
        if (playing) frameId = raf(frame);
      }
      function play() { if (playing) return; playing = true; t0 = 0; frameId = raf(frame); if (toggleBtn) { toggleBtn.textContent = 'Pause'; toggleBtn.setAttribute('aria-pressed', 'false'); } }
      function stop() { playing = false; if (frameId) cancelAnimationFrame(frameId); }
      function showBeat(b) { beat = (b + n) % n; stop(); paint(beat, 1); if (toggleBtn) { toggleBtn.textContent = 'Play'; toggleBtn.setAttribute('aria-pressed', 'true'); } userPaused = true; }
      paint(0, 0);
      sec.addEventListener('click', function (e) {
        var b = e.target.closest('[data-lf-act]'); if (!b) return;
        var act = b.getAttribute('data-lf-act');
        if (act === 'toggle') { if (playing) { userPaused = true; stop(); toggleBtn.textContent = 'Play'; toggleBtn.setAttribute('aria-pressed', 'true'); } else { userPaused = false; if (visible) play(); } }
        else if (act === 'next') showBeat(shown + 1);
        else if (act === 'prev') showBeat(shown - 1);
      });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es) {
          es.forEach(function (e) { visible = e.isIntersecting; if (visible && !userPaused) play(); else stop(); });
        }, { threshold: 0.35 }).observe(sec);
      } else { visible = true; play(); }
    }
  }

  /* ═══ Sheet blocks ══════════════════════════════════════════════════ */
  function fieldNote(f) {
    return '<blockquote class="sb-note"><p>' + (f.bare ? '' : '\u201C') + rich(f.text) + (f.bare ? '' : '\u201D') + '</p><p class="sb-note-cite">\u2014 ' + esc(f.cite) + '</p></blockquote>';
  }
  function methods(m) {
    return '<div class="sb-methods' + (m.length === 2 ? ' sb-methods--2' : '') + '" role="list">' + m.map(function (x, i) {
      return '<div class="sb-method" role="listitem"><span class="sb-mono">' + (x.tag ? esc(x.tag) : 'Method ' + pad(i + 1)) + '</span><h3>' + esc(x.title) + '</h3><p>' + rich(x.body) + '</p></div>';
    }).join('') + '</div>';
  }
  function findings(list) {
    return '<ol class="sb-findings">' + list.map(function (x, i) {
      return '<li class="sb-finding' + (x.pending ? ' sb-finding--pending' : '') + '"' + (x.id ? ' id="' + esc(x.id) + '"' : '') + '><span class="sb-num" aria-hidden="true">' + (i + 1) + '</span><div><h3>' + esc(x.title) + '</h3>' + (x.body ? '<p>' + rich(x.body) + '</p>' : '') +
        (x.answers ? '<p class="sb-answers"><span class="sb-mono">Answers</span> ' + rich(x.answers) + '</p>' : '') +
        (x.answeredBy ? '<p class="sb-answers"><span class="sb-mono">Answered by</span> ' + rich(x.answeredBy) + '</p>' : '') + '</div></li>';
    }).join('') + '</ol>';
  }
  var ACCORDION_SKETCH =
    '<svg viewBox="0 0 280 118" role="img" aria-label="Sketch of an accordion row opening to show its data" focusable="false">' +
      '<g class="ln"><rect x="1" y="1" width="278" height="26"/><rect x="1" y="27" width="278" height="26"/><rect x="1" y="53" width="278" height="26"/><rect x="1" y="79" width="278" height="26"/></g>' +
      '<g class="rd"><path d="M12 11l5 4-5 4"/><path d="M12 63l6 4 6-4" transform="translate(0 0)"/></g>' +
      '<g class="ln"><path d="M12 37l5 4-5 4"/><path d="M12 89l5 4-5 4"/><path d="M40 14h90M40 40h70M40 92h110"/></g>' +
      '<g class="rd"><path d="M40 66h120M40 72h90" stroke-dasharray="4 3"/></g>' +
    '</svg>';
  function turn(t) {
    return '<div class="sb-turn">' +
      '<div class="sb-turn-card sb-turn-card--no"><span class="sb-mono">' + esc(t.asked.label) + '</span><h3>' + rich(t.asked.text) + '</h3>' + (t.asked.note ? '<p>' + rich(t.asked.note) + '</p>' : '') + '</div>' +
      '<div class="sb-turn-arrow" aria-hidden="true"><svg width="36" height="20" viewBox="0 0 36 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M0 10h32M24 3l8 7-8 7"/></svg></div>' +
      '<div class="sb-turn-card"><span class="sb-mono">' + esc(t.needed.label) + '</span><h3>' + rich(t.needed.text) + '</h3><p>' + rich(t.needed.because) + '</p><div class="sb-turn-sketch">' + ACCORDION_SKETCH + '</div></div>' +
    '</div><p class="sb-bottomline">' + rich(t.bottom) + '</p>';
  }
  function decisions(list) {
    return '<div class="sb-decisions">' + list.map(function (d, i) {
      return '<article class="sb-decision" aria-label="Decision ' + (i + 1) + ': ' + esc(d.title) + '">' +
        '<span class="sb-decision-no">Decision ' + pad(i + 1) + '</span><h3>' + esc(d.title) + '</h3>' +
        '<dl>' +
          '<div class="sb-row sb-row--chose"><dt>Chose</dt><dd>' + rich(d.chose) + '</dd></div>' +
          '<div class="sb-row sb-row--instead"><dt>Instead of</dt><dd><s class="sb-strike">' + esc(d.insteadOf) + '</s></dd></div>' +
          '<div class="sb-row"><dt>Because</dt><dd>' + rich(d.because) + '</dd></div>' +
        '</dl></article>';
    }).join('') + '</div>';
  }
  function results(list) {
    return '<div class="sb-results' + (list.length === 5 ? ' sb-results--5' : '') + '">' + list.map(function (r) {
      return '<div class="sb-result"><h3>' + esc(r.segment) + '</h3>' + (r.stat ? dimension({ variant: 'plain', value: r.stat }) : '') + '<p' + (r.stat ? '' : ' class="sb-result-line"') + '>' + rich(r.line) + '</p></div>';
    }).join('') + '</div>';
  }
  function reflection(r) {
    return (r.principle ? '<p class="sb-principle">' + rich(r.principle) + '</p>' : '') +
      (r.note ? '<p class="sb-label sb-sub">' + esc(r.note.label) + '</p><p class="sb-lede sb-measure">' + rich(r.note.text) + '</p>' : '') +
      (r.next ? '<p class="sb-label sb-sub">' + esc(r.nextLabel || 'Next') + '</p><ol class="sb-next-list">' + r.next.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ol>' : '') +
      (r.actions ? '<div class="sb-actions">' + r.actions.map(function (a) {
        return '<a class="sb-btn" href="' + esc(a.href) + '"' + (a.external ? ' target="_blank" rel="noopener"' : '') + (a.download ? ' download' : '') + '>' + esc(a.label) + (a.external ? '<span class="sb-sr"> (opens in a new tab)</span>' : '') + '<span aria-hidden="true"> ' + (a.download ? '\u2193' : (a.arrow || '\u2197')) + '</span></a>';
      }).join('') + '</div>' : '') +
      (r.nextSheet ? '<a class="sb-next" href="' + esc(r.nextSheet.href) + '"><span class="sb-mono">Next sheet \u2192</span><span class="sb-next-title">' + esc(r.nextSheet.label) + '</span></a>' : '');
  }
  /* ═══ Kit v2 · RevisionTable, SpecSheet, SectionDrawing, Gauge, SourcesStrip, SwatchRow ═══ */
  var LOCK_SVG = '<svg class="sb-ico" viewBox="0 0 16 16" width="14" height="14" aria-hidden="true" focusable="false"><rect x="3" y="7" width="10" height="7" rx="1"/><path d="M5 7V5a3 3 0 0 1 6 0v2"/></svg>';

  /* A · RevisionTable: REV / WAS / NOW / WHY. Rows stack as cards below 600px. */
  function revisions(b) {
    var rows = b.items.map(function (r, i) {
      var rev = r.rev || String.fromCharCode(65 + i);
      return '<tr><th scope="row" class="sb-rev-id"><span class="sb-rev-tag">REV</span> ' + esc(rev) + '</th>' +
        '<td data-l="Was"><span><s class="sb-strike">' + esc(r.was) + '</s></span></td>' +
        '<td data-l="Now"><span>' + rich(r.now) + '</span></td>' +
        '<td data-l="Why"><span>' + rich(r.why) + '</span></td></tr>';
    }).join('');
    return '<div class="sb-rev"><table class="sb-rev-table"><caption class="sb-sr">' + esc(b.caption || 'Revision table') + '</caption>' +
      '<thead><tr><th scope="col">Rev</th><th scope="col">Was</th><th scope="col">Now</th><th scope="col">Why</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
      (b.stat ? '<div class="sb-rev-stat">' + dimension(b.stat) + '</div>' : '');
  }

  /* B · SpecSheet: an SVG line drawing (red dimension / callout lines) plus a mono spec list. */
  function specSheet(b) {
    var id = 'fig-' + String(b.id).replace(/[^0-9a-z]+/gi, '-');
    return '<div class="sb-spec-host"><figure class="sb-spec" id="' + id + '"><div class="sb-spec-draw" data-draw>' + crops() +
      '<svg class="sb-spec-svg" viewBox="' + esc(b.viewBox) + '" role="img" aria-label="' + esc(b.alt) + '" focusable="false">' + b.svg + '</svg></div>' +
      '<dl class="sb-spec-list">' + b.specs.map(function (s) {
        return '<div class="sb-spec-row"><dt>' + esc(s.k) + '</dt><dd>' + rich(s.v) + '</dd></div>';
      }).join('') + '</dl>' +
      '<figcaption><span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' + esc(b.title) + '</figcaption></figure></div>';
  }

  /* C · SectionDrawing: stages cut away along one continuous line. */
  function sectionDrawing(b) {
    return '<figure class="sb-sd" data-draw><div class="sb-sd-track">' +
      '<span class="sb-sd-line" aria-hidden="true"></span><span class="sb-sd-tag">' + esc(b.through) + '</span>' +
      '<ol class="sb-sd-stages">' + b.stages.map(function (s, i) {
        return '<li class="sb-sd-stage"><span class="sb-sd-node" aria-hidden="true">' + (i + 1) + '</span>' +
          '<div class="sb-sd-cut" aria-hidden="true">' + s.layers.map(function (l) { return '<span class="sb-sd-layer">' + esc(l) + '</span>'; }).join('') + '</div>' +
          '<h3><span class="sb-sr">Stage ' + (i + 1) + ': </span>' + esc(s.name) + '</h3><p>' + rich(s.text) + '</p></li>';
      }).join('') + '</ol></div>' +
      '<figcaption>' + (b.id ? '<span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' : '') + esc(b.caption) + '</figcaption></figure>';
  }

  /* D · Gauge: a vertical thermometer with labelled marks, each tagged with its source. */
  function gauge(b) {
    var span = b.max - b.min, top = 0;
    function p(v) { return ((v - b.min) / span) * 100; }
    b.marks.forEach(function (m) { if (m.v > top) top = m.v; });
    var ticks = '';
    for (var v = b.min; v <= b.max; v += b.step || 5) ticks += '<span class="sb-gauge-t" style="bottom:' + p(v).toFixed(2) + '%"><i></i>' + v + '</span>';
    return '<figure class="sb-gauge"><div class="sb-gauge-body" role="group" aria-label="' + esc(b.title) + '">' +
      '<div class="sb-gauge-scale" aria-hidden="true">' + ticks +
        '<span class="sb-gauge-tube"><span class="sb-gauge-fill" style="--fp:' + (p(top) / 100).toFixed(3) + '"></span></span><span class="sb-gauge-bulb"></span></div>' +
      '<ul class="sb-gauge-marks">' + b.marks.map(function (m) {
        return '<li style="top:calc(' + (100 - p(m.v)).toFixed(2) + '% - 13px)"><span class="sb-gauge-rule" aria-hidden="true"></span>' +
          '<span class="sb-gauge-v">' + m.v + '\u00B0F</span>' +
          '<span class="sb-gauge-l">' + m.labels.map(function (l) { return '<span>' + esc(l) + '</span>'; }).join('') + '</span>' +
          '<span class="sb-src-tag">' + esc(m.src) + '</span></li>';
      }).join('') + '</ul></div>' +
      '<figcaption>' + (b.id ? '<span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' : '') + esc(b.caption) + '</figcaption></figure>';
  }

  /* E · SourcesStrip. A sheet strip has ids scoped to the sheet (src-s3-5) so the superscripts jump to the list on the same sheet;
     `all: true` renders the full list at the end of the page with the plain ids (src-5). */
  function sources(b) {
    var pre = b.all ? 'src-' : 'src-s' + curSheet + '-';
    return '<aside class="sb-sources" aria-label="' + esc(b.title || 'Sources') + '"><p class="sb-label">' + esc(b.title || 'Sources') + '</p><ol>' + b.items.map(function (s) {
      return '<li id="' + pre + s.n + '"><span class="sb-src-n">' + s.n + '</span><span>' + rich(s.text) +
        (s.url ? ' <a class="sb-ext" href="' + esc(s.url) + '" target="_blank" rel="noopener noreferrer">\u2197 external<span class="sb-sr"> (opens in a new tab)</span></a>' : '') + '</span></li>';
    }).join('') + '</ol></aside>';
  }
  /* F · SwatchRow (CMF) */
  function swatches(b) {
    return '<div class="sb-sw-wrap">' +
      (b.img ? figure({ id: b.id, title: b.caption, img: b.img, maxw: b.maxw }) : '') +
      '<ul class="sb-swatches" aria-label="' + esc(b.title) + '">' + b.items.map(function (s) {
        return '<li><span class="sb-sw" style="background:' + esc(s.color) + '"></span><span class="sb-sw-l">' + esc(s.label) + '</span>' + (s.hex ? '<span class="sb-sw-h">' + esc(s.hex) + '</span>' : '') + '</li>';
      }).join('') + '</ul>' + (b.note ? '<p class="sb-foot">' + esc(b.note) + '</p>' : '') + '</div>';
  }

  /* ─── generic blocks ─── */
  function pairs(b) {
    return '<div class="sb-pairs"><div class="sb-pairs-h" aria-hidden="true"><span>' + esc(b.fromLabel) + '</span><span></span><span>' + esc(b.toLabel) + '</span></div><ul>' +
      b.items.map(function (r) {
        return '<li class="sb-pair"><p class="sb-pair-from"><span class="sb-pair-k" aria-hidden="true">' + esc(b.fromLabel) + '</span><s class="sb-strike">' + esc(r.from) + '</s></p>' +
          '<span class="sb-pair-arrow" aria-hidden="true"><svg width="32" height="14" viewBox="0 0 32 14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M0 7h29M22 1l7 6-7 6"/></svg></span>' +
          '<p class="sb-pair-to"><span class="sb-pair-k" aria-hidden="true">' + esc(b.toLabel) + '</span>' + rich(r.to) + '</p></li>';
      }).join('') + '</ul></div>';
  }
  function cards(b) {
    return '<div class="sb-cards sb-cards--' + (b.cols || 1) + '">' + b.items.map(function (c) {
      var body = c.list ? '<ul>' + c.list.map(function (x) { return '<li>' + rich(x) + '</li>'; }).join('') + '</ul>' : '';
      return '<details class="sb-card"><summary><span class="sb-card-t">' + esc(c.title) + '</span><span class="sb-card-s">' + rich(c.summary) + '</span><span class="sb-card-x" aria-hidden="true"></span></summary>' +
        '<div class="sb-card-b">' + (c.body ? '<p>' + rich(c.body) + '</p>' : '') + body + '</div></details>';
    }).join('') + '</div>';
  }
  function columns(b) {
    return (b.title ? '<p class="sb-label sb-sub">' + esc(b.title) + '</p>' : '') + '<div class="sb-cols2">' + b.cols.map(function (c) {
      return '<div class="sb-col' + (c.locked ? ' sb-col--locked' : '') + '"><div class="sb-col-h"><h3>' + esc(c.name) + '</h3><span class="sb-badge">' + esc(c.badge) + '</span></div><ul>' +
        c.items.map(function (x) { return '<li>' + (c.locked ? LOCK_SVG : c.marker === 'dash' ? '<span class="sb-dashmark" aria-hidden="true"></span>' : '<span class="sb-tick" aria-hidden="true"></span>') + '<span>' + esc(x) + (c.locked ? '<span class="sb-sr"> (locked)</span>' : '') + '</span></li>'; }).join('') +
        '</ul>' + (c.note ? '<p class="sb-col-note">' + rich(c.note) + '</p>' : '') + '</div>';
    }).join('') + '</div>' + (b.foot ? '<p class="sb-foot">' + rich(b.foot) + '</p>' : '') + (b.line ? '<p class="sb-bottomline sb-bottomline--s">' + rich(b.line) + '</p>' : '');
  }
  function steps(b) {
    return '<ol class="sb-steps">' + b.items.map(function (s, i) {
      return '<li class="sb-step"><span class="sb-step-n" aria-hidden="true">' + (i + 1) + '</span><h3>' + esc(s.title) + '</h3><p>' + rich(s.text) + '</p></li>';
    }).join('') + '</ol>';
  }
  function rows(b) {
    return (b.title ? '<p class="sb-label sb-sub">' + esc(b.title) + '</p>' : '') + '<dl class="sb-rows">' + b.items.map(function (r) {
      return '<div class="sb-rows-r"><dt>' + esc(r.k) + '</dt><dd>' + rich(r.v) + '</dd></div>';
    }).join('') + '</dl>';
  }
  function strip(b) {
    return '<div class="sb-strip-wrap"><p class="sb-label sb-sub">' + esc(b.title) + '</p><div class="sb-strip" tabindex="0" role="region" aria-label="' + esc(b.title) + ' (scrolls sideways)">' + b.items.map(function (f) {
      return '<figure><img src="' + esc(f.src) + '" alt="' + esc(f.alt) + '" width="' + f.w + '" height="' + f.h + '" loading="lazy" decoding="async"><figcaption>' + esc(f.caption) + '</figcaption></figure>';
    }).join('') + '</div></div>';
  }
  function phones(b) {
    return '<div class="sb-phones">' + b.items.map(function (f) {
      var id = f.id ? 'fig-' + String(f.id).replace(/[^0-9a-z]+/gi, '-') : '';
      return '<figure class="sb-phone"' + (id ? ' id="' + id + '"' : '') + '><div class="sb-phone-frame"><img src="' + esc(f.src) + '" alt="' + esc(f.alt) + '" width="' + f.w + '" height="' + f.h + '" loading="lazy" decoding="async"></div>' +
        '<figcaption>' + (f.id ? '<span class="sb-figno">Fig. ' + esc(f.id) + '</span> ' : '') + esc(f.caption) + '</figcaption></figure>';
    }).join('') + '</div>';
  }

  /* ─── Wiring schematic (SousChef, sheet 05) ─── */
  var SCH = [];
  function schNode(S, id, cls) {
    var n = S.nodes[id]; if (!n) return '';
    return '<button type="button" class="sb-node ' + (cls || '') + (n.dashed ? ' sb-node--dashed' : '') + '" data-node="' + esc(id) + '" aria-pressed="false">' +
      '<span class="sb-node-n">' + esc(n.name) + '</span>' + (n.sub ? '<span class="sb-node-s">' + esc(n.sub) + '</span>' : '') + '</button>';
  }
  function schematic(S) {
    SCH.push(S);
    var idx = SCH.length - 1;
    var dev = S.rows.map(function (r) {
      if (r.wire !== undefined) return '<div class="sb-wire" aria-hidden="true"><span>' + esc(r.wire) + '</span></div>';
      return '<div class="sb-sch-row sb-sch-row--' + r.nodes.length + (r.band ? ' sb-sch-row--band' : '') + '">' + r.nodes.map(function (id) { return schNode(S, id); }).join('') + '</div>';
    }).join('');
    var out = S.outside.map(function (o) {
      return '<li class="sb-out"><span class="sb-out-line"><span class="sb-out-label">' + esc(o.label) + '</span></span>' + schNode(S, o.id, 'sb-node--out') + '</li>';
    }).join('');
    function chain(ids) { return '<div class="sb-chain">' + ids.map(function (id) { return schNode(S, id); }).join('<span class="sb-chain-arrow" aria-hidden="true"></span>') + '</div>'; }
    var ship = '<div class="sb-sch-ship"><p class="sb-label sb-sub">How it ships</p>' + chain(S.ship.chain) +
      '<p class="sb-label sb-sub">Build time (offline)</p>' + chain(S.ship.build) +
      '<p class="sb-label sb-sub">Parked / future</p><div class="sb-chain">' + S.ship.parked.map(function (id) { return schNode(S, id); }).join('') + '</div></div>';
    return '<figure class="sb-sch" data-sch="' + idx + '" data-view="' + S.views[0].id + '">' +
      '<div class="sb-sch-tabs" role="group" aria-label="Diagram view">' + S.views.map(function (v, i) {
        return '<button type="button" class="sb-sch-tab" data-view="' + v.id + '" aria-pressed="' + (i === 0) + '">' + esc(v.label) + '</button>';
      }).join('') + '</div>' +
      '<div class="sb-sch-grid">' +
        '<div class="sb-sch-dev" role="group" aria-label="' + esc(S.device.label) + '"><span class="sb-sch-tag">' + esc(S.device.label) + '</span>' + dev + '<p class="sb-sch-note">' + esc(S.device.note) + '</p></div>' +
        '<ul class="sb-sch-outs" aria-label="Outside services. Data that leaves the device">' + out + '</ul>' +
      '</div>' + ship +
      '<div class="sb-sch-detail" aria-live="polite"><p class="sb-sch-dn"></p><dl></dl></div>' +
      '<figcaption><span class="sb-figno">Fig. ' + esc(S.id) + '</span> \u2014 ' + esc(S.caption) + '</figcaption></figure>';
  }
  function initSchematics(scope) {
    (scope || document).querySelectorAll('[data-sch]').forEach(function (fig) {
      if (fig.__sch) return; fig.__sch = 1;
      var S = SCH[+fig.getAttribute('data-sch')], det = fig.querySelector('.sb-sch-detail');
      function show(id) {
        var n = S.nodes[id]; if (!n) return;
        fig.querySelectorAll('.sb-node').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-node') === id)); });
        det.querySelector('.sb-sch-dn').textContent = n.name;
        det.querySelector('dl').innerHTML = [['What', n.what], ['Rule', n.rule], ['Test', n.test]].filter(function (x) { return x[1]; }).map(function (x) {
          return '<div><dt>' + x[0] + '</dt><dd>' + rich(x[1]) + '</dd></div>';
        }).join('');
      }
      fig.addEventListener('click', function (e) {
        var nb = e.target.closest('.sb-node'); if (nb) { show(nb.getAttribute('data-node')); return; }
        var tb = e.target.closest('.sb-sch-tab'); if (!tb) return;
        fig.setAttribute('data-view', tb.getAttribute('data-view'));
        fig.querySelectorAll('.sb-sch-tab').forEach(function (t) { t.setAttribute('aria-pressed', String(t === tb)); });
      });
      show(S.start);
    });
  }

  /* ─── Lightbox (native <dialog>: focus trap + Esc come free) ─── */
  var LB;
  function lightbox() {
    if (LB) return LB;
    var d = document.createElement('dialog');
    d.className = 'sb-lb sb';
    d.setAttribute('aria-label', 'Enlarged figure');
    d.innerHTML = '<div class="sb-lb-bar"><span class="sb-mono">Click the image to toggle fit / full size</span><button type="button" class="sb-lb-x" aria-label="Close viewer">Close</button></div><div class="sb-lb-view"><img alt=""></div>';
    document.body.appendChild(d);
    var img = d.querySelector('img');
    d.querySelector('.sb-lb-x').addEventListener('click', function () { d.close(); });
    d.addEventListener('click', function (e) { if (e.target === d) d.close(); });
    img.addEventListener('click', function () { d.classList.toggle('is-full'); });
    d.addEventListener('close', function () { d.classList.remove('is-full'); if (LB.opener) LB.opener.focus(); });
    LB = d; d.__img = img;
    return d;
  }
  function initZoom(scope) {
    (scope || document).querySelectorAll('.sb-zoom').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var d = lightbox();
        d.__img.src = btn.getAttribute('data-zoom'); d.__img.alt = btn.getAttribute('data-alt') || '';
        d.opener = btn;
        if (d.showModal) d.showModal(); else d.setAttribute('open', '');
      });
    });
  }

  /* ═══ Kit v3 · FoldDiagram, CalcSheet, FlowLine ═══ */

  /* FoldDiagram: a flat sheet outline with origami-notation fold lines (mountain = dash-dot, valley = dashed),
     numbered fold steps and red arrows for the fold direction, beside (or, on phones, above) the folded result.
     Fold lines draw in through an SVG mask so they keep their dash pattern; with reduced motion everything is drawn. */
  function foldDiagram(b) {
    var id = 'fd' + String(b.id).replace(/[^0-9a-z]+/gi, ''), W = b.w, H = b.h, defs = '', body = '';
    defs += '<marker id="' + id + '-ah" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path class="fd-head" d="M0 0L10 5L0 10z"/></marker>';
    body += '<path class="fd-sheet" d="' + b.outline + '"/>';
    (b.cuts || []).forEach(function (d) { body += '<path class="fd-cut" d="' + d + '"/>'; });
    b.folds.forEach(function (f, i) {
      var mid = id + '-m' + i, delay = (0.2 + i * 0.4).toFixed(2);
      defs += '<mask id="' + mid + '" maskUnits="userSpaceOnUse" x="0" y="0" width="' + W + '" height="' + H + '"><line class="sb-draw" pathLength="1" style="animation-delay:' + delay + 's;animation-duration:0.6s" ' +
        'x1="' + f.x1 + '" y1="' + f.y1 + '" x2="' + f.x2 + '" y2="' + f.y2 + '" stroke="#fff" stroke-width="12" fill="none"/></mask>';
      body += '<line class="fd-fold fd-fold--' + f.type + '" x1="' + f.x1 + '" y1="' + f.y1 + '" x2="' + f.x2 + '" y2="' + f.y2 + '" mask="url(#' + mid + ')"/>' +
        '<g class="fd-n"><circle cx="' + f.bx + '" cy="' + f.by + '" r="11"/><text x="' + f.bx + '" y="' + (f.by + 4.5) + '" text-anchor="middle">' + f.n + '</text></g>' +
        '<text class="fd-t" x="' + f.tx + '" y="' + f.ty + '"' + (f.anchor ? ' text-anchor="' + f.anchor + '"' : '') + '>' + esc(f.type === 'mountain' ? 'MOUNTAIN' : 'VALLEY') + '</text>';
    });
    (b.arrows || []).forEach(function (a, i) {
      body += '<path class="fd-arrow sb-draw" pathLength="1" style="animation-delay:' + (1 + i * 0.35).toFixed(2) + 's" d="' + a + '" marker-end="url(#' + id + '-ah)"/>';
    });
    function key(cls, label, d) { return '<li><svg width="34" height="10" viewBox="0 0 34 10" aria-hidden="true" focusable="false"><path class="' + cls + '" d="' + d + '"/></svg>' + esc(label) + '</li>'; }
    var legend = '<ul class="sb-fd-key" aria-label="Notation">' + key('fd-fold fd-fold--mountain', 'Mountain fold', 'M0 5H34') + key('fd-fold fd-fold--valley', 'Valley fold', 'M0 5H34') +
      key('fd-cut', 'Cut', 'M0 5H34') + key('fd-keyarrow', 'Fold direction', 'M0 5H28M23 1L29 5L23 9') + '</ul>';
    var steps = '<ol class="sb-fd-steps">' + b.steps.map(function (s) {
      return '<li><span class="sb-fd-sn" aria-hidden="true">' + s.n + '</span><span><span class="sb-fd-k">' + esc(s.kind) + '</span> ' + rich(s.text) + '</span></li>';
    }).join('') + '</ol>';
    var r = b.result;
    return '<div class="sb-fd-host"><figure class="sb-fd" id="fig-' + String(b.id).replace(/[^0-9a-z]+/gi, '-') + '" data-draw>' +
      '<div class="sb-fd-draw"><div class="sb-fd-frame">' + crops() +
        '<svg class="sb-fd-svg" viewBox="0 0 ' + W + ' ' + H + '" role="img" aria-label="' + esc(b.alt) + '" focusable="false"><defs>' + defs + '</defs>' + body + '</svg></div>' +
        legend + steps + '</div>' +
      '<div class="sb-fd-result"><div class="sb-fd-rframe">' + crops() + '<img src="' + esc(r.src) + '" alt="' + esc(r.alt) + '" width="' + r.w + '" height="' + r.h + '" loading="lazy" decoding="async"></div>' +
        '<p class="sb-fd-rcap">' + esc(r.caption) + '</p></div>' +
      '<figcaption><span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' + esc(b.title) + '</figcaption></figure></div>';
  }

  /* A wide red-pen loop for a table row: starts and overshoots like a quick hand-drawn ring. */
  var PEN_SVG = '<svg class="sb-circle-svg sb-pen" viewBox="0 0 400 40" preserveAspectRatio="none" aria-hidden="true" focusable="false"><path class="sb-draw" pathLength="1" d="M14 30C3 24 3 8 30 5L350 3C392 3 398 14 396 25C394 36 350 38 290 38L60 37C18 36 4 28 12 13"/></svg>';

  /* CalcSheet: label / operator / value rows in mono, "assumed" tags, result rows, and a scenario table with one row circled in red pen. */
  function calcSheet(b) {
    var rows = b.rows.map(function (r) {
      if (r.head) return '<div class="sb-calc-hd" role="row"><span role="cell">' + esc(r.head) + '</span></div>';
      return '<div class="sb-calc-r' + (r.result ? ' sb-calc-r--res' : '') + '" role="row">' +
        '<span class="sb-calc-l" role="cell">' + rich(r.label) + (r.assumed ? ' <span class="sb-assumed">assumed</span>' : '') + (r.note ? '<span class="sb-calc-n">' + rich(r.note) + '</span>' : '') + '</span>' +
        '<span class="sb-calc-o" role="cell">' + esc(r.op || '') + '</span>' +
        '<span class="sb-calc-v" role="cell">' + rich(r.value) + '</span></div>';
    }).join('');
    var sc = b.scenarios, scn = '';
    if (sc) {
      scn = '<p class="sb-label sb-sub">' + esc(sc.title) + '</p>' +
        '<div class="sb-scroll" tabindex="0" role="region" aria-label="' + esc(sc.title) + ' (scrolls sideways on small screens)">' +
        '<div class="sb-scn" role="table" aria-label="' + esc(sc.title) + '">' +
          '<div class="sb-scn-r sb-scn-r--h" role="row">' + sc.cols.map(function (c) { return '<span role="columnheader">' + esc(c) + '</span>'; }).join('') + '</div>' +
          sc.rows.map(function (r, i) {
            var hl = i === sc.highlight;
            return '<div class="sb-scn-r' + (hl ? ' is-hl' : '') + '" role="row">' + (hl ? PEN_SVG : '') +
              r.map(function (c) { return '<span role="cell">' + esc(c) + '</span>'; }).join('') + (hl ? '<span class="sb-sr">(headline figure)</span>' : '') + '</div>';
          }).join('') + '</div></div>';
    }
    return '<div class="sb-calc-wrap" data-draw><div class="sb-calc" role="table" aria-label="' + esc(b.title) + '"><p class="sb-label sb-calc-h">' + esc(b.title) + '</p>' + rows + '</div>' + scn +
      (b.notes ? '<div class="sb-calc-notes">' + b.notes.map(function (n) { return '<p class="sb-foot">' + rich(n) + '</p>'; }).join('') + '</div>' : '') + '</div>';
  }

  /* FlowLine: a small mono chain of steps joined by arrows. Stacks vertically on phones. */
  function flowLine(b) {
    return '<ol class="sb-flow" aria-label="' + esc(b.label) + '">' + b.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>';
  }

  /* TrendCharts: small separate bar tables (one scale each, from zero), neutral ink, no animation. Each is a real table. */
  function trendCharts(b) {
    return '<div class="sb-trends">' + b.charts.map(function (c) {
      var max = c.max || Math.max.apply(null, c.points.map(function (p) { return p.v; }));
      return '<figure class="sb-trend"><p class="sb-trend-cap">' + rich(c.title) + '</p><table class="sb-trend-t" aria-label="' + esc(plain(c.title)) + '">' +
        '<thead class="sb-sr"><tr><th scope="col">Year</th><th scope="col">Bar</th><th scope="col">Value</th></tr></thead><tbody>' +
        c.points.map(function (p) {
          return '<tr><th scope="row">' + esc(p.x) + '</th><td class="sb-trend-bar" aria-hidden="true"><span style="width:' + (p.v / max * 100).toFixed(1) + '%"></span></td><td class="sb-trend-v">' + rich(p.label) + '</td></tr>';
        }).join('') + '</tbody></table>' + (c.sub ? '<p class="sb-trend-sub">' + rich(c.sub) + '</p>' : '') + '</figure>';
    }).join('') + '</div>';
  }
  /* IconSizes: one image shown at real icon sizes, on paper and on a dark tile row. */
  function iconSizes(b) {
    function row(cls, label) {
      return '<div class="sb-icons-row ' + cls + '" role="group" aria-label="' + esc(label) + '"><span class="sb-icons-lbl">' + esc(label) + '</span><div class="sb-icons-set">' +
        b.sizes.map(function (s) {
          return '<figure class="sb-icon"><img src="' + esc(b.src) + '" alt="' + esc(b.alt) + ' at ' + s + ' px" width="' + s + '" height="' + s + '" loading="lazy" decoding="async"><figcaption>' + s + ' px</figcaption></figure>';
        }).join('') + '</div></div>';
    }
    return '<div class="sb-icons">' + row('sb-icons-row--paper', 'On paper') + row('sb-icons-row--ink', 'On dark') + '</div>' + (b.note ? '<p class="sb-foot">' + rich(b.note) + '</p>' : '');
  }
  /* ═══ Kit v4 · Funnel, GradientPlan, TierCompare, Deliverables, PinnedNotes ═══ */

  /* Funnel: a mono chain of stages, each a large number + short label, narrowing step by step. Stacks on phones. */
  function funnel(b) {
    var n = b.stages.length;
    return '<figure class="sb-funnel"><ol class="sb-funnel-list" aria-label="' + esc(b.label || 'Funnel') + '">' + b.stages.map(function (s, i) {
      var k = n > 1 ? 1 - (i / (n - 1)) * 0.55 : 1;          // 100% down to 45%
      return '<li class="sb-funnel-st" style="--k:' + k.toFixed(3) + '"><span class="sb-funnel-bar" aria-hidden="true"></span>' +
        '<span class="sb-num">' + esc(s.value) + '</span><span class="sb-funnel-l">' + esc(s.label) + '</span></li>';
    }).join('') + '</ol>' + (b.caption ? '<figcaption class="sb-dim-cap">' + esc(b.caption) + '</figcaption>' : '') + '</figure>';
  }

  /* GradientPlan: a floor plan under a gradient (entry = red pen "HIGH ENERGY", back of floor = ink "HIGH FOCUS"),
     numbered focusable markers and the matching numbered list underneath. Positions are % of the image (data). */
  function gradientPlan(b) {
    var id = 'fig-' + String(b.id).replace(/[^0-9a-z]+/gi, '-'), a = b.area || { x: 0, y: 0, w: 100, h: 100 };
    var dir = b.entry === 'left' ? 'to left' : 'to right';
    var marks = b.markers.map(function (m, i) {
      var n = i + 1;
      return '<button type="button" class="sb-gp-m" style="left:' + m.x + '%;top:' + m.y + '%" data-n="' + n + '" aria-describedby="' + id + '-n' + n +
        '" aria-label="Marker ' + n + ': ' + esc(plain(m.label)) + (m.type ? ', space type ' + esc(m.type) + (m.typeName ? ' ' + esc(m.typeName) : '') : '') +
        '" title="' + n + '. ' + esc(plain(m.label)) + (m.type ? ' (space type ' + esc(m.type) + ')' : '') + '">' + n +
        (m.type ? '<span class="sb-gp-st" aria-hidden="true">' + esc(m.type) + '</span>' : '') + '</button>';
    }).join('');
    var list = b.markers.map(function (m, i) {
      return '<li id="' + id + '-n' + (i + 1) + '" data-n="' + (i + 1) + '"><span class="sb-notes-n">' + (i + 1) + '</span><span><strong>' + esc(m.label) + '</strong>' +
        (m.zone ? ' <span class="sb-gp-zone">' + esc(m.zone) + '</span>' : '') +
        (m.type ? '<span class="sb-gp-type"><span class="sb-gp-st sb-gp-st--inline" aria-hidden="true">' + esc(m.type) + '</span>Space type ' + esc(m.type) + (m.typeName ? ': ' + esc(m.typeName) : '') + '</span>' : '') +
        (m.note ? '<span class="sb-gp-note">' + rich(m.note) + '</span>' : '') + '</span></li>';
    }).join('');
    var ends = b.entry === 'left' ? ['energy', 'focus'] : ['focus', 'energy'];
    function tag(k) { return '<span class="sb-gp-tag sb-gp-tag--' + k + '">' + (k === 'energy' ? esc(b.energyLabel || 'High energy') : esc(b.focusLabel || 'High focus')) + '</span>'; }
    return '<figure class="sb-fig sb-gp" id="' + id + '">' +
      '<div class="sb-gp-scale" aria-hidden="true">' + tag(ends[0]) + '<span class="sb-gp-ramp" style="background:linear-gradient(' + dir + ',var(--sb-ink),var(--sb-red))"></span>' + tag(ends[1]) + '</div>' +
      '<div class="sb-fig-frame sb-gp-frame" data-draw style="--w:' + (b.maxw || b.img.w) + '">' + crops() +
        '<img src="' + esc(b.img.src) + '" alt="' + esc(b.img.alt) + '" width="' + b.img.w + '" height="' + b.img.h + '" loading="lazy" decoding="async">' +
        '<span class="sb-gp-wash" aria-hidden="true" style="left:' + a.x + '%;top:' + a.y + '%;width:' + a.w + '%;height:' + a.h + '%;--dir:' + dir + '"></span>' +
        (b.entryMark ? '<span class="sb-gp-entry" aria-hidden="true" style="left:' + b.entryMark.x + '%;top:' + b.entryMark.y + '%">' + esc(b.entryMark.label || 'Entry') + '</span>' : '') +
        marks + '</div>' +
      '<figcaption><span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' + esc(b.title) + '</figcaption>' +
      '<ol class="sb-notes sb-gp-list" aria-label="Markers on Fig. ' + esc(b.id) + '">' + list + '</ol>' +
      (b.note ? '<p class="sb-foot">' + rich(b.note) + '</p>' : '') + '</figure>';
  }
  function initPlans(scope) {
    (scope || document).querySelectorAll('.sb-gp').forEach(function (fig) {
      if (fig.__gp) return; fig.__gp = 1;
      function hot(n, on) { fig.querySelectorAll('[data-n="' + n + '"]').forEach(function (el) { el.classList.toggle('is-hot', on); }); }
      fig.querySelectorAll('.sb-gp-m').forEach(function (b) {
        var n = b.getAttribute('data-n');
        ['mouseenter', 'focus'].forEach(function (ev) { b.addEventListener(ev, function () { hot(n, true); }); });
        ['mouseleave', 'blur'].forEach(function (ev) { b.addEventListener(ev, function () { hot(n, false); }); });
        b.addEventListener('click', function () {
          var li = fig.querySelector('.sb-gp-list li[data-n="' + n + '"]');
          if (li) li.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
        });
      });
      fig.querySelectorAll('.sb-gp-list li').forEach(function (li) {
        var n = li.getAttribute('data-n');
        li.addEventListener('mouseenter', function () { hot(n, true); });
        li.addEventListener('mouseleave', function () { hot(n, false); });
      });
    });
  }

  /* TierCompare: A / B / C columns (budget tier, manufacturing-contract tier, key features). The selected one gets a
     red-pen stamp; dashed arrows run from the others into it, labelled. */
  function tierCompare(b) {
    var sel = b.selected || 0;
    var cols = b.tiers.map(function (t, i) {
      var on = i === sel;
      return '<article class="sb-tier' + (on ? ' sb-tier--sel' : '') + '" aria-label="Tier ' + esc(t.id) + (on ? ', selected' : '') + '">' +
        '<div class="sb-tier-h"><span class="sb-tier-id">' + esc(t.id) + '</span>' + (on ? '<span class="sb-stamp sb-tier-stamp">' + esc(b.stamp || 'Selected') + '</span>' : '') + '</div>' +
        (t.name ? '<h3>' + esc(t.name) + '</h3>' : '') +
        (t.budget || t.contract ? '<dl class="sb-tier-dl">' + (t.budget ? '<div><dt>Budget tier</dt><dd>' + rich(t.budget) + '</dd></div>' : '') + (t.contract ? '<div><dt>Manufacturing-contract tier</dt><dd>' + rich(t.contract) + '</dd></div>' : '') + '</dl>' : '') +
        (t.features && t.features.length ? '<p class="sb-tier-k">Key features</p><ul class="sb-tier-f">' + t.features.map(function (f) { return '<li>' + rich(f) + '</li>'; }).join('') + '</ul>' : '') +
        (t.note ? '<p class="sb-tier-note' + (on ? '' : ' sb-tier-note--fold') + '">' + rich(t.note) + '</p>' : '') +
      '</article>';
    }).join('');
    /* Arrows (desktop): from the centre of every other column, down, then along into the selected column. */
    var n = b.tiers.length, cx = function (i) { return ((i + 0.5) / n) * 300; }, paths = '';
    b.tiers.forEach(function (t, i) {
      if (i === sel) return;
      var y = 12 + (Math.abs(i - sel) - 1) * 10;
      paths += '<path class="sb-draw" pathLength="1" d="M' + cx(i).toFixed(1) + ' 0V' + y + 'H' + (cx(sel) + 6).toFixed(1) + '"/>';
    });
    var arrows = '<div class="sb-tier-arrows" aria-hidden="true"><svg viewBox="0 0 300 36" preserveAspectRatio="none" focusable="false">' + paths +
      '<path class="sb-tier-up" d="M' + cx(sel).toFixed(1) + ' 32V2"/></svg>' +
      '<span class="sb-tier-head" style="left:' + ((sel + 0.5) / n * 100).toFixed(2) + '%"></span>' +
      '<span class="sb-tier-al" style="left:' + ((sel + 1) / n * 100).toFixed(2) + '%">' + esc(b.foldLabel || 'Elements folded in') + '</span></div>';
    return '<div class="sb-tiers" data-draw style="--n:' + n + '"><div class="sb-tier-grid">' + cols + '</div>' + arrows + '</div>' +
      (b.foot ? '<p class="sb-foot">' + rich(b.foot) + '</p>' : '');
  }

  /* Deliverables: a mono row of items, each ticked "delivered". */
  function deliverables(b) {
    return (b.title ? '<p class="sb-label sb-sub">' + esc(b.title) + '</p>' : '') + '<ul class="sb-deliv" aria-label="' + esc(b.title || 'Deliverables') + '">' + b.items.map(function (x) {
      return '<li><svg class="sb-deliv-tick" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true" focusable="false"><path d="M2.5 8.5l3.5 3.5 7.5-8"/></svg>' +
        '<span class="sb-deliv-t">' + esc(x) + '</span><span class="sb-deliv-s">' + esc(b.state || 'Delivered') + '</span></li>';
    }).join('') + '</ul>';
  }

  /* PinnedNotes: short field notes pinned in a wrapping strip. */
  function pinnedNotes(b) {
    return (b.title ? '<p class="sb-label sb-sub">' + esc(b.title) + '</p>' : '') + '<ul class="sb-pins">' + b.items.map(function (x) {
      return '<li class="sb-pin' + (x.tone === 'keep' ? ' sb-pin--keep' : '') + '"><p>' + rich(x.text) + '</p>' + (x.tone === 'keep' ? '<span class="sb-pin-t">Keep</span>' : '') + '</li>';
    }).join('') + '</ul>' + (b.cite ? '<p class="sb-foot">' + esc(b.cite) + '</p>' : '');
  }

  /* BOM: a ruled bill of materials. ITEM + FUNCTION, then one column per stage. A cell shows the part, the sourcing route
     (small mono) and a verified price; with no price it shows its status ("Quote needed", "Not yet priced") in grey mono.
     Source numbers link to the sheet's sources strip. A column subtotal appears only when every row has an `amount`.
     Over 1000px a full table; 600-1000px it scrolls inside its own box; under 600px each row is a card. */
  function bom(b) {
    var cols = b.columns, nRows = b.rows.length;
    function sups(src) {
      return (src || []).map(function (n) {
        return '<sup class="sb-sup"><a href="#src-s' + curSheet + '-' + n + '" aria-label="Source ' + n + '">' + n + '</a></sup>';
      }).join('');
    }
    function line(c) {
      return (c.part ? '<span class="sb-bom-part">' + rich(c.part) + '</span>' : '') +
        (c.route ? '<span class="sb-bom-route">' + esc(c.route) + '</span>' : '') +
        (c.price ? '<span class="sb-bom-price">' + rich(c.price) + '</span>' : '<span class="sb-bom-tbd">' + esc(c.status || 'Quote needed') + '</span>') +
        (c.est ? '<span class="sb-bom-est">' + rich(c.est) + '</span>' : '') +
        (c.note ? '<span class="sb-bom-note">' + rich(c.note) + '</span>' : '') + sups(c.src);
    }
    function cell(c) {
      c = c || {};
      return line(c) + (c.alt ? '<span class="sb-bom-alt"><span class="sb-bom-k">Alternative</span>' + line(c.alt) + '</span>' : '');
    }
    var head = '<thead><tr><th scope="col" class="sb-bom-ih">Item</th>' + cols.map(function (c, i) {
      return '<th scope="col">' + esc(c) + (b.colNotes && b.colNotes[i] ? '<span class="sb-bom-cn">' + esc(b.colNotes[i]) + '</span>' : '') + '</th>';
    }).join('') + '</tr></thead>';
    var body = '<tbody>' + b.rows.map(function (r, i) {
      return '<tr><th scope="row" class="sb-bom-item"><span class="sb-bom-n" aria-hidden="true">' + pad(i + 1) + '</span><span class="sb-bom-it">' + esc(r.item) + '</span>' +
        (r.fn ? '<span class="sb-bom-fn">' + esc(r.fn) + '</span>' : '') + '</th>' +
        cols.map(function (c, j) { return '<td data-l="' + esc(c) + '">' + cell(r.cells[j]) + '</td>'; }).join('') + '</tr>';
    }).join('') +
      (b.quality ? '<tr class="sb-bom-q"><th scope="row" class="sb-bom-item"><span class="sb-bom-it">Quality</span></th>' +
        cols.map(function (c, j) { return '<td data-l="' + esc(c) + '">' + esc(b.quality[j] || '') + '</td>'; }).join('') + '</tr>' : '') + '</tbody>';
    var foot = '<tfoot><tr><th scope="row">Verified so far</th>' + cols.map(function (c, j) {
      var v = 0, sum = 0, all = true;
      b.rows.forEach(function (r) { var x = r.cells[j] || {}; if (x.price) v++; if (typeof x.amount === 'number') sum += x.amount; else all = false; });
      return '<td data-l="' + esc(c) + '"><span class="sb-bom-v">' + v + ' of ' + nRows + ' rows</span>' +
        (all ? '<span class="sb-bom-sum">Subtotal $' + sum.toFixed(2) + '</span>' : '') + '</td>';
    }).join('') + '</tr></tfoot>';
    return '<div class="sb-bom">' +
      '<div class="sb-bom-h">' + (b.sub ? '<p class="sb-bom-sub">' + rich(b.sub) + '</p>' : '') +
        (b.checked ? '<span class="sb-stamp sb-bom-stamp">Prices checked: ' + esc(b.checked) + '</span>' : '') + '</div>' +
      '<div class="sb-bom-scroll" tabindex="0" role="region" aria-label="' + esc(b.title) + ' (scrolls sideways on mid-size screens)">' +
        '<table class="sb-bom-t"><caption>' + esc(b.title) + '</caption>' + head + body + foot + '</table></div>' +
      /* Notes fold away under "More" (closed by default) so the table stays the focus. */
      (b.notes ? '<details class="sb-more sb-bom-more"><summary><span class="sb-more-t">More notes</span><span class="sb-more-n">' + b.notes.length + '</span></summary>' +
        '<div class="sb-calc-notes sb-bom-notes">' + b.notes.map(function (n) { return '<p class="sb-foot">' + rich(n) + '</p>'; }).join('') + '</div></details>' : '') +
    '</div>';
  }

  /* ═══ Kit v6 · Matrix, StateMachine, SignalChain, Demo mount ═══ */

  /* Matrix: a comparison table. Rows = criteria, columns = options. A cell is a string or
     { v, basis } where basis is a short mono tag ("Apple spec", "Estimate", "Design target").
     Real <table>; under 700px each column becomes a card. */
  function matrix(b) {
    function cellHtml(c) {
      if (c == null) return '';
      if (typeof c === 'string') return rich(c);
      return rich(c.v) + (c.basis ? ' <span class="sb-mx-basis">' + esc(c.basis) + '</span>' : '') + sups(c.src);
    }
    function sups(src) { return (src || []).map(function (n) { return '<sup class="sb-sup"><a href="#src-s' + curSheet + '-' + n + '" aria-label="Source ' + n + '">' + n + '</a></sup>'; }).join(''); }
    var head = '<thead><tr><th scope="col" class="sb-mx-k">' + esc(b.corner || 'Criterion') + '</th>' + b.columns.map(function (c) {
      return '<th scope="col">' + esc(c.name) + (c.sub ? '<span class="sb-mx-sub">' + esc(c.sub) + '</span>' : '') + '</th>';
    }).join('') + '</tr></thead>';
    var body = '<tbody>' + b.rows.map(function (r) {
      return '<tr><th scope="row" class="sb-mx-k">' + esc(r.k) + '</th>' + r.cells.map(function (c, j) {
        return '<td data-l="' + esc(b.columns[j].name) + '">' + cellHtml(c) + '</td>';
      }).join('') + '</tr>';
    }).join('') + '</tbody>';
    return '<div class="sb-mx"><div class="sb-mx-scroll" tabindex="0" role="region" aria-label="' + esc(b.title) + ' (scrolls sideways on mid-size screens)">' +
      '<table class="sb-mx-t"><caption>' + esc(b.title) + '</caption>' + head + body + '</table></div>' +
      (b.notes ? '<div class="sb-calc-notes">' + b.notes.map(function (n) { return '<p class="sb-foot">' + rich(n) + '</p>'; }).join('') + '</div>' : '') + '</div>';
  }

  /* StateMachine: numbered state cards, each listing its exits ("→ STATE when …").
     Every state and transition is plain text, so it reads in order with a screen reader. */
  function stateMachine(b) {
    var idx = {};
    b.states.forEach(function (s, i) { idx[s.id] = i + 1; });
    return '<figure class="sb-sm"><ol class="sb-sm-grid" aria-label="' + esc(b.title) + '">' + b.states.map(function (s, i) {
      var exits = (b.transitions || []).filter(function (t) { return t.from === s.id; });
      /* optional scope tags: t.live / s.scope say whether something runs in the prototype or is design only */
      function tag(live, text) { return '<span class="sb-sm-tag' + (live ? ' sb-sm-tag--live' : '') + '">' + esc(text || (live ? 'Runs in prototype' : 'Design only')) + '</span>'; }
      return '<li class="sb-sm-state' + (s.kind ? ' sb-sm-state--' + s.kind : '') + '" id="sm-' + esc(s.id) + '">' +
        '<span class="sb-sm-n" aria-hidden="true">S' + (i + 1) + '</span><h3><span class="sb-sr">State ' + (i + 1) + ': </span>' + esc(s.name) + '</h3>' +
        (s.scope ? tag(s.scope === 'live', s.scopeText) : '') +
        (s.desc ? '<p>' + rich(s.desc) + '</p>' : '') +
        (exits.length ? '<ul class="sb-sm-exits" aria-label="Exits from ' + esc(s.name) + '">' + exits.map(function (t) {
          var target = b.states[idx[t.to] - 1];
          return '<li><span class="sb-sm-arrow" aria-hidden="true">\u2192</span><span><b>S' + idx[t.to] + ' ' + esc(target ? target.name : t.to) + '</b> when ' + rich(t.when) +
            (t.live !== undefined ? ' ' + tag(!!t.live) : '') + '</span></li>';
        }).join('') + '</ul>' : '') + '</li>';
    }).join('') + '</ol>' +
      (b.caption ? '<figcaption>' + (b.id ? '<span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' : '') + esc(b.caption) + '</figcaption>' : '') + '</figure>';
  }

  /* SignalChain: parallel source lanes that merge into one output chain, plus the control inputs. */
  function signalChain(b) {
    function node(n) { return '<li class="sb-sc-node"><span class="sb-sc-name">' + esc(n.name) + '</span>' + (n.api ? '<span class="sb-sc-api">' + esc(n.api) + '</span>' : '') + '</li>'; }
    return '<figure class="sb-sc"><div class="sb-sc-lanes">' + b.lanes.map(function (l) {
      return '<div class="sb-sc-lane"><p class="sb-sc-lbl">' + esc(l.label) + '</p><ol class="sb-sc-row" aria-label="' + esc(l.label) + '">' + l.nodes.map(node).join('') + '</ol></div>';
    }).join('') + '</div>' +
      '<div class="sb-sc-merge" aria-hidden="true"></div>' +
      '<div class="sb-sc-lane sb-sc-lane--out"><p class="sb-sc-lbl">' + esc(b.outLabel || 'Output') + '</p><ol class="sb-sc-row" aria-label="' + esc(b.outLabel || 'Output') + '">' + b.out.map(node).join('') + '</ol></div>' +
      (b.controls ? '<dl class="sb-sc-ctl">' + b.controls.map(function (c) { return '<div><dt>' + esc(c.k) + '</dt><dd>' + rich(c.v) + '</dd></div>'; }).join('') + '</dl>' : '') +
      (b.caption ? '<figcaption>' + (b.id ? '<span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' : '') + esc(b.caption) + '</figcaption>' : '') + '</figure>';
  }

  /* Demo mount: a placeholder an external module (b.module) fills in. The fallback text stays if JS for the demo fails. */
  function demoMount(b) {
    return '<section class="sb-demo" aria-label="' + esc(b.title) + '"><div data-sb-demo="' + esc(b.id) + '" class="sb-demo-mount">' +
      '<p class="sb-label">' + esc(b.title) + '</p><p class="sb-lede sb-measure">' + rich(b.fallback) + '</p></div></section>';
  }

  function block(b, ctx) {
    switch (b.type) {
      case 'matrix':      return matrix(b);
      case 'stateMachine': return stateMachine(b);
      case 'signalChain': return signalChain(b);
      case 'demo':        return demoMount(b);
      case 'bom':         return bom(b);
      case 'funnel':      return funnel(b);
      case 'gradientPlan': return gradientPlan(b);
      case 'tierCompare': return tierCompare(b);
      case 'deliverables': return deliverables(b);
      case 'pinnedNotes': return pinnedNotes(b);
      case 'note':        return (b.title ? '<p class="sb-label sb-sub">' + esc(b.title) + '</p>' : '') + '<p class="sb-lede sb-measure">' + rich(b.text) + '</p>';
      case 'dimension':   return dimension(b);
      case 'fieldNote':   return fieldNote(b);
      case 'reenactment': return reenactment(b.flow);
      case 'methods':     return (b.title ? '<p class="sb-label sb-sub">' + esc(b.title) + '</p>' : '') + methods(b.items);
      case 'findings':    return (b.title ? '<p class="sb-label sb-sub">' + esc(b.title) + '</p>' : '') + findings(b.items);
      case 'turn':        return turn(b);
      case 'beforeAfter': return beforeAfter(b);
      case 'figures':     return '<div class="sb-figs">' + b.items.map(function (f) { return figure(f); }).join('') + '</div>';
      case 'decisions':   return decisions(b.items);
      case 'results':     return results(b.items);
      case 'reflection':  return reflection(b);
      case 'revisions':   return revisions(b);
      case 'specSheet':   return specSheet(b);
      case 'sectionDrawing': return sectionDrawing(b);
      case 'gauge':       return gauge(b);
      case 'sources':     return sources(b);
      case 'swatches':    return swatches(b);
      case 'pairs':       return pairs(b);
      case 'cards':       return cards(b);
      case 'columns':     return columns(b);
      case 'steps':       return steps(b);
      case 'rows':        return rows(b);
      case 'strip':       return strip(b);
      case 'phones':      return phones(b);
      case 'schematic':   return schematic(b.data);
      case 'foldDiagram': return foldDiagram(b);
      case 'calcSheet':   return calcSheet(b);
      case 'flowLine':    return flowLine(b);
      case 'trendCharts': return trendCharts(b);
      case 'iconSizes':   return iconSizes(b);
      case 'subhead':     return (b.label ? '<p class="sb-label sb-sub">' + esc(b.label) + '</p>' : '') + '<h3 class="sb-subhead">' + rich(b.text) + '</h3>';
      case 'foot':        return '<div class="sb-calc-notes">' + b.lines.map(function (l) { return '<p class="sb-foot">' + rich(l) + '</p>'; }).join('') + '</div>';
      case 'mono':        return '<div class="sb-monoblock">' + (b.title ? '<p class="sb-label">' + esc(b.title) + '</p>' : '') + b.lines.map(function (l) { return '<p>' + rich(l) + '</p>'; }).join('') + '</div>';
      case 'callout':     return '<p class="sb-bottomline' + (b.neutral ? ' sb-bottomline--n' : '') + '">' + rich(b.text) + '</p>';
      case 'text':        return '<p class="sb-lede sb-measure">' + rich(b.text) + '</p>';
      case 'stat':        return '<div class="sb-lf-stat">' + b.items.map(function (s) {
                            return s.times ? '<span class="sb-lf-times" aria-hidden="true">' + esc(s.times) + '</span>'
                                           : '<div class="sb-stat"><span class="sb-num">' + esc(s.value) + '</span><span class="sb-stat-label">' + rich(s.label) + '</span></div>';
                          }).join('') + '</div>' + (b.footnote ? '<p class="sb-foot">' + esc(b.footnote) + '</p>' : '');
      default: return (window.SBX && window.SBX.render) ? window.SBX.render(b, helpers()) : '';
    }
  }
  /* what the optional extra module (assets/sketchbook-extra.js) may use */
  function helpers() { return { esc: esc, rich: rich, plain: plain, figure: figure, crops: crops, reduce: reduce, pad: pad }; }

  /* ═══ Sheets + nav ══════════════════════════════════════════════════ */
  function titleSheet(s, n, total) {
    curSheet = n;
    var c = s.cells, L = s.labels || {};
    function cell(k, l, v) {
      var isStamp = s.stamp === k || k === 'status';
      /* A status written as "CONCEPT \u00B7 some note" stamps the first part and prints the rest as plain mono text. */
      var bits = isStamp ? String(v || '').split(' \u00B7 ') : [v], stampText = bits[0], stampNote = bits.slice(1).join(' \u00B7 ');
      var live = isStamp && /^\s*live\b/i.test(stampText || '');
      var concept = isStamp && /^\s*(concept|under\s+construction)\b/i.test(stampText || '');
      var val = isStamp ? '<span class="sb-stamp' + (live ? ' sb-stamp--live' : '') + (concept ? ' sb-stamp--concept' : '') + '">' + esc(stampText) + '</span>' + (stampNote ? ' <span class="sb-stamp-note">\u00B7 ' + esc(stampNote) + '</span>' : '') : esc(v);
      return '<div class="sb-tb-cell sb-tb-cell--' + k + '"><dt>' + esc(L[k] || l) + '</dt><dd>' + val + '</dd></div>';
    }
    return '<section class="sb-sheet sb-sheet--title" id="sheet-' + pad(n) + '" data-sheet="' + n + '" aria-labelledby="sb-h1">' +
      (D.back ? '<a class="sb-crumb" href="' + esc(D.back.href) + '">\u2190 ' + esc(D.back.label) + '</a>' : '') +
      sheetLabel(n, s.label) +
      '<h1 id="sb-h1">' + rich(s.headline) + '</h1>' +
      (s.sub ? '<p class="sb-lede sb-subline">' + rich(s.sub) + '</p>' : '') +
      '<div class="sb-tb"><dl class="sb-tb-dl" aria-label="Project details">' +
        cell('project', 'Project', c.project) + cell('client', 'Client', c.client) + cell('sheet', 'Sheet', n + '/' + total) +
        (c.role !== undefined ? cell('role', 'Role', c.role) : '') + (c.dates !== undefined ? cell('dates', 'Dates', c.dates) : '') + (c.tools !== undefined ? cell('tools', 'Tools', c.tools) : '') + (c.team !== undefined ? cell('team', 'Team', c.team) : '') +
        (c.status ? cell('status', 'Status', c.status) : '') +
        (c.site ? cell('site', 'Site', c.site) : '') +
        (c.nda ? cell('nda', 'Under NDA', c.nda) : '') +
      '</dl><div class="sb-tb-cell sb-tb-logo"><img src="' + esc(D.logo) + '" alt="Great Eagle Designs eagle mark" width="96" height="96"></div></div>' +
      (s.stat ? '<div class="sb-title-stat' + (s.stat.type === 'funnel' ? ' sb-title-stat--wide' : '') + '">' + (s.stat.type === 'funnel' ? funnel(s.stat) : dimension(s.stat)) + '</div>' : '') +
      (s.stat2 ? '<div class="sb-block">' + block({ type: 'stat', items: s.stat2 }) + '</div>' : '') +
      (s.hero ? '<div class="sb-block sb-wide">' + figure(s.hero, { hero: true }) + '</div>' : '') +
      (s.blocks || []).map(function (b) { return '<div class="sb-block' + (b.wide ? ' sb-wide' : '') + '">' + block(b) + '</div>'; }).join('') +
    '</section>';
  }  function sheet(s, i, total) {
    var n = i + 1;
    curSheet = n;
    if (s.type === 'titleBlock') return titleSheet(s, n, total);
    var figSide = s.figure ? figure(s.figure) : '';
    var head = '<div class="sb-beat' + (figSide ? ' sb-beat--fig' : '') + '"><div class="sb-beat-text">' + sheetLabel(n, s.label) +
      (s.kicker ? '<p class="sb-kicker">' + rich(s.kicker) + '</p>' : '') + '<h2 id="sheet-' + pad(n) + '-h">' + rich(s.heading) + '</h2>' + (s.text ? '<p class="sb-lede">' + rich(s.text) + '</p>' : '') + '</div>' +
      (figSide ? '<div class="sb-beat-fig">' + figSide + '</div>' : '') + '</div>';
    return '<section class="sb-sheet" id="sheet-' + pad(n) + '" data-sheet="' + n + '" aria-labelledby="sheet-' + pad(n) + '-h"><span class="sb-sheet-tick" aria-hidden="true"></span>' +
      head + (s.blocks || []).map(function (b) { return '<div class="sb-block' + (b.wide ? ' sb-wide' : '') + '">' + block(b) + '</div>'; }).join('') + '</section>';
  }
  var main, total, rendered = 0, flushed = false;
  function schedule(fn) {
    if ('requestIdleCallback' in window) window.requestIdleCallback(fn, { timeout: 250 });
    else window.setTimeout(fn, 24);
  }
  function initScope(el) {
    drawDims(el); initDraw(el); initBeforeAfter(el); initLoops(el); initHero(el); initReenactments(el); initCallouts(el); initSchematics(el); initZoom(el);
    if (window.SBX && window.SBX.init) window.SBX.init(el, helpers()); initPlans(el);
  }
  function addSheet(i) {
    main.insertAdjacentHTML('beforeend', sheet(D.sheets[i], i, total));
    var el = main.lastElementChild;
    rendered = i + 1;
    initScope(el);
    return el;
  }
  /* Render everything still pending, right now (hash links, rail clicks). */
  function flush() {
    if (flushed) return;
    flushed = true;
    document.documentElement.classList.add('sb-nojump');          // exact scroll targets: stop using content-visibility estimates
    while (rendered < total) addSheet(rendered);
  }
  function render() {
    var sheets = D.sheets;
    total = sheets.length;
    var rail = '<nav class="sb-rail" aria-label="Sheets"><ol>' + sheets.map(function (s, i) {
      return '<li><a href="#sheet-' + pad(i + 1) + '" data-sheet="' + (i + 1) + '"><span class="sb-rail-n">' + pad(i + 1) + '</span><span>' + esc(s.nav || s.label) + '</span></a></li>';
    }).join('') + '</ol></nav>';
    /* Phones and tablets: a sticky strip of every sheet, scrollable sideways. The current sheet is marked as you scroll; tap any to jump. */
    var bar = '<div class="sb-bar sb-strip-nav" role="navigation" aria-label="Jump to sheet"><ol class="sb-snav" data-sb-snav>' + sheets.map(function (s, i) {
      return '<li><a href="#sheet-' + pad(i + 1) + '" data-sheet="' + (i + 1) + '"><b>' + pad(i + 1) + '</b> ' + esc(s.nav || s.label) + '</a></li>';
    }).join('') + '</ol><span class="sb-bar-fill" aria-hidden="true"></span></div>';
    root.classList.add('sb');
    /* The page ships a static copy of the headline and subline so the first paint is instant. Keep those exact nodes when the renderer takes over, so the largest-paint element is not replaced. */
    var keep = [root.querySelector('#sb-h1'), root.querySelector('.sb-subline')];
    root.innerHTML = bar + '<div class="sb-layout">' + rail + '<div class="sb-main">' + sheet(sheets[0], 0, total) + '</div></div>';
    main = root.querySelector('.sb-main');
    keep.forEach(function (oldEl) {
      if (!oldEl) return;
      var fresh = root.querySelector(oldEl.id ? '#' + oldEl.id : '.sb-subline');
      if (fresh && fresh.textContent === oldEl.textContent) fresh.parentNode.replaceChild(oldEl, fresh);
    });
    rendered = 1;
  }

  /* ═══ Interactions ══════════════════════════════════════════════════ */
  /* Close any open callout tooltip (tap elsewhere, scroll, or Esc). */
  function closeTips() {
    document.querySelectorAll('.sb-co-tip').forEach(function (t) {
      var fig = t.closest('.sb-fig');
      if (fig) fig.querySelectorAll('.is-hot').forEach(function (el) { el.classList.remove('is-hot'); });
      t.remove();
    });
  }
  if (!window.__sbTipsBound) {
    window.__sbTipsBound = true;
    document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.sb-co-btn, .sb-co-tip')) closeTips(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeTips(); });
    window.addEventListener('scroll', function () { if (document.querySelector('.sb-co-tip')) closeTips(); }, { passive: true });
  }
  function initCallouts(scope) {
    (scope || document).querySelectorAll('.sb-fig').forEach(function (fig) {
      function hot(n, on) { fig.querySelectorAll('[data-n="' + n + '"]').forEach(function (el) { el.classList.toggle('is-hot', on); }); }
      fig.querySelectorAll('.sb-co-btn').forEach(function (b) {
        var n = b.parentNode.getAttribute('data-n');
        ['mouseenter', 'focus'].forEach(function (ev) { b.addEventListener(ev, function () { hot(n, true); }); });
        ['mouseleave', 'blur'].forEach(function (ev) { b.addEventListener(ev, function () { hot(n, false); }); });
        b.addEventListener('click', function (ev) {
          /* Touch screens: show the note as a tooltip right at the button (no hover there). */
          if (window.matchMedia('(hover: none)').matches) {
            ev.stopPropagation();
            var open = fig.querySelector('.sb-co-tip');
            var same = open && open.getAttribute('data-for') === n;
            closeTips();
            if (same) return;
            var t = document.createElement('div');
            t.className = 'sb-co-tip'; t.setAttribute('role', 'tooltip'); t.setAttribute('data-for', n);
            t.id = fig.id + '-tip';
            t.textContent = n + '. ' + (b.getAttribute('title') || '').replace(/^\d+\.\s*/, '');
            var frame = b.closest('.sb-fig-frame') || fig;
            frame.appendChild(t);
            var fr = frame.getBoundingClientRect(), br = b.getBoundingClientRect();
            var w = Math.min(260, fr.width - 16);
            t.style.width = w + 'px';
            var x = br.left - fr.left + br.width / 2 - w / 2;
            t.style.left = Math.max(8, Math.min(fr.width - w - 8, x)) + 'px';
            var below = br.top - fr.top < t.offsetHeight + 16;
            t.style.top = (below ? br.bottom - fr.top + 8 : br.top - fr.top - t.offsetHeight - 8) + 'px';
            t.classList.toggle('is-below', below);
            b.setAttribute('aria-describedby', t.id); hot(n, true); fig.__tip = n;
            return;
          }
          var li = fig.querySelector('.sb-notes li[data-n="' + n + '"]');
          if (li) li.scrollIntoView({ block: 'nearest', behavior: reduce ? 'auto' : 'smooth' });
        });
      });
      fig.querySelectorAll('.sb-notes li').forEach(function (li) {
        var n = li.getAttribute('data-n');
        li.addEventListener('mouseenter', function () { hot(n, true); });
        li.addEventListener('mouseleave', function () { hot(n, false); });
      });
    });
  }
  function initDraw(scope) {
    var hosts = (scope || document).querySelectorAll('[data-draw]');
    if (reduce || !('IntersectionObserver' in window)) { hosts.forEach(function (h) { h.classList.add('is-in'); }); return; }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.25 });
    hosts.forEach(function (h) { io.observe(h); });
  }
  function initNav() {
    var links = Array.prototype.slice.call(document.querySelectorAll('.sb-rail a, .sb-snav a'));
    var barText = document.querySelector('[data-sb-bartext]'), bar = document.querySelector('.sb-bar');
    var snav = document.querySelector('[data-sb-snav]'), lastCur = -1;
    if (snav) {
      snav.scrollLeft = 0;
      /* mouse wheel scrolls the strip sideways (trackpads and touch already do) */
      snav.addEventListener('wheel', function (e) {
        if (snav.scrollWidth <= snav.clientWidth || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        e.preventDefault(); snav.scrollLeft += e.deltaY;
      }, { passive: false });
      /* the user is browsing the strip: don't re-centre it under them for a moment */
      var userAt = 0;
      ['wheel', 'touchstart', 'pointerdown'].forEach(function (ev) { snav.addEventListener(ev, function () { userAt = Date.now(); }, { passive: true }); });
      snav.__busy = function () { return Date.now() - userAt < 1500; };
    }
    var hdr = document.getElementById('site-header'), ticking = false;
    function sync() {
      var sheets = document.querySelectorAll('.sb-sheet');
      document.body.style.setProperty('--sb-hdr', (hdr ? hdr.offsetHeight : 64) + 'px');
      var y = window.innerHeight * 0.35, cur = 0;
      for (var i = 0; i < sheets.length; i++) { if (sheets[i].getBoundingClientRect().top <= y) cur = i; }
      var doc = document.documentElement;
      if (rendered >= total && window.innerHeight + window.scrollY >= doc.scrollHeight - 4) cur = total - 1;
      links.forEach(function (a) { if (+a.getAttribute('data-sheet') === cur + 1) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (barText) barText.innerHTML = 'Sheet <b>' + pad(cur + 1) + '</b> / ' + pad(total) + ' \u2014 ' + esc(D.sheets[cur].nav || D.sheets[cur].label);
      /* keep the current sheet's chip in view inside the strip (scrolls the strip only, never the page) */
      if (snav && cur !== lastCur && !(snav.__busy && snav.__busy())) {
        lastCur = cur;
        var chip = snav.querySelector('a[data-sheet="' + (cur + 1) + '"]');
        if (chip && snav.scrollWidth > snav.clientWidth) {
          /* measure the chip against the strip itself; sheet 01 always sits at the start */
          var cr = chip.getBoundingClientRect(), sr = snav.getBoundingClientRect();
          var left = cur === 0 ? 0 : snav.scrollLeft + (cr.left - sr.left) - (snav.clientWidth - cr.width) / 2;
          try { snav.scrollTo({ left: Math.max(0, left), behavior: reduce ? 'auto' : 'smooth' }); } catch (e) { snav.scrollLeft = left; }
        }
      }
      var max = doc.scrollHeight - window.innerHeight;
      if (bar) bar.style.setProperty('--sb-prog', max > 0 ? Math.min(1, window.scrollY / max).toFixed(3) : 0);
      ticking = false;
    }
    function onScroll() { if (!ticking) { ticking = true; raf(sync); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    links.forEach(function (a) { a.addEventListener('click', function () { flush(); }); });   // rail jumps need every sheet rendered
    sync();
    return onScroll;
  }

  /* ─── boot ─────────────────────────────────────────────────────────── */
  render();
  initScope(main);
  var onScroll = initNav();
  document.documentElement.classList.add('sb-ready');
  if (/^#(sheet|fig)-/.test(location.hash)) {
    flush();
    var target = document.getElementById(location.hash.slice(1));
    if (target) target.scrollIntoView();
  } else {
    /* Stream the remaining sheets in after first paint, one per idle slice. */
    raf(function () { raf(function () {
      (function step() {
        if (rendered >= total) { onScroll(); return; }
        addSheet(rendered);
        onScroll();
        schedule(step);
      })();
    }); });
  }
})();
