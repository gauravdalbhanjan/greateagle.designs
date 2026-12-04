/* Executive Metrics page components. Loaded only by home/executive-metrics.html.
   Registers four block types on window.SBX, chaining any renderer already there:
     problemOpp     what was going wrong | how I turned it into opportunities
     quoteFigure    image on the left, quote on the right, one component
     methodColumns  two columns of method cards with highlighted titles
     productCard    a live dashboard product card with kit-style callouts
   The productCard callouts reuse the kit's .sb-co / .sb-co-btn / .sb-notes markup,
   so sketchbook.js wires hover highlighting and touch tooltips the same way as
   every other annotated figure. All text comes from the page data and is escaped. */
(function () {
  var SBX = window.SBX = window.SBX || {};
  var prevRender = SBX.render, prevInit = SBX.init;
  var H;

  /* ── problemOpp ─────────────────────────────────────────────────── */
  function problemOpp(b) {
    var esc = H.esc, rich = H.rich;
    return '<div class="xo">' +
      '<div class="xo-h" aria-hidden="true"><p class="sb-label">' + esc(b.leftLabel) + '</p><span></span><p class="sb-label">' + esc(b.rightLabel) + '</p></div>' +
      '<ol class="xo-list">' + b.items.map(function (r, i) {
        return '<li class="xo-row">' +
          '<div class="xo-cell xo-cell--no"><span class="xo-k">' + esc(b.leftLabel) + '</span><span class="sb-num xo-n" aria-hidden="true">' + (i + 1) + '</span><div><h3>' + esc(r.problem.title) + '</h3><p>' + rich(r.problem.body) + '</p></div></div>' +
          '<span class="xo-arrow" aria-hidden="true"><svg width="32" height="14" viewBox="0 0 32 14" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M0 7h29M22 1l7 6-7 6"/></svg></span>' +
          '<div class="xo-cell xo-cell--yes"><span class="xo-k">' + esc(b.rightLabel) + '</span><div><h3>' + esc(r.opp.title) + '</h3><p>' + rich(r.opp.body) + '</p></div></div>' +
        '</li>';
      }).join('') + '</ol></div>';
  }

  /* ── quoteFigure ────────────────────────────────────────────────── */
  function quoteFigure(b) {
    var esc = H.esc, rich = H.rich, im = b.img;
    var id = 'fig-' + String(b.id).replace(/[^0-9a-z]+/gi, '-');
    return '<div class="xq">' +
      '<figure class="sb-fig xq-fig" id="' + id + '">' +
        '<div class="sb-fig-frame" data-draw>' + H.crops() +
          '<img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" width="' + im.w + '" height="' + im.h + '" loading="lazy" decoding="async"></div>' +
        '<figcaption><span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' + esc(b.title) + '</figcaption>' +
        (b.text ? '<p class="sb-fig-text">' + rich(b.text) + '</p>' : '') +
      '</figure>' +
      '<blockquote class="sb-note xq-note"><p>\u201C' + rich(b.quote.text) + '\u201D</p><p class="sb-note-cite">\u2014 ' + esc(b.quote.cite) + '</p></blockquote>' +
    '</div>';
  }

  /* ── methodColumns ──────────────────────────────────────────────── */
  function methodColumns(b) {
    var esc = H.esc, rich = H.rich;
    return '<div class="xm">' + b.cols.map(function (c) {
      return '<section class="xm-col" aria-label="' + esc(c.title) + '"><p class="sb-label sb-sub">' + esc(c.title) + '</p><ul class="xm-list">' +
        c.items.map(function (x) {
          return '<li class="xm-card">' + (x.tag ? '<span class="sb-mono xm-tag">' + esc(x.tag) + '</span>' : '') + '<h3 class="xm-t">' + esc(x.title) + '</h3><p>' + rich(x.body) + '</p></li>';
        }).join('') + '</ul></section>';
    }).join('') + '</div>';
  }

  /* ── productCard ────────────────────────────────────────────────── */
  var STATUS = { good: 'Good', watch: 'On watch', risk: 'At risk' };
  var cards = [];

  function zone(v, t) { return v >= t ? 'green' : v >= t * 0.9 ? 'amber' : 'red'; }
  function fmt(v, m) { return Math.round(v) + (m.unit || ''); }

  function productCard(b) {
    var esc = H.esc, rich = H.rich, plain = H.plain, c = b.card;
    var id = 'fig-' + String(b.id).replace(/[^0-9a-z]+/gi, '-');
    var idx = cards.push(b) - 1;
    var keyN = {};
    b.notes.forEach(function (x, i) { keyN[x.at] = i + 1; });
    function tag(key) { return keyN[key] ? ' data-n="' + keyN[key] + '" data-at="' + key + '"' : ''; }
    function at(key, metric) { return (b.notes.filter(function (x) { return x.at === key; })[0] || {}).metric === metric ? tag(key) : ''; }

    var metrics = c.metrics.map(function (m, i) {
      var v = m.steps[0];
      return '<div class="mpc-metric" data-m="' + i + '">' +
        '<p class="mpc-label"><span' + at('label', i) + '>' + esc(m.label) + '</span> <span class="mpc-info" aria-hidden="true">i</span></p>' +
        '<p class="mpc-value"><span class="mpc-cur mpc-cur--' + zone(v, m.target) + '"' + at('current', i) + '>' + esc(fmt(v, m)) + '</span>' +
          '<span class="mpc-tgt"' + at('target', i) + '>/' + esc(fmt(m.target, m)) + '</span>' +
          '<span class="mpc-dot mpc-dot--' + zone(v, m.target) + '"' + at('dot', i) + '></span></p>' +
      '</div>';
    }).join('');

    var card =
      '<div class="mpc mpc--good" role="img" aria-label="' + esc(b.alt) + '"' + tag('edge') + '>' +
        '<div class="mpc-head">' +
          '<div class="mpc-left">' +
            '<span class="mpc-name"' + tag('name') + '>' + esc(c.name) + '</span>' +
            '<span class="mpc-badge mpc-badge--good"' + tag('badge') + '>' + STATUS.good + '</span>' +
            '<span class="mpc-ontarget"' + tag('ontarget') + '><strong>' + c.metrics.length + '</strong>/' + c.metrics.length + ' on target</span>' +
          '</div>' +
          '<div class="mpc-right">' +
            '<span class="mpc-link"' + tag('details') + '>View details</span>' +
            '<svg class="mpc-heart" viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"' + tag('favorite') + '><path d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.1 5.3 3 1.7-1.9 3.2-3 5.3-3 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"/></svg>' +
          '</div>' +
        '</div>' +
        '<div class="mpc-metrics">' + metrics + '</div>' +
      '</div>';

    /* Kit callouts. Positions are set by layout() once the card is on screen. */
    var cos = b.notes.map(function (x, i) {
      var n = i + 1;
      return '<div class="sb-co mpc-co" data-n="' + n + '">' +
        '<span class="sb-anchor"></span>' +
        '<svg class="sb-leader" width="1" height="1" aria-hidden="true" focusable="false"><path class="sb-draw" pathLength="1" d="M0 0L0 0"/></svg>' +
        '<button type="button" class="sb-co-btn" aria-describedby="' + id + '-n' + n + '" aria-label="Callout ' + n + ': ' + esc(plain(x.label)) + '" title="' + n + '. ' + esc(plain(x.label)) + '">' + n + '</button></div>';
    }).join('');

    var notes = b.notes.map(function (x, i) {
      return '<li id="' + id + '-n' + (i + 1) + '" data-n="' + (i + 1) + '"><span class="sb-notes-n">' + (i + 1) + '</span><span>' + rich(x.label) + '</span></li>';
    }).join('');

    return '<figure class="sb-fig mpc-fig" id="' + id + '" data-mpc="' + idx + '">' +
      '<div class="sb-fig-frame mpc-frame" data-draw>' + H.crops() + '<div class="mpc-stage">' + card + '</div>' + cos + '</div>' +
      '<figcaption><span class="sb-figno">Fig. ' + esc(b.id) + '</span> \u2014 ' + esc(b.title) +
        '</figcaption>' +
      (b.text ? '<p class="sb-fig-text">' + rich(b.text) + '</p>' : '') +
      '<ol class="sb-notes mpc-notes" aria-label="Callouts for Fig. ' + esc(b.id) + '">' + notes + '</ol>' +
    '</figure>';
  }

  /* Place every callout button outside the card: header items in a row above,
     metric items in a row below, with the kit's leader line back to its anchor. */
  /* Keep the desktop arrangement on every screen: below the design width the
     card is laid out at 640px and scaled down as one piece, never reflowed. */
  var DESIGN_W = 640;
  function fitCard(fig) {
    var stage = fig.querySelector('.mpc-stage'), card = fig.querySelector('.mpc');
    card.classList.remove('is-scaled'); card.style.width = ''; card.style.transform = ''; stage.style.height = '';
    var avail = stage.clientWidth;
    if (!avail || avail >= DESIGN_W) return;
    var s = avail / DESIGN_W;
    card.classList.add('is-scaled');
    card.style.width = DESIGN_W + 'px';
    card.style.transform = 'scale(' + s + ')';
    stage.style.height = Math.ceil(card.offsetHeight * s) + 'px';
  }
  function layout(fig) {
    var frame = fig.querySelector('.mpc-frame'), card = fig.querySelector('.mpc');
    if (!frame || !card) return;
    fitCard(fig);
    var fr = frame.getBoundingClientRect(), cr = card.getBoundingClientRect();
    if (!fr.width) return;
    var W = fr.width, GAP = 34, OFF = 40;
    var rows = { top: [], bot: [] };
    fig.querySelectorAll('.mpc-co').forEach(function (co) {
      var n = co.getAttribute('data-n');
      var el = card.getAttribute('data-n') === n ? card : card.querySelector('[data-n="' + n + '"]');
      if (!el) return;
      var r = el.getBoundingClientRect(), ax, ay, row;
      /* Anchors sit just outside the part they point at, so the dot never hides it. */
      if (el === card) { ax = cr.left + 2; ay = cr.top + cr.height * 0.35; row = 'top'; }
      else if (el.closest('.mpc-head')) { ax = r.left + r.width / 2; ay = r.top - 4; row = 'top'; }
      else if (el.parentNode.classList.contains('mpc-label')) { ax = r.left - 7; ay = r.top + r.height / 2; row = 'bot'; }
      else { ax = r.left + r.width / 2; ay = r.bottom + 4; row = 'bot'; }
      rows[row].push({ co: co, ax: ax - fr.left, ay: ay - fr.top, x: ax - fr.left });
    });
    function spread(list) {
      list.sort(function (a, b) { return a.ax - b.ax; });
      for (var i = 0; i < list.length; i++) { list[i].x = Math.max(list[i].ax, 18, i ? list[i - 1].x + GAP : 0); }
      for (var j = list.length - 1; j >= 0; j--) { list[j].x = Math.min(list[j].x, W - 18, j < list.length - 1 ? list[j + 1].x - GAP : W - 18); }
    }
    spread(rows.top); spread(rows.bot);
    var topY = cr.top - fr.top - OFF, botY = cr.bottom - fr.top + OFF;
    function place(p, y) {
      var dx = Math.round(p.x - p.ax), dy = Math.round(y - p.ay);
      p.co.style.left = p.ax + 'px'; p.co.style.top = p.ay + 'px';
      p.co.querySelector('.sb-leader path').setAttribute('d', 'M0 0L' + dx + ' ' + dy);
      var btn = p.co.querySelector('.sb-co-btn');
      btn.style.left = dx + 'px'; btn.style.top = dy + 'px';
    }
    rows.top.forEach(function (p) { place(p, topY); });
    rows.bot.forEach(function (p) { place(p, botY); });
  }

  /* Live story: every metric drifts from green toward red at its own pace, the
     thresholds recolor it, and the badge, edge and on-target count follow. */
  function live(fig, b) {
    var reduce = H.reduce, c = b.card, M = c.metrics, N = M[0].steps.length;
    var card = fig.querySelector('.mpc'), badge = fig.querySelector('.mpc-badge');
    var count = fig.querySelector('.mpc-ontarget strong');
    var vals = M.map(function (m) { return m.steps[0]; });
    var step = 0, timer = 0, raf = 0, playing = !reduce, visible = false, status = 'good';

    function paint() {
      var green = 0, red = 0, amber = 0;
      M.forEach(function (m, i) {
        var el = fig.querySelector('.mpc-metric[data-m="' + i + '"]');
        var z = zone(vals[i], m.target);
        var cur = el.querySelector('.mpc-cur'), dot = el.querySelector('.mpc-dot');
        cur.textContent = fmt(vals[i], m);
        cur.className = 'mpc-cur mpc-cur--' + z; dot.className = 'mpc-dot mpc-dot--' + z;
        if (z === 'green') green++; else if (z === 'red') red++; else amber++;
      });
      var s = red ? 'risk' : amber ? 'watch' : 'good';
      count.textContent = green;
      if (s !== status) {
        status = s;
        card.className = 'mpc mpc--' + s;
        badge.className = 'mpc-badge mpc-badge--' + s + (reduce ? '' : ' is-changed');
        badge.textContent = STATUS[s];
      }
    }
    function tweenTo(k) {
      /* The tween fills almost the whole 1 s step, so numbers glide continuously. */
      var from = vals.slice(), to = M.map(function (m) { return m.steps[k]; }), t0 = 0, D = 950;
      cancelAnimationFrame(raf);
      if (reduce) { vals = to; paint(); return; }
      raf = requestAnimationFrame(function f(t) {
        if (!t0) t0 = t;
        var p = Math.min(1, (t - t0) / D), e = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2;
        vals = from.map(function (v, i) { return v + (to[i] - v) * e; });
        paint();
        if (p < 1) raf = requestAnimationFrame(f);
      });
    }
    function tick() {
      clearTimeout(timer);
      if (!playing || !visible) return;
      step = (step + 1) % N;
      tweenTo(step);
      timer = setTimeout(tick, 1000);                   /* one step every second */
    }
    function setPlaying(on) {
      playing = on;
      clearTimeout(timer);
      if (on) timer = setTimeout(tick, 600);
    }
    badge.addEventListener('animationend', function () { badge.classList.remove('is-changed'); });
    if (reduce) { step = Math.floor(N / 2); vals = M.map(function (m) { return m.steps[step]; }); }
    paint();
    setPlaying(playing);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        visible = es[es.length - 1].isIntersecting;
        clearTimeout(timer);
        if (visible && playing) timer = setTimeout(tick, 800);
      }, { threshold: 0.15 }).observe(card);
    } else { visible = true; }
  }

  function initCards(scope) {
    (scope || document).querySelectorAll('.mpc-fig').forEach(function (fig) {
      if (fig.__mpc) return;
      fig.__mpc = 1;
      var b = cards[+fig.getAttribute('data-mpc')];
      live(fig, b);
      /* Tooltips: the kit's own. Native title on hover; sketchbook.js shows the
         same text as a tap tooltip on touch screens. No custom hover tooltip. */
      var go = function () { layout(fig); };
      go();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(go);
      if ('ResizeObserver' in window) new ResizeObserver(go).observe(fig.querySelector('.mpc-frame'));
      else window.addEventListener('resize', go);
    });
  }

  function assign(o, extra) { var r = {}, k; for (k in o) r[k] = o[k]; for (k in extra) r[k] = extra[k]; return r; }

  /* ── methodGrid: method | figure | principle, one row each ────────────
     Columns line up row by row on wide screens; on phones each row stacks
     as method, figure, principle so the story still reads in order. */
  function methodGrid(b) {
    var esc = H.esc, rich = H.rich;
    function card(x) {
      return '<div class="xg-card">' + (x.tag ? '<span class="sb-mono xm-tag">' + esc(x.tag) + '</span>' : '') + '<h3 class="xm-t">' + esc(x.title) + '</h3><p>' + rich(x.body) + '</p></div>';
    }
    /* One grid, so every cell in the table shares the same column width and
       every body row the same height. Cells are in reading order (row by row),
       which is also the stacking order on phones. */
    var head = b.labels.map(function (l) { return '<div class="xg-hc" aria-hidden="true"><p class="sb-label">' + esc(l) + '</p></div>'; }).join('');
    return '<div class="xg" style="--rows:' + b.rows.length + '">' + head + b.rows.map(function (r) {
      /* The figure's description goes into the kit's "More" disclosure
         (.sb-more, as used for "More notes"), so the cell stays compact. */
      var f = r.dial || r.fig, text = f.text;
      var fig = r.dial ? dial(assign(f, { text: '' })) : H.figure(assign(f, { text: '' }));
      if (text) {
        var more = '<details class="sb-more xg-more"><summary><span class="sb-more-t">More</span></summary><p class="sb-fig-text">' + rich(text) + '</p></details>';
        var end = fig.lastIndexOf('</figure>');
        fig = fig.slice(0, end) + more + fig.slice(end);
      }
      return '<div class="xg-cell xg-cell--m"><span class="xg-k">' + esc(b.labels[0]) + '</span>' + card(r.method) + '</div>' +
        '<div class="xg-cell xg-cell--f"><span class="xg-k">' + esc(b.labels[1]) + '</span>' + fig + '</div>' +
        '<div class="xg-cell xg-cell--p"><span class="xg-k">' + esc(b.labels[2]) + '</span>' + card(r.principle) + '</div>';
    }).join('') + '</div>';
  }

  /* Rows start at the same height (the tallest closed row). Opening a "More"
     grows only its own row; the other rows keep their size and position. */
  function initGrids(scope) {
    (scope || document).querySelectorAll('.xg').forEach(function (g) {
      if (g.__xg) return;
      g.__xg = 1;
      function measure() {
        g.style.setProperty('--rowh', '0px');
        var cells = g.querySelectorAll('.xg-cell'), max = 0;
        for (var i = 0; i < cells.length; i += 3) {
          var row = [cells[i], cells[i + 1], cells[i + 2]];
          if (row.some(function (c) { return c && c.querySelector('details[open]'); })) continue;
          row.forEach(function (c) { if (c) max = Math.max(max, c.getBoundingClientRect().height); });
        }
        if (max && window.matchMedia('(min-width: 901px)').matches) g.style.setProperty('--rowh', Math.ceil(max) + 'px');
      }
      measure();
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(measure);
      g.querySelectorAll('img').forEach(function (im) { if (!im.complete) im.addEventListener('load', measure, { once: true }); });
      var t = 0;
      window.addEventListener('resize', function () { clearTimeout(t); t = setTimeout(measure, 150); }, { passive: true });
    });
  }

  /* ── dial: the dashboard's "Products requiring attention" donut ───────
     Recreated from the prototype's SVG donut. Each colored segment shows
     its share on hover, keyboard focus or tap. */
  function dial(d) {
    var esc = H.esc, rich = H.rich;
    var id = 'fig-' + String(d.id).replace(/[^0-9a-z]+/gi, '-');
    var total = d.segments.reduce(function (s, x) { return s + x.count; }, 0);
    var C = 2 * Math.PI * 50, GAP = 3, off = 0, attention = 0;
    var arcs = d.segments.map(function (s) {
      var len = s.count / total * C, pct = Math.round(s.count / total * 100);
      var tip = s.label + ': ' + s.count + ' of ' + total + ' products (' + pct + '%). ' + s.rule;
      if (s.attention) attention += s.count;
      var html = '<circle class="xd-seg xd-seg--' + esc(s.zone) + '" cx="60" cy="60" r="50" pathLength="' + C.toFixed(2) + '"' +
        ' stroke-dasharray="' + Math.max(0, len - GAP).toFixed(2) + ' ' + (C - len + GAP).toFixed(2) + '" stroke-dashoffset="' + (-off).toFixed(2) + '"' +
        ' tabindex="0" role="img" aria-label="' + esc(tip) + '" data-tip="' + esc(tip) + '"><title>' + esc(tip) + '</title></circle>';
      off += len;
      return html;
    }).join('');
    var legend = d.segments.map(function (s) {
      return '<li><i class="xd-key xd-key--' + esc(s.zone) + '" aria-hidden="true"></i>' + esc(s.label) + ' <span class="xd-c">' + s.count + '</span></li>';
    }).join('');
    return '<figure class="sb-fig xd-fig" id="' + id + '">' +
      '<div class="sb-fig-frame xd-frame" data-draw>' + H.crops() +
        '<div class="xd">' +
          '<p class="xd-title">' + esc(d.heading) + '</p>' +
          '<div class="xd-body">' +
            '<div class="xd-chart"><svg viewBox="0 0 120 120" aria-hidden="false" focusable="false"><circle class="xd-track" cx="60" cy="60" r="50"/>' + arcs + '</svg>' +
              '<span class="xd-center" aria-hidden="true">' + attention + '</span></div>' +
            '<ul class="xd-legend" aria-label="Legend">' + legend + '</ul>' +
          '</div>' +
          '<div class="xd-tip" role="status" aria-live="polite"></div>' +
        '</div>' +
      '</div>' +
      '<figcaption><span class="sb-figno">Fig. ' + esc(d.id) + '</span> \u2014 ' + esc(d.title) + '</figcaption>' +
      (d.text ? '<p class="sb-fig-text">' + rich(d.text) + '</p>' : '') +
    '</figure>';
  }
  function initDials(scope) {
    (scope || document).querySelectorAll('.xd-fig').forEach(function (fig) {
      if (fig.__xd) return;
      fig.__xd = 1;
      var tip = fig.querySelector('.xd-tip'), box = fig.querySelector('.xd'), cur = null;
      function show(seg, x, y) {
        cur = seg;
        fig.querySelectorAll('.xd-seg').forEach(function (s) { s.classList.toggle('is-on', s === seg); s.classList.toggle('is-dim', s !== seg); });
        tip.textContent = seg.getAttribute('data-tip');
        tip.classList.add('is-on');
        var b = box.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
        if (x === undefined) { var r = seg.getBoundingClientRect(); x = r.left + r.width / 2; y = r.top; }
        tip.style.left = Math.max(4, Math.min(b.width - w - 4, x - b.left - w / 2)) + 'px';
        tip.style.top = Math.max(4, y - b.top - h - 12) + 'px';
      }
      function hide() {
        cur = null; tip.classList.remove('is-on');
        fig.querySelectorAll('.xd-seg').forEach(function (s) { s.classList.remove('is-on', 'is-dim'); });
      }
      fig.querySelectorAll('.xd-seg').forEach(function (seg) {
        /* Same pattern as the kit callouts: the native SVG <title> is the hover
           tooltip; hover and focus only highlight the segment. Touch screens
           have no hover, so a tap shows the text in the kit's tip style. */
        function hot(on) {
          fig.querySelectorAll('.xd-seg').forEach(function (s) { s.classList.toggle('is-on', on && s === seg); s.classList.toggle('is-dim', on && s !== seg); });
        }
        seg.addEventListener('mouseenter', function () { hot(true); });
        seg.addEventListener('mouseleave', function () { if (cur !== seg) hot(false); });
        seg.addEventListener('focus', function () { hot(true); });
        seg.addEventListener('blur', function () { if (cur !== seg) hot(false); });
        seg.addEventListener('click', function (e) {
          if (!window.matchMedia('(hover: none)').matches) return;
          e.stopPropagation();
          if (cur === seg) hide(); else show(seg, e.clientX, e.clientY);
        });
      });
      document.addEventListener('click', function () { if (cur) hide(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) hide(); });
    });
  }

  /* ── directorCard: the director's quote over the control-tower photo ──
     Markup as supplied, with a descriptive alt. Rendered as a figure, not a
     link: the supplied href (/projects/finance-control-tower) has no page. */
  function directorCard(b) {
    var esc = H.esc, im = b.img;
    var quote = esc(b.quote).replace(/\*\*(.+?)\*\*/g, '<span class="quote-highlight">$1</span>');
    return '<figure class="director-thumbnail">' +
      '<img src="' + esc(im.src) + '" alt="' + esc(im.alt) + '" width="' + im.w + '" height="' + im.h + '" class="thumbnail-bg" loading="lazy" decoding="async">' +
      '<div class="thumbnail-scrim"></div>' +
      '<span class="bracket b-tl"></span><span class="bracket b-tr"></span><span class="bracket b-bl"></span><span class="bracket b-br"></span>' +
      '<header class="thumbnail-top"><div class="speaker-lockup"><span class="signal-bar"></span><div>' +
        '<p class="major-role">' + esc(b.role) + '</p><span class="kicker">' + esc(b.kicker) + '</span></div></div><span class="live-dot"></span></header>' +
      '<blockquote class="thumbnail-bottom"><p class="quote-copy">\u201C' + quote + '\u201D</p></blockquote>' +
    '</figure>';
  }

  var R = { directorCard: directorCard, problemOpp: problemOpp, quoteFigure: quoteFigure, methodColumns: methodColumns, productCard: productCard, methodGrid: methodGrid };
  SBX.render = function (b, h) {
    if (b && R[b.type]) { H = h; return R[b.type](b); }
    return prevRender ? prevRender(b, h) : '';
  };
  SBX.init = function (scope, h) {
    if (prevInit) prevInit(scope, h);
    H = h; initCards(scope); initDials(scope); initGrids(scope);
  };
})();
