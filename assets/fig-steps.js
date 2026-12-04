/* stepFigures: kit figures with a numbered, icon-led step list under each one.
   Page-only (design-system-comment-panel.html). Registers the "stepFigures"
   block type on window.SBX, chaining any renderer already there. The figure
   itself comes from the kit's own figure(), so frames and captions match. */
(function () {
  var SBX = window.SBX = window.SBX || {};
  var prevRender = SBX.render;

  /* 24px stroke icons, drawn in currentColor. Decorative: the step text says it all. */
  var P = {
    click:   '<path d="M9 9l10 4-4 1.5L13.5 19z"/><path d="M5 3v3M2 6h3M9.5 4.5L8 6M3.5 10.5L5 9"/>',
    row:     '<rect x="3" y="5" width="18" height="4" rx="1"/><rect x="3" y="11" width="18" height="4" rx="1"/><path d="M3 18h18"/>',
    address: '<path d="M12 21s-6-5.3-6-10a6 6 0 0 1 12 0c0 4.7-6 10-6 10z"/><circle cx="12" cy="11" r="2.2"/>',
    comment: '<path d="M4 5h16v10H9l-5 4z"/><path d="M8 9h8M8 12h5"/>',
    send:    '<path d="M3 11l18-8-7 18-3-7z"/><path d="M11 14l10-11"/>',
    receive: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 21h4"/>',
    hover:   '<path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    header:  '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M3 9h18"/><rect x="15" y="5.5" width="4" height="2" rx=".5"/>',
    drawer:  '<rect x="3" y="4" width="18" height="16" rx="1.5"/><path d="M14 4v16"/><path d="M10 10l-2 2 2 2"/>',
    plus:    '<circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/>',
    upload:  '<path d="M12 16V4M7 9l5-5 5 5"/><path d="M4 16v4h16v-4"/>',
    camera:  '<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>',
    more:    '<circle cx="5" cy="12" r="1.4"/><circle cx="12" cy="12" r="1.4"/><circle cx="19" cy="12" r="1.4"/>',
    trash:   '<path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13"/><path d="M10 11v6M14 11v6"/>'
  };
  function icon(names) {
    return (names || []).map(function (n) {
      return P[n] ? '<svg class="fst-ico" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" focusable="false">' + P[n] + '</svg>' : '';
    }).join('');
  }

  /* The steps go inside the figure frame, right under the GIF, so image and
     steps read as one component with the same width; the caption follows. */
  function stepFigures(b, h) {
    return '<div class="sb-figs">' + b.items.map(function (f) {
      var html = h.figure(f);
      if (!f.steps) return html;
      var list = '<ol class="fst" aria-label="Steps for Fig. ' + h.esc(f.id) + '">' + f.steps.map(function (s, i) {
        return '<li class="fst-step"><span class="fst-n" aria-hidden="true">' + (i + 1) + '</span><span class="fst-icons">' + icon(s.icon) + '</span><span class="fst-t">' + h.rich(s.text) + '</span></li>';
      }).join('') + '</ol>';
      var cap = html.indexOf('<figcaption'), close = html.lastIndexOf('</div>', cap);
      return close < 0 ? html : html.slice(0, close) + list + html.slice(close);
    }).join('') + '</div>';
  }

  /* costumes: the same need as each product had built it, recreated from the
     original case study's windows (comment field, feedback column, thread),
     plus an annotation note. Plain HTML, styled in fig-steps.css. */
  function costumes(b, h) {
    var esc = h.esc;
    function body(w) {
      if (w.kind === 'field') {
        return '<div class="fsc-field"><span class="fsc-lbl">' + esc(w.label) + '</span><div class="fsc-box">' + esc(w.placeholder) + '</div><span class="fsc-btn">Post</span></div>';
      }
      if (w.kind === 'sheet') {
        return '<div class="fsc-sheet" role="table" aria-label="' + esc(w.app) + '">' +
          '<div class="fsc-tr fsc-th" role="row"><span role="columnheader">#</span><span role="columnheader">Item</span><span role="columnheader" class="fsc-hl">' + esc(w.column) + '</span></div>' +
          w.rows.map(function (r, i) { return '<div class="fsc-tr" role="row"><span role="cell">' + (i + 1) + '</span><span role="cell">GRD-00' + (i + 1) + '</span><span role="cell" class="fsc-hl">' + esc(r) + '</span></div>'; }).join('') +
        '</div>';
      }
      if (w.kind === 'annotation') {
        return '<div class="fsc-anno"><div class="fsc-line"></div><div class="fsc-line fsc-line--mark"><span class="fsc-pin" aria-hidden="true">1</span></div><div class="fsc-line"></div>' +
          '<div class="fsc-sticky"><span class="fsc-lbl">' + esc(w.label) + '</span><p>' + esc(w.text) + '</p></div></div>';
      }
      return '<div class="fsc-thread"><span class="fsc-lbl">' + esc(w.heading) + '</span>' + w.items.map(function (it) {
        return '<div class="fsc-msg"><span class="fsc-av" aria-hidden="true">' + esc(it.who.charAt(0)) + '</span><div class="fsc-bubble"><b>' + esc(it.who) + '</b><span>' + esc(it.text) + '</span></div></div>';
      }).join('') + '</div>';
    }
    return (b.title ? '<p class="sb-label sb-sub">' + esc(b.title) + '</p>' : '') +
      '<div class="fsc">' + b.windows.map(function (w) {
        return '<figure class="fsc-win"><div class="fsc-bar"><span class="fsc-dots" aria-hidden="true"><i></i><i></i><i></i></span><span class="fsc-app">' + esc(w.app) + '</span>' +
          '<span class="fsc-name">' + esc(w.name) + '</span></div><div class="fsc-body">' + body(w) + '</div></figure>';
      }).join('') + '</div>' +
      (b.foot ? '<p class="sb-foot">' + h.rich(b.foot) + '</p>' : '');
  }

  /* The kit's "More" disclosure (.sb-more, as in "More notes"). */
  function more(h, html, label) {
    return '<details class="sb-more fsm"><summary><span class="sb-more-t">' + h.esc(label || 'More') + '</span></summary><div class="fsm-b">' + html + '</div></details>';
  }
  function para(h, t) { return '<p>' + h.rich(t) + '</p>'; }

  /* moreText: a sheet's intro paragraph, closed by default. */
  function moreText(b, h) { return more(h, para(h, b.text), b.label); }

  /* lookedWas: the four product versions on the left, the one shared need on
     the right; the reasoning sits under More. */
  function lookedWas(b, h) {
    var esc = h.esc;
    var left = costumes({ windows: b.windows }, h);
    return '<div class="fsw">' +
      '<div class="fsw-l"><p class="sb-label sb-sub">' + esc(b.leftLabel) + '</p>' + left + '</div>' +
      '<span class="fsw-arrow" aria-hidden="true"><svg width="36" height="20" viewBox="0 0 36 20" fill="none" stroke="currentColor" stroke-width="2"><path d="M0 10h32M24 3l8 7-8 7"/></svg></span>' +
      '<div class="fsw-r"><p class="sb-label sb-sub">' + esc(b.rightLabel) + '</p>' +
        '<div class="fsw-card"><span class="fsw-k">' + esc(b.was.kicker) + '</span><span class="fsw-word">' + esc(b.was.word) + '</span></div></div>' +
    '</div>' + (b.more ? more(h, b.more.map(function (t) { return para(h, t); }).join('')) : '');
  }

  /* cardsMore: kit method cards with a larger title; body under More. */
  function cardsMore(b, h) {
    var esc = h.esc;
    return (b.title ? '<p class="sb-label sb-sub">' + esc(b.title) + '</p>' : '') +
      '<div class="sb-methods fsk" role="list">' + b.items.map(function (x, i) {
        return '<div class="sb-method fsk-c" role="listitem"><span class="sb-mono">' + esc(x.tag || ((b.tag || 'Method') + ' ' + h.pad(i + 1))) + '</span>' +
          '<h3 class="fsk-t">' + esc(x.title) + '</h3>' + (x.body ? more(h, para(h, x.body)) : '') + '</div>';
      }).join('') + '</div>';
  }

  /* resultsMore: kit results (segment, stat); the line goes under More. */
  function resultsMore(b, h) {
    var esc = h.esc;
    return '<div class="sb-results">' + b.items.map(function (r) {
      return '<div class="sb-result"><h3>' + esc(r.segment) + '</h3>' +
        '<div class="sb-stat"><span class="sb-num">' + esc(r.stat) + '</span></div>' +   /* = kit dimension({variant:'plain'}) */
        (r.line ? more(h, para(h, r.line)) : '') + '</div>';
    }).join('') + '</div>';
  }

  var R = { moreText: moreText, lookedWas: lookedWas, cardsMore: cardsMore, resultsMore: resultsMore };
  SBX.render = function (b, h) {
    if (b && R[b.type]) return R[b.type](b, h);
    if (b && b.type === 'stepFigures') return stepFigures(b, h);
    if (b && b.type === 'costumes') return costumes(b, h);
    return prevRender ? prevRender(b, h) : '';
  };
})();
