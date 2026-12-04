/* ══════════════════════════════════════════════════════════════════════
   ENGINEER'S SKETCHBOOK · extra components
   Loaded only by pages that use them (before sketchbook.js, deferred), so the other case studies stay light.
   sketchbook.js hands unknown block types to SBX.render() and calls SBX.init() on every sheet it adds.

   Components: MagazineReader (one page at a time, page-flip) · FrameworkWheel · ProbeKit · Funnel · ValueMap · QuoteGroups · Clusters
   · ProductLine · BizModel · ProofLine · Evidence (SousChef product line)
   ══════════════════════════════════════════════════════════════════════ */
(function () {
  'use strict';
  var SBX = window.SBX = window.SBX || {};
  var R = {};            // block renderers by type
  var H = null;          // helpers handed over by sketchbook.js
  var uid = 0;
  var MAGS = [], WHEELS = [];

  SBX.render = function (b, h) { H = h; return R[b.type] ? R[b.type](b) : ''; };
  SBX.init = function (scope, h) { H = h; initMags(scope); initWheels(scope); };

  function esc(s) { return H.esc(s); }
  function rich(s) { return H.rich(s); }
  function reduced() { return H.reduce; }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  /* ═══ ValueMap: research says → value (red pen) → brand decision ═══════════════ */
  R.valueMap = function (b) {
    return '<ol class="sbx-vm" aria-label="' + esc(b.label || 'From research to brand decisions') + '">' + b.rows.map(function (r) {
      return '<li class="sbx-vm-row" data-draw>' +
        '<div class="sbx-vm-c sbx-vm-c--r"><span class="sbx-vm-k">Research says</span><p>' + rich(r.research) + '</p>' +
          (r.source ? '<span class="sbx-code" title="Participant code">' + esc(r.source) + '</span>' : '') + '</div>' +
        '<span class="sbx-vm-arrow" aria-hidden="true">\u2192</span>' +
        '<div class="sbx-vm-c sbx-vm-c--v"><span class="sbx-vm-k">Value</span><p class="sbx-vm-val">' + rich('{{' + r.value + '}}') + '</p></div>' +
        '<span class="sbx-vm-arrow" aria-hidden="true">\u2192</span>' +
        '<div class="sbx-vm-c sbx-vm-c--d"><span class="sbx-vm-k">Brand decision</span><p>' + rich(r.decision) + '</p>' +
          (r.link ? '<a class="sbx-vm-link" href="' + esc(r.link.href) + '">' + esc(r.link.label) + ' <span aria-hidden="true">\u2192</span></a>' : '') + '</div>' +
      '</li>';
    }).join('') + '</ol>' + (b.foot ? '<p class="sb-foot sbx-vm-foot">' + rich(b.foot) + '</p>' : '');
  };

  /* ═══ QuoteGroups: short quotes under headings, always by participant code ═══ */
  R.quoteGroups = function (b) {
    return '<div class="sbx-qg">' + b.groups.map(function (g) {
      return '<div class="sbx-qg-g"><h3 class="sbx-qg-h">' + esc(g.title) + '</h3><ul>' + g.items.map(function (q) {
        if (q.chips) {
          return '<li class="sbx-qg-chips"><span class="sbx-qg-lbl">' + esc(q.label) + '</span><ul class="sbx-chips">' + q.chips.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></li>';
        }
        return '<li><blockquote class="sbx-q"><p>\u201C' + rich(q.text) + '\u201D</p><p class="sbx-q-c"><span class="sbx-code" title="Participant code">' + esc(q.code) + '</span>' + (q.where ? ' <span class="sbx-q-w">' + esc(q.where) + '</span>' : '') + '</p></blockquote></li>';
      }).join('') + '</ul></div>';
    }).join('') + '</div>' + (b.note ? '<p class="sb-foot">' + esc(b.note) + '</p>' : '');
  };

  /* ═══ Clusters: affinity notes. One green "I feel" note, its tags, and the pink findings under it ═══ */
  function clusterHtml(c, compact, n) {
    return '<article class="sbx-cl' + (compact ? ' sbx-cl--c' : '') + '" aria-label="' + esc(c.title) + '">' +
      (n ? '<span class="sbx-cl-n">Cluster ' + pad2(n) + '</span>' : '') +
      '<p class="sbx-note sbx-note--g">' + esc(c.green) + '</p>' +
      '<ul class="sbx-tags" aria-label="Themes">' + c.tags.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul>' +
      '<ul class="sbx-notes">' + c.pink.map(function (p) { return '<li class="sbx-note sbx-note--p">' + esc(p) + '</li>'; }).join('') + '</ul></article>';
  }
  R.clusters = function (b) {
    var order = b.order || Object.keys(b.items);
    return '<div class="sbx-cls">' + order.map(function (id, i) { return clusterHtml(b.items[id], false, i + 1); }).join('') + '</div>' + (b.note ? '<p class="sb-foot">' + esc(b.note) + '</p>' : '');
  };

  /* ═══ ProbeKit: the cultural probe kit as an annotated spread, plus the guide prompts ═══ */
  R.probeKit = function (b) {
    var fig = H.figure({
      id: b.id, title: b.title, maxw: b.maxw, img: b.img,
      callouts: b.parts.map(function (p) { return { x: p.x, y: p.y, dir: p.dir, len: p.len, label: '**' + p.name + '**: ' + p.purpose }; })
    });
    return '<div class="sbx-pk">' + fig +
      '<div class="sbx-pk-guide"><p class="sb-label sb-sub">' + esc(b.promptsTitle || 'Guide: the ten prompts') + '</p>' +
      '<ol class="sbx-prompts">' + b.prompts.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ol></div></div>';
  };

  /* --- MagazineReader: ONE book page at a time, with a real page turn ------------------------------
     Pages are single book pages (cover, printed 1 to 53, back cover), never spreads, on every screen size.
     The page turn uses St.PageFlip (MIT, assets/vendor/page-flip/) in single-page (portrait) mode: the page curls from the edge with a moving shadow,
     and the next page shows underneath, in about 600 ms. With prefers-reduced-motion, or if the library did not load, pages swap instantly.
     Controls: drag a page corner, swipe, tap the left or right edge of the page, Prev / Next, arrow keys. Tap the middle (or press Z) to zoom. */
  R.magazine = function (b) {
    var id = 'sbxm' + (++uid);
    MAGS.push({ cfg: b, id: id });
    var idx = MAGS.length - 1, tot = b.printedTotal;
    return '<div class="sbx-mag-host"><div class="sbx-mag" id="' + id + '" data-mag="' + idx + '" role="region" aria-label="' + esc(b.label) + '">' +
      '<div class="sbx-mag-head" role="toolbar" aria-label="Magazine tools">' +
        '<p class="sbx-mag-title">' + esc(b.label) + '</p>' +
        '<div class="sbx-mag-tools">' +
          '<button type="button" class="sbx-tool" data-act="text" aria-expanded="false" aria-controls="' + id + '-text"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 6h16M4 10h16M4 14h10M4 18h7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg><span data-lbl>Read as text</span></button>' +
          '<button type="button" class="sbx-tool" data-act="full" aria-pressed="false"><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span data-lbl>Full screen</span></button>' +
          '<a class="sbx-tool" href="' + esc(b.pdf) + '" download><svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M12 4v11M7 10l5 5 5-5M5 20h14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg><span data-lbl>PDF</span></a>' +
        '</div>' +
      '</div>' +
      '<div class="sbx-mag-stage" data-stage role="group" tabindex="0" aria-label="Magazine, shown as an open book on wide screens and one page at a time on narrow ones. Left and right arrow keys turn the page, Z zooms, Home goes to the cover, End to the back cover." aria-keyshortcuts="ArrowLeft ArrowRight Z Home End">' +
        '<div class="sbx-book" data-book></div>' +
      '</div>' +
      '<p class="sb-sr" data-alt aria-live="off"></p>' +
      '<div class="sbx-mag-nav" role="toolbar" aria-label="Turn pages">' +
        '<button type="button" class="sbx-nav-btn" data-act="prev" aria-label="Previous page"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Prev</span></button>' +
        '<div class="sbx-mag-mid"><p class="sbx-mag-count" role="status" aria-live="polite" aria-atomic="true"><span data-count>Cover</span> <span class="sbx-mag-pp" data-pp></span></p>' +
          '<form class="sbx-mag-go" data-go><label for="' + id + '-go">Go to</label><input id="' + id + '-go" type="number" inputmode="numeric" min="1" max="' + tot + '" value="1"><button type="submit" class="sbx-go-btn">Go</button></form>' +
          '<button type="button" class="sbx-resume" data-act="resume" hidden></button></div>' +
        '<button type="button" class="sbx-nav-btn sbx-nav-btn--next" data-act="next" aria-label="Next page"><span>Next</span><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg></button>' +
      '</div>' +
      '<div class="sbx-mag-thumbs" data-thumbs role="group" aria-label="Page thumbnails (scrolls sideways)">' + b.pages.map(function (p) {
        return '<button type="button" class="sbx-th' + (p.added ? ' sbx-th--new' : '') + '" data-i="' + p.i + '" tabindex="-1" aria-label="' + (p.i === 0 ? 'Go to the cover' : 'Go to page ' + p.n + (p.i === b.pages.length - 1 ? ', back cover' : '')) + '"><img src="' + esc(b.thumbBase + p.th + '.webp') + '" alt="" width="' + p.tw + '" height="' + p.th_h + '" loading="lazy" decoding="async"><span aria-hidden="true">' + (p.i === 0 ? 'C' : p.n) + '</span></button>';
      }).join('') + '</div>' +
      '<div class="sbx-mag-text" id="' + id + '-text" data-text role="region" aria-label="Magazine text, page by page" tabindex="0" hidden></div>' +
      (b.credits && b.credits.length ? '<aside class="sbx-credits" aria-label="Credits as printed"><p class="sb-label">Credits, as printed</p><ul>' + b.credits.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul></aside>' : '') +
      (b.note ? '<p class="sbx-mag-note">' + rich(b.note) + '</p>' : '') +
      '<dialog class="sbx-zoom" data-zoom aria-label="Page, full size">' +
        '<div class="sbx-zoom-bar"><span class="sbx-zoom-t" data-ztitle></span>' +
          '<button type="button" class="sbx-btn" data-z="out" aria-label="Zoom out">\u2212</button>' +
          '<button type="button" class="sbx-btn" data-z="fit">Fit</button>' +
          '<button type="button" class="sbx-btn" data-z="in" aria-label="Zoom in">+</button>' +
          '<button type="button" class="sbx-btn sbx-btn--close" data-z="close">Close</button></div>' +
        '<div class="sbx-zoom-view" data-zview tabindex="0" role="group" aria-label="Zoomable page. Drag to move, pinch or use plus and minus to zoom. Escape closes."><img data-zimg alt="" draggable="false"></div>' +
      '</dialog>' +
    '</div></div>';
  };

  function initMags(scope) {
    (scope || document).querySelectorAll('.sbx-mag').forEach(function (root) {
      if (root.__sbx) return; root.__sbx = true;
      var cfg = MAGS[+root.getAttribute('data-mag')].cfg, P = cfg.pages, N = P.length, LAST = N - 1;
      var M = { cur: 0, moved: false, built: false, busy: false };
      var $ = function (s) { return root.querySelector(s); };
      var stage = $('[data-stage]'), book = $('[data-book]'), thumbs = $('[data-thumbs]'), countEl = $('[data-count]'), ppEl = $('[data-pp]'), altEl = $('[data-alt]');
      var prevB = $('[data-act="prev"]'), nextB = $('[data-act="next"]'), resumeB = $('[data-act="resume"]'), fullB = $('[data-act="full"]');
      var textB = $('[data-act="text"]'), textEl = $('[data-text]'), goForm = $('[data-go]'), goIn = goForm.querySelector('input');
      var key = 'sbx:mag:' + (cfg.storageKey || cfg.label);
      var rmq = window.matchMedia('(prefers-reduced-motion: reduce)');
      var RATIO = cfg.pageH / cfg.pageW;
      var pf = null, imgs = [], els = [], plainImg = null, mode = '', W = 0, HH = 0, unbind = [];

      function src(i) { return cfg.pageBase + P[i].img + '.webp'; }
      function usePlain() { return rmq.matches || !(window.St && window.St.PageFlip); }
      /* Book view: two facing pages on wide screens (the magazine was designed as spreads), one page on narrow screens.
         The cover stands alone on the right; the back cover alone on the left, like a real magazine. */
      function spreadMode() { return Math.min(stage.clientWidth || Infinity, root.clientWidth || Infinity, window.innerWidth) >= 760; }
      function calc() {
        var fs = document.fullscreenElement === root;
        var avail = Math.min(stage.clientWidth || Infinity, root.clientWidth || Infinity, window.innerWidth - 40) - 28;
        var two = spreadMode(), cols = two ? 2 : 1;
        var maxH = fs ? window.innerHeight - 170 : Math.max(420, window.innerHeight * 0.82);
        var w = Math.min(fs ? 760 : 560, Math.max(240, avail / cols), maxH / RATIO);
        return [Math.floor(w), Math.round(Math.floor(w) * RATIO), two];
      }
      function pageEl(i) {
        var d = document.createElement('div'), im = document.createElement('img');
        d.className = 'sbx-pgel'; d.setAttribute('data-density', 'soft');
        im.alt = P[i].alt; im.width = cfg.pageW; im.height = cfg.pageH; im.decoding = 'async'; im.draggable = false;
        im.setAttribute('data-src', src(i)); imgs[i] = im; d.appendChild(im); els[i] = d; return d;
      }
      function loadAround(i) {
        for (var k = i - 2; k <= i + 2; k++) {
          var im = imgs[k]; if (k < 0 || k > LAST || !im) continue;
          if (!im.getAttribute('src')) im.setAttribute('src', im.getAttribute('data-src'));
        }
      }
      function label(i) {
        if (i === 0) return { txt: 'Cover', pp: '' };
        if (root.classList.contains('sbx-mag--spread') && i < LAST) {
          var a = (i % 2 === 1) ? i : i - 1, b2 = Math.min(a + 1, LAST - 1);
          var add = (P[a] && P[a].added) || (P[b2] && P[b2].added);
          return { txt: (a === b2 ? 'Page ' + P[a].n : 'Pages ' + P[a].n + '\u2013' + P[b2].n) + ' / ' + cfg.printedTotal, pp: add ? '(added 2026)' : '' };
        }
        return { txt: 'Page ' + P[i].n + ' / ' + cfg.printedTotal, pp: i === LAST ? '(back cover)' : (P[i].added ? '(added 2026)' : '') };
      }
      function show(i, silent) {
        i = Math.max(0, Math.min(LAST, i | 0)); M.cur = i;
        if (mode === 'plain' && plainImg) {
          plainImg.alt = P[i].alt; plainImg.src = src(i);
          [i - 1, i + 1, i + 2].forEach(function (k) { if (k >= 0 && k <= LAST) { var x = new Image(); x.src = src(k); } });
        } else { loadAround(i); var sp = root.classList.contains('sbx-mag--spread'), pa = (i % 2 === 1) ? i : i - 1; els.forEach(function (e, k) { var vis = k === i || (sp && i > 0 && i < LAST && (k === pa || k === pa + 1)); if (e) e.setAttribute('aria-hidden', vis ? 'false' : 'true'); }); if (sp) loadAround(i + 1); }
        var c = label(i);
        countEl.textContent = c.txt; ppEl.textContent = c.pp; goIn.value = P[i].n || 1;
        altEl.textContent = P[i].alt;
        prevB.setAttribute('aria-disabled', i === 0 ? 'true' : 'false');
        nextB.setAttribute('aria-disabled', i === LAST ? 'true' : 'false');
        thumbs.querySelectorAll('.sbx-th').forEach(function (t) {
          var on = +t.getAttribute('data-i') === i;
          if (on) { t.setAttribute('aria-current', 'page'); t.tabIndex = 0; } else { t.removeAttribute('aria-current'); t.tabIndex = -1; }
        });
        var cur = thumbs.querySelector('.sbx-th[aria-current]');
        if (cur) thumbs.scrollTo({ left: Math.max(0, cur.offsetLeft - (thumbs.clientWidth - cur.offsetWidth) / 2), behavior: (rmq.matches || silent) ? 'auto' : 'smooth' });
        if (M.moved) { try { localStorage.setItem(key, String(i)); } catch (e) {} }
      }
      function destroyView() {
        unbind.forEach(function (f) { f(); }); unbind = [];
        if (pf) { try { pf.destroy(); } catch (e) {} pf = null; }
        book.innerHTML = ''; imgs = []; els = []; plainImg = null; M.busy = false;
      }
      function build(start) {
        destroyView();
        var d = calc(); W = d[0]; HH = d[1]; var TWO = d[2] && !usePlain();
        book.style.width = (TWO ? W * 2 : W) + 'px'; book.style.height = HH + 'px';
        root.classList.toggle('sbx-mag--spread', TWO);
        mode = usePlain() ? 'plain' : 'flip';
        root.classList.toggle('sbx-mag--plain', mode === 'plain');
        if (mode === 'flip') {
          var host = document.createElement('div'); host.className = 'sbx-flip'; host.style.width = (TWO ? W * 2 : W) + 'px'; host.style.height = HH + 'px'; book.appendChild(host);
          var list = []; for (var i = 0; i <= LAST; i++) list.push(pageEl(i));
          pf = new window.St.PageFlip(host, {
            width: W, height: HH, size: 'fixed', autoSize: false, usePortrait: !TWO, showCover: TWO, startPage: start,
            drawShadow: true, maxShadowOpacity: 0.55, flippingTime: 600, swipeDistance: 24,
            mobileScrollSupport: true, clickEventForward: false, disableFlipByClick: true, useMouseEvents: true, showPageCorners: true
          });
          pf.loadFromHTML(list);
          pf.on('flip', function (e) { show(e.data); });
          pf.on('changeState', function (e) { M.busy = (e.data === 'flipping' || e.data === 'user_fold'); });
          /* Drag-to-turn assist. In single-page mode page-flip only completes a turn when the dragged corner passes the page's left edge (its "spine"),
             so a half-way drag snaps back. Here a drag of about a third of the page completes the turn: just before page-flip handles the release,
             push the fold past the spine. A short drag still snaps back. */
          var dst = null;
          var pt = function (e) { var t = (e.changedTouches && e.changedTouches[0]) || e; return { x: t.clientX, y: t.clientY }; };
          var onDown = function (e) { var r = book.getBoundingClientRect(), q = pt(e); dst = { x: q.x, y: q.y, left: r.left, w: r.width }; };
          var onUp = function (e) {
            var d = dst; dst = null; if (!d || !pf || pf.getState() !== 'user_fold') return;
            var q = pt(e), r = book.getBoundingClientRect(), dx = q.x - d.x, back = (d.x - d.left) < d.w * 0.2;
            if (Math.abs(dx) < d.w * 0.33 || (back ? dx < 0 : dx > 0)) return;
            pf.userMove({ x: back ? r.width + 60 : -60, y: q.y - r.top }, false);
          };
          host.addEventListener('mousedown', onDown, true); host.addEventListener('touchstart', onDown, { capture: true, passive: true });
          window.addEventListener('mouseup', onUp, true); window.addEventListener('touchend', onUp, true);
          unbind.push(function () { host.removeEventListener('mousedown', onDown, true); host.removeEventListener('touchstart', onDown, true); window.removeEventListener('mouseup', onUp, true); window.removeEventListener('touchend', onUp, true); });
        } else {
          var wrap = document.createElement('div'); wrap.className = 'sbx-plain'; wrap.style.width = W + 'px'; wrap.style.height = HH + 'px';
          plainImg = document.createElement('img'); plainImg.width = cfg.pageW; plainImg.height = cfg.pageH; plainImg.decoding = 'async'; plainImg.draggable = false;
          wrap.appendChild(plainImg); book.appendChild(wrap);
        }
        M.built = true;
        show(start, true);
      }
      function step(d) {
        var t = M.cur + d; if (t < 0 || t > LAST || M.busy) return;
        M.moved = true;
        if (mode === 'flip' && pf) {
          /* page-flip ignores programmatic flips while disableFlipByClick is on and the start point is off a corner (always true going back in portrait mode);
             real clicks must stay off (edge taps and zoom are ours), so switch it on for this one call only */
          var st = pf.getSettings(), was = st.disableFlipByClick; st.disableFlipByClick = false;
          try { if (d > 0) pf.flipNext('bottom'); else pf.flipPrev('bottom'); } finally { st.disableFlipByClick = was; }
        } else show(t);
      }
      function jump(i, quiet) {
        i = Math.max(0, Math.min(LAST, i | 0)); if (M.busy) return;
        M.moved = !quiet;
        if (mode === 'flip' && pf) { pf.turnToPage(i); show(i, quiet); } else show(i, quiet);
      }
      function jumpPrinted(n) { jump(n <= 0 ? 0 : Math.min(cfg.printedTotal, n)); }

      /* build once the reader is near the viewport (sheets render lazily), then keep it in step with the layout */
      var rt = null;
      function relayout() { if (!M.built) return; clearTimeout(rt); rt = setTimeout(function () { var d = calc(); if (Math.abs(d[0] - W) > 3 || d[2] !== root.classList.contains('sbx-mag--spread') || (usePlain() !== (mode === 'plain'))) build(M.cur); }, 160); }
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (es, io) { if (es[0].isIntersecting) { io.disconnect(); build(M.cur); } }, { rootMargin: '600px 0px' }).observe(root);
      } else { build(0); }
      window.addEventListener('resize', relayout);
      document.addEventListener('fullscreenchange', relayout);
      if (rmq.addEventListener) rmq.addEventListener('change', function () { if (M.built) build(M.cur); }); else if (rmq.addListener) rmq.addListener(function () { if (M.built) build(M.cur); });
      show(0, true);

      /* resume */
      try {
        var saved = parseInt(localStorage.getItem(key), 10);
        if (saved > 1 && saved <= LAST) { resumeB.hidden = false; resumeB.textContent = 'Resume at page ' + P[saved].n; resumeB.onclick = function () { if (!M.built) build(saved); else jump(saved); resumeB.hidden = true; stage.focus({ preventScroll: true }); }; }
      } catch (e) {}

      /* buttons */
      prevB.addEventListener('click', function () { if (!M.built) build(0); step(-1); });
      nextB.addEventListener('click', function () { if (!M.built) build(0); step(1); });
      goForm.addEventListener('submit', function (e) { e.preventDefault(); if (!M.built) build(0); jumpPrinted(parseInt(goIn.value, 10) || 1); });
      thumbs.addEventListener('click', function (e) { var t = e.target.closest('.sbx-th'); if (t) { if (!M.built) build(0); jump(+t.getAttribute('data-i')); } });

      /* keyboard: arrow keys anywhere in the reader except text fields, the text panel and the zoom dialog */
      root.addEventListener('keydown', function (e) {
        var t = e.target;
        if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.closest('[data-text]') || t.closest('dialog')) return;
        if (e.ctrlKey || e.metaKey || e.altKey) return;
        var k = e.key;
        if (k === 'ArrowRight' || k === 'PageDown') { step(1); e.preventDefault(); }
        else if (k === 'ArrowLeft' || k === 'PageUp') { step(-1); e.preventDefault(); }
        else if (k === 'Home') { jump(0); e.preventDefault(); }
        else if (k === 'End') { jump(LAST); e.preventDefault(); }
        else if (k === 'z' || k === 'Z') { openZoom(M.cur); e.preventDefault(); }
      });

      /* pointer: a tap on the left or right edge of the PAGE turns it, a tap in the middle zooms. Dragging a corner and swiping are handled by the
         page-flip library; in the plain (reduced motion) mode a swipe turns the page instantly. */
      var down = null;
      stage.addEventListener('pointerdown', function (e) { if (e.pointerType === 'mouse' && e.button !== 0) return; down = { x: e.clientX, y: e.clientY }; });
      stage.addEventListener('pointerup', function (e) {
        if (!down) return; var d = down; down = null;
        var dx = e.clientX - d.x, dy = e.clientY - d.y;
        if (mode === 'plain' && Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy) * 1.4) { step(dx < 0 ? 1 : -1); return; }
        if (Math.abs(dx) > 10 || Math.abs(dy) > 10) return;
        var r = book.getBoundingClientRect(); if (!r.width) return;
        if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) return;
        var x = (e.clientX - r.left) / r.width, sp = root.classList.contains('sbx-mag--spread');
        if (x < (sp ? 0.1 : 0.18)) { step(-1); return; }
        if (x > (sp ? 0.9 : 0.82)) { step(1); return; }
        if (sp && M.cur > 0 && M.cur < LAST) { var a = (M.cur % 2 === 1) ? M.cur : M.cur - 1; openZoom(x < 0.5 ? a : Math.min(a + 1, LAST - 1)); return; }
        openZoom(M.cur);
      });
      stage.addEventListener('pointercancel', function () { down = null; });
      stage.addEventListener('mousemove', function (e) {
        var r = book.getBoundingClientRect(), x = (e.clientX - r.left) / (r.width || 1), inside = e.clientY >= r.top && e.clientY <= r.bottom && x >= 0 && x <= 1;
        stage.setAttribute('data-edge', !inside ? '' : x < 0.18 ? (M.cur > 0 ? 'prev' : '') : x > 0.82 ? (M.cur < LAST ? 'next' : '') : '');
      });
      stage.addEventListener('mouseleave', function () { stage.removeAttribute('data-edge'); });

      /* read as text (built on first open) */
      textB.addEventListener('click', function () {
        var open = textEl.hidden;
        if (open && !textEl.__built) {
          textEl.__built = true;
          textEl.innerHTML = P.map(function (pg) {
            var body = String(pg.text || '').split('\n\n').map(function (par) {
              return /^# /.test(par) ? '<h4>' + esc(par.slice(2)) + '</h4>' : '<p>' + esc(par).replace(/\n/g, '<br>') + '</p>';
            }).join('');
            var head = pg.i === 0 ? 'Cover' : 'Page ' + pg.n + ' of ' + cfg.printedTotal;
            return '<article class="sbx-tx" id="' + root.id + '-t' + pg.i + '"><h3>' + head + ' <span class="sbx-tx-pp">(' + esc(pg.label) + ')</span></h3>' + body +
              (pg.credit ? '<p class="sbx-tx-credit">Credit as printed: ' + esc(pg.credit) + '</p>' : '') + '</article>';
          }).join('');
        }
        textEl.hidden = !open; textB.setAttribute('aria-expanded', String(open));
        textB.querySelector('[data-lbl]').textContent = open ? 'Hide text' : 'Read as text';
        if (open) { var a = document.getElementById(root.id + '-t' + M.cur); if (a) textEl.scrollTop = a.offsetTop - textEl.offsetTop; textEl.focus({ preventScroll: true }); }
      });

      /* full screen */
      if (!document.fullscreenEnabled || !root.requestFullscreen) { fullB.hidden = true; }
      else {
        fullB.addEventListener('click', function () { if (document.fullscreenElement === root) document.exitFullscreen(); else root.requestFullscreen().catch(function () {}); });
        document.addEventListener('fullscreenchange', function () {
          var on = document.fullscreenElement === root;
          root.classList.toggle('is-fs', on); fullB.setAttribute('aria-pressed', String(on)); fullB.querySelector('[data-lbl]').textContent = on ? 'Exit full screen' : 'Full screen';
        });
      }

      /* zoom: full-resolution page with pinch, wheel and drag */
      var dlg = $('[data-zoom]'), zview = $('[data-zview]'), zimg = $('[data-zimg]'), ztitle = $('[data-ztitle]');
      var Z = { s: 1, x: 0, fit: 1, y: 0, nw: 0, nh: 0 };
      var pts = {}, pinch = null, drag = null;
      function apply() {
        var vw = zview.clientWidth, vh = zview.clientHeight, w = Z.nw * Z.s, h = Z.nh * Z.s;
        Z.x = w <= vw ? (vw - w) / 2 : Math.min(0, Math.max(vw - w, Z.x));
        Z.y = h <= vh ? (vh - h) / 2 : Math.min(0, Math.max(vh - h, Z.y));
        zimg.style.transform = 'translate(' + Z.x + 'px,' + Z.y + 'px) scale(' + Z.s + ')';
      }
      function fitScale() { return Math.min(zview.clientWidth / Z.nw, zview.clientHeight / Z.nh); }
      function zoomAt(f, cx, cy) {
        var ns = Math.max(Z.fit, Math.min(Math.max(2, Z.fit * 6), Z.s * f));
        Z.x = cx - (cx - Z.x) * (ns / Z.s); Z.y = cy - (cy - Z.y) * (ns / Z.s); Z.s = ns; apply();
      }
      function openZoom(i) {
        var pg = P[i]; if (!pg || !dlg.showModal) return;
        Z.nw = pg.w; Z.nh = pg.h;
        zimg.width = pg.w; zimg.height = pg.h; zimg.alt = pg.alt; zimg.src = src(i);
        ztitle.textContent = i === 0 ? 'Cover' : 'Page ' + pg.n + ' / ' + cfg.printedTotal;
        dlg.opener = document.activeElement;
        dlg.showModal();
        Z.fit = fitScale(); Z.s = Z.fit; Z.x = 0; Z.y = 0; apply();
        zview.focus({ preventScroll: true });
      }
      dlg.addEventListener('close', function () { zimg.removeAttribute('src'); if (dlg.opener && dlg.opener.focus) dlg.opener.focus({ preventScroll: true }); });
      dlg.addEventListener('click', function (e) {
        var z = e.target.closest('[data-z]');
        if (z) {
          var a = z.getAttribute('data-z'), cx = zview.clientWidth / 2, cy = zview.clientHeight / 2;
          if (a === 'close') dlg.close(); else if (a === 'in') zoomAt(1.5, cx, cy); else if (a === 'out') zoomAt(1 / 1.5, cx, cy); else { Z.s = Z.fit; Z.x = 0; Z.y = 0; apply(); }
        } else if (e.target === dlg) dlg.close();
      });
      zview.addEventListener('keydown', function (e) {
        var k = e.key, cx = zview.clientWidth / 2, cy = zview.clientHeight / 2;
        if (k === '+' || k === '=') { zoomAt(1.4, cx, cy); e.preventDefault(); }
        else if (k === '-' || k === '_') { zoomAt(1 / 1.4, cx, cy); e.preventDefault(); }
        else if (k === '0') { Z.s = Z.fit; apply(); e.preventDefault(); }
        else if (k === 'ArrowLeft') { Z.x += 60; apply(); e.preventDefault(); } else if (k === 'ArrowRight') { Z.x -= 60; apply(); e.preventDefault(); }
        else if (k === 'ArrowUp') { Z.y += 60; apply(); e.preventDefault(); } else if (k === 'ArrowDown') { Z.y -= 60; apply(); e.preventDefault(); }
      });
      zview.addEventListener('wheel', function (e) {
        e.preventDefault(); var r = zview.getBoundingClientRect();
        zoomAt(e.deltaY < 0 ? 1.18 : 1 / 1.18, e.clientX - r.left, e.clientY - r.top);
      }, { passive: false });
      zview.addEventListener('dblclick', function (e) {
        var r = zview.getBoundingClientRect();
        if (Z.s > Z.fit * 1.05) { Z.s = Z.fit; apply(); } else zoomAt(2.5, e.clientX - r.left, e.clientY - r.top);
      });
      zview.addEventListener('pointerdown', function (e) {
        zview.setPointerCapture(e.pointerId); pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        var ids = Object.keys(pts);
        if (ids.length === 2) { var a = pts[ids[0]], b2 = pts[ids[1]]; pinch = { d: Math.hypot(a.x - b2.x, a.y - b2.y) }; drag = null; }
        else drag = { x: e.clientX, y: e.clientY, ox: Z.x, oy: Z.y };
      });
      zview.addEventListener('pointermove', function (e) {
        if (!pts[e.pointerId]) return; pts[e.pointerId] = { x: e.clientX, y: e.clientY };
        var ids = Object.keys(pts);
        if (ids.length === 2 && pinch) {
          var a = pts[ids[0]], b2 = pts[ids[1]], d = Math.hypot(a.x - b2.x, a.y - b2.y), r = zview.getBoundingClientRect();
          if (pinch.d > 0) zoomAt(d / pinch.d, (a.x + b2.x) / 2 - r.left, (a.y + b2.y) / 2 - r.top);
          pinch.d = d;
        } else if (drag) { Z.x = drag.ox + (e.clientX - drag.x); Z.y = drag.oy + (e.clientY - drag.y); apply(); }
      });
      function up(e) { delete pts[e.pointerId]; pinch = null; var ids = Object.keys(pts); drag = ids.length === 1 ? { x: pts[ids[0]].x, y: pts[ids[0]].y, ox: Z.x, oy: Z.y } : null; }
      zview.addEventListener('pointerup', up); zview.addEventListener('pointercancel', up);
      window.addEventListener('resize', function () { if (dlg.open) { var was = Z.s <= Z.fit * 1.001; Z.fit = fitScale(); if (was) Z.s = Z.fit; apply(); } });
    });
  }


  /* ═══ SousChef product-line blocks: ProductLine · BizModel · ProofLine · Evidence ═════════════════ */
  function stampCls(s) { return /^\s*live\b/i.test(s || '') ? ' sb-stamp--live' : /^\s*concept\b/i.test(s || '') ? ' sb-stamp--concept' : ''; }
  function stamp(s, kind) { return s ? '<span class="sb-stamp' + (kind === 'live' ? ' sb-stamp--live' : kind === 'concept' ? ' sb-stamp--concept' : stampCls(s)) + '">' + esc(s) + '</span>' : ''; }
  function chipList(a, label) { return a && a.length ? '<ul class="sbx-chips" aria-label="' + esc(label || 'Answers') + '">' + a.map(function (c) { return '<li>' + esc(c) + '</li>'; }).join('') + '</ul>' : ''; }

  /* ProductLine: two rows (On the go, At home) of cards, plus a brand strip. Each card: image, what it is, the framework needs it answers, a status stamp. */
  R.productLine = function (b) {
    function card(c) {
      var im = c.img;
      return '<li class="sbx-pl-card"><article aria-label="' + esc(c.name) + '">' +
        (im ? '<figure class="sbx-pl-img' + (im.fit ? ' sbx-pl-img--' + im.fit : '') + '"' + (im.ratio ? ' style="aspect-ratio:' + esc(im.ratio) + '"' : '') + '><img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '"' + (im.pos ? ' style="object-position:' + esc(im.pos) + '"' : '') + ' width="' + im.w + '" height="' + im.h + '" loading="lazy" decoding="async"></figure>' : '') +
        '<div class="sbx-pl-body"><div class="sbx-pl-head"><h4>' + esc(c.name) + '</h4>' + stamp(c.status) + '</div>' +
        (c.when ? '<p class="sbx-pl-when">' + esc(c.when) + '</p>' : '') +
        '<p class="sbx-pl-text">' + rich(c.text) + '</p>' +
        (c.answers ? '<p class="sbx-pl-k">Answers</p>' + chipList(c.answers, 'Framework needs this answers') : '') +
        (c.note ? '<p class="sbx-pl-note">' + rich(c.note) + '</p>' : '') +
        (c.link ? '<a class="sbx-pl-link" href="' + esc(c.link.href) + '">' + esc(c.link.label) + ' <span aria-hidden="true">\u2192</span></a>' : '') +
        '</div></article></li>';
    }
    var rows = b.rows.map(function (r) {
      return '<section class="sbx-pl-row"><h3 class="sb-label sb-sub">' + esc(r.title) + '</h3><ul class="sbx-pl-cards sbx-pl-cards--' + r.cards.length + '">' + r.cards.map(card).join('') + '</ul></section>';
    }).join('');
    var br = b.brand;
    var brandHtml = br ? '<section class="sbx-pl-row sbx-pl-brand"><h3 class="sb-label sb-sub">' + esc(br.title) + '</h3><ul class="sbx-pl-strip">' +
      '<li class="sbx-pl-b"><p class="sbx-pl-b-t">' + esc(br.values.title) + '</p>' + chipList(br.values.items, 'Brand values') + '</li>' +
      '<li class="sbx-pl-b sbx-pl-b--logo"><img src="' + esc(br.logo.src) + '" alt="' + esc(br.logo.alt) + '" width="64" height="64" loading="lazy" decoding="async"><div><p class="sbx-pl-b-t">' + esc(br.logo.title) + ' ' + stamp(br.logo.status) + '</p>' +
        '<a class="sbx-pl-link" href="' + esc(br.logo.link.href) + '">' + esc(br.logo.link.label) + ' <span aria-hidden="true">\u2192</span></a></div></li></ul></section>' : '';
    return '<div class="sbx-pl">' + rows + brandHtml + (b.lineage ? '<p class="sb-foot sbx-pl-lineage">' + rich(b.lineage) + '</p>' : '') + '</div>';
  };

  /* Matrix: a 2 x 2 positioning chart drawn like an engineering sheet. Two labelled axes, four quadrants,
     items placed by x / y (0..100). The same data is repeated as a list for screen readers and narrow screens. */
  R.matrix = function (b) {
    var id = 'sbx-mx-' + (++uid);
    var q = b.quadrants || [];
    var qHtml = q.map(function (t, k) { return '<p class="sbx-mx-q sbx-mx-q' + (k + 1) + '">' + esc(t) + '</p>'; }).join('');
    var items = b.items.map(function (it, k) {
      var inner = '<span class="sbx-mx-pin" aria-hidden="true">' + (k + 1) + '</span>' +
        (it.img ? '<img src="' + esc(it.img.src) + '" alt="" width="' + it.img.w + '" height="' + it.img.h + '" loading="lazy" decoding="async"' + (it.img.fit ? ' style="object-fit:' + esc(it.img.fit) + '"' : '') + '>' : '') +
        '<span class="sbx-mx-name">' + esc(it.name) + '</span>' + stamp(it.status);
      var pos = 'style="--x:' + it.x + ';--y:' + it.y + '"';
      return it.href ? '<a class="sbx-mx-item" href="' + esc(it.href) + '" ' + pos + ' aria-describedby="' + id + '-d' + k + '">' + inner + '</a>'
                     : '<div class="sbx-mx-item" ' + pos + '>' + inner + '</div>';
    }).join('');
    var list = '<ol class="sbx-mx-list">' + b.items.map(function (it, k) {
      return '<li id="' + id + '-d' + k + '"><b>' + esc(it.name) + '</b> ' + stamp(it.status) + ' <span>' + rich(it.text) + '</span></li>';
    }).join('') + '</ol>';
    return '<figure class="sbx-mx" role="group" aria-labelledby="' + id + '-c">' +
      '<div class="sbx-mx-chart">' +
        '<div class="sbx-mx-plot">' + qHtml + items + '</div>' +
        '<p class="sbx-mx-xl"><span>' + esc(b.x[0]) + '</span><b>' + esc(b.x[2] || '') + '</b><span>' + esc(b.x[1]) + '</span></p>' +
        '<p class="sbx-mx-yl"><span>' + esc(b.y[1]) + '</span><b>' + esc(b.y[2] || '') + '</b><span>' + esc(b.y[0]) + '</span></p>' +
      '</div>' + list +
      '<figcaption id="' + id + '-c"><span class="sb-figno">Fig. ' + esc(b.id) + '</span> ' + esc(b.title) + '</figcaption>' +
    '</figure>';
  };

  /* Spectrum: a one-axis positioning line. Category labels at both ends, items placed left to right in order,
     each with a tick down to the axis. On narrow screens the axis turns vertical (top end first). */
  R.spectrum = function (b) {
    var id = 'sbx-sp-' + (++uid), e = b.ends;
    var end = function (x, k) { return '<p class="sbx-sp-end sbx-sp-end--' + k + '"><b>' + esc(x.label) + '</b>' + (x.sub ? '<span>' + esc(x.sub) + '</span>' : '') + '</p>'; };
    var items = b.items.map(function (it, k) {
      var card = '<span class="sbx-sp-pin" aria-hidden="true">' + (k + 1) + '</span>' +
        (it.img ? '<img src="' + esc(it.img.src) + '" alt="' + esc(it.img.alt || '') + '" width="' + it.img.w + '" height="' + it.img.h + '" loading="lazy" decoding="async"' + (it.img.pos ? ' style="object-position:' + esc(it.img.pos) + '"' : '') + '>' : '') +
        '<span class="sbx-sp-body"><span class="sbx-sp-name">' + esc(it.name) + '</span>' + stamp(it.status) +
        '<span class="sbx-sp-text">' + rich(it.text) + '</span></span>';
      return '<li class="sbx-sp-item">' + (it.href ? '<a class="sbx-sp-card" href="' + esc(it.href) + '">' + card + '</a>' : '<div class="sbx-sp-card">' + card + '</div>') + '</li>';
    }).join('');
    var brand = b.brand ? '<div class="sbx-sp-brand">' + (b.brand.logo ? '<img src="' + esc(b.brand.logo) + '" alt="" width="40" height="40" loading="lazy" decoding="async">' : '') + '<p>' + rich(b.brand.text) + '</p></div>' : '';
    return '<figure class="sbx-sp" role="group" aria-labelledby="' + id + '-c">' +
      end(e[0], 'top') +
      '<ol class="sbx-sp-items" style="--n:' + b.items.length + '">' + items + '</ol>' +
      '<div class="sbx-sp-axis" aria-hidden="true"><span class="sbx-sp-line"></span><div class="sbx-sp-ends">' + end(e[0], 'a') + end(e[1], 'b') + '</div></div>' +
      end(e[1], 'bottom') + brand +
      '<figcaption id="' + id + '-c"><span class="sb-figno">Fig. ' + esc(b.id) + '</span> ' + esc(b.title) + '. Left: ' + esc(e[0].label) + '. Right: ' + esc(e[1].label) + '.</figcaption>' +
    '</figure>';
  };

  /* BizModel: a compact table. Directions, not projections: no invented numbers. */
  R.bizModel = function (b) {
    return '<div class="sbx-bm"><p class="sb-label sb-sub">' + esc(b.label) + '</p>' +
      '<table class="sbx-bm-t"><caption class="sb-sr">' + esc(b.label) + '</caption><thead><tr><th scope="col">Line</th><th scope="col">Model</th><th scope="col">Direction</th></tr></thead><tbody>' +
      b.rows.map(function (r) {
        return '<tr><th scope="row">' + esc(r.k) + '</th><td data-l="Model">' + rich(r.model) + '</td><td data-l="Direction">' + rich(r.direction) + '</td></tr>';
      }).join('') + '</tbody></table>' + (b.line ? '<p class="sb-bottomline">' + rich(b.line) + '</p>' : '') + '</div>';
  };

  /* ProofLine: one line of stamps, from concept to execution. */
  R.proofLine = function (b) {
    return '<ol class="sbx-proof" aria-label="' + esc(b.label || 'From concept to execution') + '">' + b.items.map(function (s) {
      return '<li class="sbx-proof-i">' + stamp(s.stamp, s.kind) + '<span class="sbx-proof-when">' + esc(s.when) + '</span><span class="sbx-proof-t">' + rich(s.text) + '</span></li>';
    }).join('') + '</ol>';
  };

  /* Evidence: short groups, each with one or two quotes (always by participant code), a few observed facts and, where we have one, one source. */
  R.evidence = function (b) {
    return '<div class="sbx-ev">' + b.groups.map(function (g) {
      return '<section class="sbx-ev-g"><h3 class="sbx-ev-h">' + esc(g.title) + '</h3>' +
        (g.quotes || []).map(function (q) {
          return '<blockquote class="sbx-q"><p>\u201C' + rich(q.text) + '\u201D</p><p class="sbx-q-c"><span class="sbx-code" title="Participant code">' + esc(q.code) + '</span>' + (q.where ? ' <span class="sbx-q-w">' + esc(q.where) + '</span>' : '') + '</p></blockquote>';
        }).join('') +
        (g.facts && g.facts.length ? '<ul class="sbx-ev-f">' + g.facts.map(function (f) { return '<li>' + rich(f) + '</li>'; }).join('') + '</ul>' : '') +
        (g.source ? '<p class="sbx-ev-s">' + rich(g.source) + '</p>' : '') + '</section>';
    }).join('') + '</div>' + (b.note ? '<p class="sb-foot">' + esc(b.note) + '</p>' : '');
  };

  /* ═══ FrameworkWheel ═════════════════════════════════════════════════════════ */
  var CX = 360, CY = 360;
  function polar(r, deg) { var a = deg * Math.PI / 180; return [CX + r * Math.sin(a), CY - r * Math.cos(a)]; }
  function pt(p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }
  function sector(r0, r1, a0, a1) {
    var big = (a1 - a0) > 180 ? 1 : 0;
    return 'M' + pt(polar(r1, a0)) + ' A' + r1 + ' ' + r1 + ' 0 ' + big + ' 1 ' + pt(polar(r1, a1)) + ' L' + pt(polar(r0, a1)) + ' A' + r0 + ' ' + r0 + ' 0 ' + big + ' 0 ' + pt(polar(r0, a0)) + ' Z';
  }
  function labelArc(r, a0, a1, topHalf) {
    var big = (a1 - a0) > 180 ? 1 : 0;
    return topHalf
      ? 'M' + pt(polar(r, a0)) + ' A' + r + ' ' + r + ' 0 ' + big + ' 1 ' + pt(polar(r, a1))
      : 'M' + pt(polar(r, a1)) + ' A' + r + ' ' + r + ' 0 ' + big + ' 0 ' + pt(polar(r, a0));
  }
  function isTop(mid) { return Math.cos(mid * Math.PI / 180) >= 0; }

  R.frameworkWheel = function (b) {
    var id = 'fw' + (++uid), defs = '', segs = '', nums = '', segList = [];
    function ring(items, r0, r1, a00, step, cls, fs, prefix) {
      items.forEach(function (it, i) {
        var a0 = a00 + i * step + 0.7, a1 = a00 + (i + 1) * step - 0.7, mid = (a0 + a1) / 2, rm = (r0 + r1) / 2, top = isTop(mid);
        var f = it.fs || fs, arcId = id + '-a' + prefix + i, rl = top ? rm - f * 0.34 : rm + f * 0.34;
        defs += '<path id="' + arcId + '" d="' + labelArc(rl, a0 + 1.5, a1 - 1.5, top) + '"/>';
        var num = prefix === 'o' ? String(i + 1) : String.fromCharCode(65 + i);
        var gcls = it.group ? 'fw-g--' + it.group : 'fw-g--is';
        segs += '<g class="fw-seg ' + gcls + '" data-seg="' + esc(it.id) + '" role="button" tabindex="0" aria-pressed="false" aria-label="' + esc(it.label + ', ' + it.kicker) + '">' +
          '<title>' + esc(it.label) + '</title><path class="fw-p" d="' + sector(r0, r1, a0, a1) + '"/>' +
          '<text class="fw-lbl" style="font-size:' + f + 'px"><textPath href="#' + arcId + '" startOffset="50%" text-anchor="middle">' + esc(it.label) + '</textPath></text>' +
          '<text class="fw-num" x="' + polar(rm, mid)[0].toFixed(1) + '" y="' + polar(rm, mid)[1].toFixed(1) + '" text-anchor="middle" dominant-baseline="central">' + num + '</text></g>';
        segList.push({ id: it.id, label: it.label, kicker: it.kicker, num: num, ring: prefix });
      });
    }
    ring(b.outer, 212, 300, -60, 360 / b.outer.length, 'o', b.outerFont || (b.outer.length > 10 ? 13 : 15), 'o');
    ring(b.inner, 116, 204, -(360 / b.inner.length) / 2, 360 / b.inner.length, 'i', 16, 'i');
    var gl = '';
    (b.groupOrder || ['want', 'desire', 'need']).map(function (k, j) { return [k, -60 + j * 120, 60 + j * 120]; }).forEach(function (g, i) {
      var mid = (g[1] + g[2]) / 2, top = isTop(mid), rl = top ? 316 : 331, arcId = id + '-g' + i;
      defs += '<path id="' + arcId + '" d="' + labelArc(rl, g[1] + 6, g[2] - 6, top) + '"/>';
      gl += '<text class="fw-grp fw-grp--' + g[0] + '"><textPath href="#' + arcId + '" startOffset="50%" text-anchor="middle">' + esc(b.groups[g[0]]) + '</textPath></text>';
    });
    var center = '<g class="fw-seg fw-seg--c" data-seg="center" role="button" tabindex="0" aria-pressed="true" aria-label="' + esc(b.center.label) + ', centre"><title>' + esc(b.center.label) + '</title>' +
      '<circle class="fw-p" cx="' + CX + '" cy="' + CY + '" r="104"/><text class="fw-c1" x="' + CX + '" y="' + (CY - 14) + '" text-anchor="middle">I feel</text><text class="fw-c2" x="' + CX + '" y="' + (CY + 24) + '" text-anchor="middle">satisfied</text></g>';
    WHEELS.push(b);
    var idx = WHEELS.length - 1;
    var list = '<div class="sbx-fw-list" data-fwlist hidden><p class="sbx-fw-listh">Pick a part of the wheel</p>' +
      [['Outer ring: ' + (b.groupOrder || ['want', 'desire', 'need']).map(function (k) { return b.groups[k]; }).join(', '), segList.filter(function (s) { return s.ring === 'o'; })],
       ['Middle ring: It is', segList.filter(function (s) { return s.ring === 'i'; })]].map(function (g) {
        return '<p class="sb-label sb-sub">' + esc(g[0]) + '</p><ul>' + g[1].map(function (s) {
          return '<li><button type="button" class="sbx-fw-li" data-seg="' + esc(s.id) + '" aria-pressed="false"><span class="sbx-fw-n">' + s.num + '</span><span>' + esc(s.label) + '</span><span class="sbx-fw-kk">' + esc(s.kicker) + '</span></button></li>';
        }).join('') + '</ul>';
      }).join('') + '<ul><li><button type="button" class="sbx-fw-li" data-seg="center" aria-pressed="true"><span class="sbx-fw-n">\u2605</span><span>I feel satisfied</span><span class="sbx-fw-kk">centre</span></button></li></ul></div>';
    return '<div class="sbx-fw-host"><figure class="sbx-fw" data-fw="' + idx + '"><div class="sbx-fw-grid">' +
      '<div class="sbx-fw-wheel"><svg class="sbx-fw-svg" viewBox="0 0 720 720" role="group" aria-label="' + esc(b.label) + '" focusable="false"><defs>' + defs + '</defs>' + gl + segs + center + '</svg></div>' +
      '<div class="sbx-fw-panel" data-fwpanel aria-live="polite" tabindex="-1"></div></div>' + list +
      '<figcaption>' + (b.id ? '<span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' : '') + esc(b.caption) + '</figcaption></figure></div>';
  };

  function initWheels(scope) {
    (scope || document).querySelectorAll('.sbx-fw').forEach(function (fig) {
      if (fig.__sbx) return; fig.__sbx = true;
      var b = WHEELS[+fig.getAttribute('data-fw')], panel = fig.querySelector('[data-fwpanel]'), list = fig.querySelector('[data-fwlist]');
      var all = {};
      b.outer.forEach(function (s) { all[s.id] = s; }); b.inner.forEach(function (s) { all[s.id] = s; });
      var phone = window.matchMedia('(max-width: 599px)');
      function content(id) {
        if (id === 'center') {
          return '<p class="sbx-fw-kicker">Centre</p><h3>' + esc(b.center.label) + '</h3><p class="sbx-fw-desc">' + rich(b.center.text) + '</p>' +
            '<ol class="sbx-fw-how">' + b.how.map(function (h) { return '<li><span>' + rich(h) + '</span></li>'; }).join('') + '</ol>';
        }
        var s = all[id];
        if (s.answers || s.note) {
          return '<p class="sbx-fw-kicker">' + esc(s.kicker) + '</p><h3>' + esc(s.label) + '</h3><p class="sbx-fw-desc">' + rich(s.text) + '</p>' +
            (s.answers ? '<p class="sb-label sb-sub">' + esc(b.answersLabel || 'Answered by') + '</p>' + (s.answers.length ? '<ul class="sbx-fw-ans">' + s.answers.map(function (a) { return '<li>' + (a.href ? '<a class="sb-link" href="' + esc(a.href) + '">' + esc(a.label) + '</a>' : esc(a.label || a)) + '</li>'; }).join('') + '</ul>' : '<p class="sb-foot">Open: nothing in the product line answers this yet.</p>') : '') +
            (s.note ? '<p class="sb-foot">' + rich(s.note) + '</p>' : '');
        }
        var cls = (s.clusters || []).map(function (cid) { return clusterHtml(b.clusters[cid], true); }).join('');
        return '<p class="sbx-fw-kicker">' + esc(s.kicker) + '</p><h3>' + esc(s.label) + '</h3><p class="sbx-fw-desc">\u201C' + esc(s.text) + '\u201D</p>' +
          '<p class="sb-label sb-sub">Greens behind it</p>' + (cls || '<p class="sb-foot">No cluster mapped.</p>');
      }
      function select(id, fromList) {
        fig.querySelectorAll('.fw-seg').forEach(function (g) { var on = g.getAttribute('data-seg') === id; g.setAttribute('aria-pressed', String(on)); g.classList.toggle('is-sel', on); });
        fig.querySelectorAll('.sbx-fw-li').forEach(function (l) { l.setAttribute('aria-pressed', String(l.getAttribute('data-seg') === id)); });
        panel.innerHTML = content(id);
        if (fromList && phone.matches) panel.scrollIntoView({ block: 'nearest', behavior: reduced() ? 'auto' : 'smooth' });
      }
      fig.addEventListener('click', function (e) { var g = e.target.closest('[data-seg]'); if (g) select(g.getAttribute('data-seg'), !!e.target.closest('.sbx-fw-li')); });
      fig.addEventListener('keydown', function (e) {
        var g = e.target.closest && e.target.closest('.fw-seg');
        if (g && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); select(g.getAttribute('data-seg')); }
      });
      function mode() {
        var p = phone.matches, svg = fig.querySelector('.sbx-fw-svg');
        list.hidden = !p;
        svg.parentNode.setAttribute('aria-hidden', p ? 'true' : 'false');
        fig.querySelectorAll('.fw-seg').forEach(function (g) { g.tabIndex = p ? -1 : 0; });
      }
      mode();
      if (phone.addEventListener) phone.addEventListener('change', mode); else if (phone.addListener) phone.addListener(mode);
      select('center');
    });
  }
})();
