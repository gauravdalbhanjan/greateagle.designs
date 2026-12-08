/* ══════════════════════════════════════════════════════════════
   GREAT EAGLE DESIGNS — Shared navigation
   Sticky header · mobile sheet · ⌘K command palette · footer · theme
   Loaded on every page. Include it as the FIRST thing inside <body>
   so the header exists before first paint:
     <script src="assets/nav.js"></script>        (root pages)
     <script src="../assets/nav.js"></script>     (home/*.html)
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* Apply the saved / preferred theme before first paint. site.js does the same
     (it can therefore load deferred on pages that want a faster first render). */
  try {
    var root0 = document.documentElement;
    var saved0 = localStorage.getItem('theme');
    root0.setAttribute('data-theme', saved0 || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
  } catch (e) {}

  var cs = document.currentScript;
  var src = (cs && cs.getAttribute('src')) || 'assets/nav.js';
  var BASE = src.replace(/assets\/nav\.js.*$/, '');          // '' or '../'
  var IS_HOME = BASE === '';
  var html = document.documentElement;
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var EMAIL = 'gaurav.dalbhanjan@gmail.com';
  var RESUME = BASE + 'assets/Gaurav_Dalbhanjan_Master_CV_Product_UX.pdf';
  var CASE_FILES = ['opex-allocation.html', 'alexa-virtual-assistant.html', 'bmw-workspace.html',
    'design-system-comment-panel.html', 'executive-metrics.html', 'origami-chair.html', 'sous-chef-device.html', 'souschef-brand.html'];

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* ─── Links ─────────────────────────────────────────────────── */
  var LINKS = [
    { id: 'work',    label: 'Work',    href: IS_HOME ? '#work' : BASE + 'index.html#work' },
    { id: 'about',   label: 'About',   href: BASE + 'home/about.html' },
    { id: 'writing', label: 'Writing', href: BASE + 'home/blog.html' },
    { id: 'store',   label: 'Store',   href: BASE + 'home/store.html' },
    { id: 'contact', label: 'Contact', href: BASE + 'home/contact.html' }
  ];
  function pageActiveId() {
    if (file === 'about.html') return 'about';
    if (file.indexOf('blog') === 0) return 'writing';
    if (file === 'store.html') return 'store';
    if (file === 'contact.html') return 'contact';
    if (CASE_FILES.indexOf(file) !== -1) return 'work';
    return '';
  }
  var activeId = pageActiveId();

  /* ─── Booking availability bootstrap ────────────────────────────
     Runs while the body is still being parsed, before the header is built.
     Non-local pages start in the safe request state, so a broken
     "Book a call" never flashes before the API responds.
     The result is cached briefly and shared with connect.js so one
     page load makes at most one availability request. */
  (function () {
    var KEY = 'ged:booking-availability:v1';
    function publish(available) {
      html.setAttribute('data-booking', available ? 'available' : 'unavailable');
      try { window.dispatchEvent(new CustomEvent('ged:bookingavailability', { detail: { available: !!available } })); } catch (e) {}
    }
    function writeCache(available) {
      try { sessionStorage.setItem(KEY, JSON.stringify({ available: !!available, at: Date.now() })); } catch (e) {}
    }
    if (/^(localhost|127\.0\.0\.1)$/.test(location.hostname)) {
      publish(true);
      window.__gedBookingBootstrap = Promise.resolve(true);
      return;
    }
    // Safe default for every non-local page load. A cached success is not
    // enough to show "Book a call": only a fresh API response restores it.
    publish(false);
    window.__gedBookingBootstrap = fetch(BASE + 'api/availability', { headers: { Accept: 'application/json' }, cache: 'no-store' })
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
      .then(function (j) {
        var ok = !!(j && j.config && Array.isArray(j.busy));
        writeCache(ok);
        publish(ok);
        return ok;
      })
      .catch(function () {
        writeCache(false);
        publish(false);
        return false;
      });
  })();

  function linkHtml(l) {
    var on = l.id === activeId;
    return '<a href="' + l.href + '" data-nav="' + l.id + '"' + (on ? ' class="active" aria-current="page"' : '') + '>' + l.label + '</a>';
  }

  /* Phone menu icons (24px line icons, inherit text colour) */
  var ICONS = {
    work: '<rect x="3" y="7" width="18" height="13" rx="1"/><path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18"/>',
    about: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
    writing: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
    store: '<path d="M4 8h16l-1 12H5z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
    contact: '<rect x="3" y="5" width="18" height="14" rx="1"/><path d="M3 7l9 6 9-6"/>',
    tour: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/>',
    mode: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18a9 9 0 0 0 0-18z" fill="currentColor"/>',
    resume: '<path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h7M9 17h7"/>'
  };
  function ICO(k) { return '<svg class="ms-ico" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + ICONS[k] + '</svg>'; }
  function sheetLinkHtml(l) {
    var on = l.id === (activeId || (IS_HOME ? 'work' : ''));
    return '<a href="' + l.href + '" data-nav="' + l.id + '"' + (on ? ' class="active" aria-current="page"' : '') + '>' + ICO(l.id) + '<span>' + l.label + '</span></a>';
  }

  /* ─── Header + mobile sheet + palette markup ───────────────── */
  var SUN = '<svg class="icon-sun" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
  var MOON = '<svg class="icon-moon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A8 8 0 1 1 11.2 3a6 6 0 0 0 9.8 9.8z"/></svg>';
  var SEARCH = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>';
  var BOOK = BASE + 'home/contact.html#book';

  function bookingCtaHtml(label, cls) {
    return '<a href="' + BOOK + '" class="' + cls + '" data-open="booking" data-booking-label="' + label + '">' +
      '<span class="booking-cta-book">' + label + '</span>' +
      '<span class="booking-cta-request">Request a call</span></a>';
  }

  function build() {
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<a href="#main-content" class="skip-link">Skip to main content</a>' +
      '<header id="site-header" class="site-header"><div class="header-inner">' +
        '<a href="' + BASE + 'index.html" class="header-logo" aria-label="Gaurav Dalbhanjan, home">' +
          '<img src="' + BASE + 'assets/logo/GreatEagleDesigns_logo_Nov26.png" alt="" width="32" height="32"><span>Gaurav Dalbhanjan</span></a>' +
        '<nav class="header-nav" aria-label="Main navigation">' + LINKS.map(linkHtml).join('') + '</nav>' +
        '<div class="header-actions">' +
          '<button type="button" class="header-search-btn" id="cmdPaletteOpen" aria-label="Open command palette" aria-haspopup="dialog" aria-keyshortcuts="Control+K Meta+K">' + SEARCH + '<span>Search</span><kbd id="cmdKbd">Ctrl K</kbd></button>' +
          '<button type="button" class="header-theme-btn" id="navThemeToggle" aria-label="Switch mode">' + MOON + SUN + '</button>' +
          bookingCtaHtml('Book a call', 'btn btn-primary header-cta') +
          '<button type="button" class="header-mobile-menu" id="mobileMenuBtn" aria-label="Open menu" aria-expanded="false" aria-controls="mobile-sheet"><span></span><span></span><span></span></button>' +
        '</div></div></header>' +
      '<div class="mobile-sheet" id="mobile-sheet" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Navigation">' +
        '<div class="mobile-sheet-inner">' +
          '<button type="button" class="mobile-sheet-close" id="mobileSheetClose" aria-label="Close menu">&#x2715;</button>' +
          '<button type="button" class="ms-search" id="sheetSearch" aria-label="Search the site" aria-haspopup="dialog">' + ICO('search') + '<span>Search</span><kbd>Ctrl K</kbd></button>' +
          '<nav aria-label="Mobile navigation">' + LINKS.map(sheetLinkHtml).join('') +
            '<span class="mobile-sheet-sep" aria-hidden="true"></span>' +
            '<button type="button" class="mobile-sheet-link" id="sheetTour">' + ICO('tour') + '<span>Take the tour</span></button>' +

            '<button type="button" class="mobile-sheet-link" id="sheetTheme">' + ICO('mode') + '<span>Switch mode</span></button>' +
            '<a href="' + RESUME + '" target="_blank" rel="noopener">' + ICO('resume') + '<span>R&eacute;sum&eacute;</span></a>' +
            bookingCtaHtml('Book a call', 'btn btn-primary') +
          '</nav></div></div>' +
      '<div class="cmd-backdrop" id="cmdBackdrop" aria-hidden="true"></div>' +
      '<div class="cmd-palette" id="cmdPalette" tabindex="-1" role="dialog" aria-modal="true" aria-label="Command palette" aria-hidden="true">' +
        '<div class="cmd-inner"><div class="cmd-search-row">' + SEARCH +
          '<input type="text" id="cmdInput" placeholder="Jump to a project, page or action" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="cmdList" aria-label="Search commands">' +
          '<kbd>Esc</kbd></div>' +
        '<ul class="cmd-list" id="cmdList" role="listbox" aria-label="Results"></ul></div></div>';
    var first = document.body.firstChild;
    while (wrap.firstChild) document.body.insertBefore(wrap.firstChild, first);
  }

  function footerHtml() {
    return '<footer class="site-footer" id="siteFooter"><div class="footer-inner">' +
      '<div class="footer-top"><a href="' + BASE + 'index.html" class="footer-logo">Gaurav Dalbhanjan</a>' +
      '<nav class="footer-nav" aria-label="Footer navigation">' + LINKS.map(function (l) { return '<a href="' + l.href + '">' + l.label + '</a>'; }).join('') +
      '<a href="' + RESUME + '" target="_blank" rel="noopener">R&eacute;sum&eacute;</a></nav></div>' +
      '<div class="footer-bottom">&copy; 2026 greateagledesigns.com</div></div></footer>';
  }

  /* ─── Theme (same storage key as site.js) ───────────────────── */
  function currentTheme() { return html.getAttribute('data-theme') === 'dark' ? 'dark' : 'light'; }
  function themeLabel() {
    var b = document.getElementById('navThemeToggle');
    if (b) b.setAttribute('aria-label', currentTheme() === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  function setTheme(t) {
    html.setAttribute('data-theme', t);
    try { localStorage.setItem('theme', t); } catch (e) {}
    themeLabel();
  }
  function toggleTheme() { setTheme(currentTheme() === 'dark' ? 'light' : 'dark'); }

  /* ─── Toast ─────────────────────────────────────────────────── */
  /* Copy to the clipboard: modern API first, then the textarea fallback (works on phones and plain http). */
  function copyText(txt) {
    function legacy() {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.top = '-1000px'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, txt.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      toast(ok ? 'Email copied' : 'Copy failed. Email: ' + txt);
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(function () { toast('Email copied'); }, legacy);
    else legacy();
  }
  function toast(msg) {
    var t = document.getElementById('gedToast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'gedToast'; t.className = 'ged-toast';
      t.setAttribute('role', 'status'); t.setAttribute('aria-live', 'polite');
      document.body.appendChild(t);
    }
    t.textContent = msg; t.classList.add('show');
    clearTimeout(t._t); t._t = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  /* ─── Focus helpers ─────────────────────────────────────────── */
  function trapTab(container, e) {
    if (e.key !== 'Tab') return;
    var f = container.querySelectorAll('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])');
    var vis = Array.prototype.filter.call(f, function (n) { return n.offsetParent !== null; });
    if (!vis.length) return;
    var first = vis[0], last = vis[vis.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }

  /* ─── Mobile sheet ──────────────────────────────────────────── */
  var sheetOpener = null;
  function initSheet() {
    var btn = document.getElementById('mobileMenuBtn');
    var sheet = document.getElementById('mobile-sheet');
    var close = document.getElementById('mobileSheetClose');
    if (!btn || !sheet) return;
    function open() {
      sheetOpener = document.activeElement;
      sheet.classList.add('open'); sheet.setAttribute('aria-hidden', 'false');
      btn.setAttribute('aria-expanded', 'true');
      html.classList.add('ged-lock');
      close.focus();
    }
    function shut() {
      sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true');
      btn.setAttribute('aria-expanded', 'false');
      html.classList.remove('ged-lock');
      (sheetOpener || btn).focus();
    }
    btn.addEventListener('click', open);
    close.addEventListener('click', shut);
    sheet.addEventListener('keydown', function (e) { trapTab(sheet, e); });
    sheet.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { if (sheet.classList.contains('open')) { sheet.classList.remove('open'); sheet.setAttribute('aria-hidden', 'true'); btn.setAttribute('aria-expanded', 'false'); html.classList.remove('ged-lock'); } }); });
    var st = document.getElementById('sheetTheme');
    if (st) st.addEventListener('click', toggleTheme);
    var sTour = document.getElementById('sheetTour');
    if (sTour) sTour.addEventListener('click', function () { shut(); setTimeout(startTour, 280); });
    var sSearch = document.getElementById('sheetSearch');
    if (sSearch) sSearch.addEventListener('click', function () { shut(); setTimeout(function () { var o = document.getElementById('cmdPaletteOpen'); if (o) o.click(); }, 280); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && sheet.classList.contains('open')) shut(); });
    window.addEventListener('resize', function () { if (window.innerWidth > 600 && sheet.classList.contains('open')) shut(); });
  }

  /* ─── Scroll: shrink + active section on the homepage ───────── */
  function initScroll() {
    var header = document.getElementById('site-header');
    function on() { header.classList.toggle('scrolled', window.scrollY > 10); }
    window.addEventListener('scroll', on, { passive: true }); on();
    if (!IS_HOME || !('IntersectionObserver' in window)) return;
    var map = { 'work': 'work', 'more-work': 'work', 'contact': 'contact' };
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { seen[en.target.id] = en.isIntersecting; });
      var id = '';
      Object.keys(map).forEach(function (k) { if (seen[k]) id = map[k]; });
      document.querySelectorAll('.header-nav a[data-nav]').forEach(function (a) {
        var on = a.getAttribute('data-nav') === id;
        a.classList.toggle('active', on);
        if (on) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    Object.keys(map).forEach(function (k) { var el = document.getElementById(k); if (el) io.observe(el); });
  }

  /* ─── Command palette ───────────────────────────────────────── */
  function loadProjects(cb) {
    if (window.PROJECTS) return cb();
    var s = document.createElement('script');
    s.src = BASE + 'data/projects.js';
    s.onload = cb; s.onerror = cb;
    document.head.appendChild(s);
  }
  function go(href) {
    if (href.charAt(0) === '#') {
      var el = document.querySelector(href);
      if (el) { el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); history.replaceState(null, '', href); return; }
    }
    location.href = href;
  }
  function startTour() {
    if (window.GED && typeof window.GED.startWalkthrough === 'function') window.GED.startWalkthrough();
    else location.href = BASE + 'index.html#tour';
  }
  function sec(id) { return IS_HOME ? '#' + id : BASE + 'index.html#' + id; }

  function initPalette() {
    var backdrop = document.getElementById('cmdBackdrop');
    var palette = document.getElementById('cmdPalette');
    var input = document.getElementById('cmdInput');
    var list = document.getElementById('cmdList');
    var openBtn = document.getElementById('cmdPaletteOpen');
    if (!palette) return;
    var isMac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
    var kbd = document.getElementById('cmdKbd'); if (kbd) kbd.textContent = isMac ? '\u2318K' : 'Ctrl K';

    var cmds = [], shown = [], sel = -1, opener = null;

    function build() {
      cmds = [
        { g: 'Actions', icon: '\u2193', label: 'Download r\u00e9sum\u00e9', hint: 'PDF', run: function () { window.open(RESUME, '_blank', 'noopener'); } },
        { g: 'Actions', icon: '\u260E', label: document.documentElement.getAttribute('data-booking') === 'unavailable' ? 'Request a call' : 'Book a call', hint: document.documentElement.getAttribute('data-booking') === 'unavailable' ? 'Contact' : '30 min', run: function () {
            var el = document.querySelector('.header-cta[data-open="booking"]');
            if (el) el.click(); else if (window.GED && window.GED.openBooking) window.GED.openBooking(); else location.href = BOOK; } },
        { g: 'Actions', icon: '\u2709', label: 'Copy email', hint: EMAIL, run: function () {
            copyText(EMAIL); } },
        { g: 'Actions', icon: '\u25D0', label: 'Switch mode', hint: 'Light / dark', run: toggleTheme },
        { g: 'Actions', icon: '\u2726', label: 'Take the tour', hint: 'Walkthrough', run: startTour },
        { g: 'Pages', icon: '\u2192', label: 'About', run: function () { go(BASE + 'home/about.html'); } },
        { g: 'Pages', icon: '\u2192', label: 'Writing', run: function () { go(BASE + 'home/blog.html'); } },
        { g: 'Pages', icon: '\u2192', label: 'Store', hint: 'CHASHMA', run: function () { go(BASE + 'home/store.html'); } },
        { g: 'Pages', icon: '\u2192', label: 'Contact', run: function () { go(BASE + 'home/contact.html'); } },
        { g: 'Sections', icon: '#', label: 'Featured work', run: function () { go(sec('work')); } },
        { g: 'Sections', icon: '#', label: 'More work', run: function () { go(sec('more-work')); } },
        { g: 'Sections', icon: '#', label: 'Built & shipped', run: function () { go(sec('built')); } },
        { g: 'Sections', icon: '#', label: 'What I do & how I work', run: function () { go(sec('what-i-do')); } },
        { g: 'Sections', icon: '#', label: 'Testimonials', run: function () { go(sec('testimonials')); } }
      ];
      (window.PROJECTS || []).forEach(function (p) {
        cmds.push({ g: 'Projects', icon: '\u2192', label: p.name, hint: (p.cats || []).slice(0, 2).join(' \u00b7 '), run: function () { go(BASE + p.href); } });
      });
    }

    function render(q) {
      q = (q || '').toLowerCase().trim();
      shown = q ? cmds.filter(function (c) { return (c.label + ' ' + (c.hint || '') + ' ' + c.g).toLowerCase().indexOf(q) !== -1; }) : cmds;
      list.innerHTML = ''; sel = -1;
      if (!shown.length) {
        var li = document.createElement('li'); li.className = 'cmd-empty'; li.setAttribute('role', 'presentation'); li.textContent = 'No results'; list.appendChild(li); return;
      }
      var last = '';
      shown.forEach(function (c, i) {
        if (c.g !== last) { last = c.g; var h = document.createElement('li'); h.className = 'cmd-section-label'; h.setAttribute('role', 'presentation'); h.textContent = c.g; list.appendChild(h); }
        var li = document.createElement('li');
        li.id = 'cmdOpt' + i; li.setAttribute('role', 'option'); li.setAttribute('aria-selected', 'false');
        li.innerHTML = '<span class="cmd-item-icon" aria-hidden="true">' + esc(c.icon) + '</span><span class="cmd-item-label">' + esc(c.label) + '</span>' + (c.hint ? '<span class="cmd-item-hint">' + esc(c.hint) + '</span>' : '');
        li.addEventListener('click', function () { if (list.__dragged) return; var run = c.run; shut(true); run(); });
        li.addEventListener('mousemove', function (ev) { if (ev.sourceCapabilities && ev.sourceCapabilities.firesTouchEvents) return; if (window.matchMedia('(hover: none)').matches) return; if (sel !== i) pick(i); });
        list.appendChild(li);
      });
      pick(0);
    }
    /* Touch: only a short, still tap opens a result. Any movement over 6px, a press longer
       than 500ms, or a tap while the list is still gliding counts as a scroll and opens nothing. */
    var tY = 0, tX = 0, tT = 0, lastScroll = 0;
    list.addEventListener('scroll', function () { lastScroll = Date.now(); }, { passive: true });
    list.addEventListener('touchstart', function (e) {
      tY = e.touches[0].clientY; tX = e.touches[0].clientX; tT = Date.now();
      list.__dragged = (Date.now() - lastScroll) < 250;          /* tapping to stop a glide is not a selection */
    }, { passive: true });
    list.addEventListener('touchmove', function (e) {
      if (Math.abs(e.touches[0].clientY - tY) > 6 || Math.abs(e.touches[0].clientX - tX) > 6) list.__dragged = true;
    }, { passive: true });
    list.addEventListener('touchend', function () {
      if (Date.now() - tT > 500) list.__dragged = true;
      var d = list.__dragged; setTimeout(function () { if (list.__dragged === d) list.__dragged = false; }, 350);
    }, { passive: true });
    function pick(i) {
      var items = list.querySelectorAll('[role="option"]');
      items.forEach(function (n, k) { n.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
      sel = i;
      if (items[i]) {
        var lr = list.getBoundingClientRect(), ir = items[i].getBoundingClientRect();
        if (ir.top < lr.top) list.scrollTop -= (lr.top - ir.top); else if (ir.bottom > lr.bottom) list.scrollTop += (ir.bottom - lr.bottom);
        input.setAttribute('aria-activedescendant', items[i].id);
      }
    }
    function open() {
      opener = document.activeElement;
      loadProjects(function () { build(); render(input.value); });
      build(); render('');
      backdrop.classList.add('open'); palette.classList.remove('is-settled'); palette.classList.add('open');
      clearTimeout(palette.__st); palette.__st = setTimeout(function () { palette.classList.add('is-settled'); }, 320);
      backdrop.setAttribute('aria-hidden', 'false'); palette.setAttribute('aria-hidden', 'false');
      html.classList.add('ged-lock');
      input.value = '';
      /* Touch screens: don't focus the field on open (iOS then holds the page for the keyboard
         and the list won't scroll). The keyboard opens only when the user taps the field. */
      if (window.matchMedia('(hover: none)').matches) { list.scrollTop = 0; palette.focus({ preventScroll: true }); }
      else input.focus();
    }
    function shut(skipFocus) {
      backdrop.classList.remove('open'); palette.classList.remove('open', 'is-settled');
      backdrop.setAttribute('aria-hidden', 'true'); palette.setAttribute('aria-hidden', 'true');
      html.classList.remove('ged-lock');
      if (!skipFocus && opener && opener.focus) opener.focus();
    }
    function isOpen() { return palette.classList.contains('open'); }

    /* Availability can resolve while the palette is open; refresh its action. */
    window.addEventListener('ged:bookingavailability', function () {
      if (isOpen()) { build(); render(input.value); }
    });

    if (openBtn) openBtn.addEventListener('click', open);
    backdrop.addEventListener('click', function () { shut(); });
    /* Tap/click anywhere outside the panel closes it too */
    document.addEventListener('pointerdown', function (e) { if (isOpen() && !palette.contains(e.target) && e.target !== openBtn) shut(true); });
    /* The "Esc" key label inside the search row also closes it */
    var escK = palette.querySelector('.cmd-search-row kbd');
    if (escK) { escK.style.cursor = 'pointer'; escK.setAttribute('role', 'button'); escK.setAttribute('aria-label', 'Close search'); escK.addEventListener('click', function () { shut(); }); }
    input.addEventListener('input', function () { render(input.value); });
    palette.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' || e.key === 'Esc') { e.preventDefault(); e.stopPropagation(); shut(); return; }
      if (e.key === 'Tab') { e.preventDefault(); return; }       // focus stays in the input
      var n = list.querySelectorAll('[role="option"]').length;
      if (e.key === 'ArrowDown') { e.preventDefault(); if (n) pick((sel + 1) % n); }
      else if (e.key === 'ArrowUp') { e.preventDefault(); if (n) pick((sel - 1 + n) % n); }
      else if (e.key === 'Enter') { e.preventDefault(); var it = list.querySelectorAll('[role="option"]')[sel]; if (it) it.click(); }
    });
    document.addEventListener('keydown', function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K')) { e.preventDefault(); if (isOpen()) shut(); else open(); }
      else if (e.key === 'Escape' && isOpen()) shut();
    });
    window.GED = window.GED || {};
    window.GED.openPalette = open;
  }

  /* ─── Boot ──────────────────────────────────────────────────── */
  build();

  function ready() {
    /* Footer: replace the page's old footer, or append one. */
    var olds = document.querySelectorAll('body > footer, footer');
    var holder = document.createElement('div'); holder.innerHTML = footerHtml();
    var ft = holder.firstChild;
    if (olds.length) { var o = olds[olds.length - 1]; o.parentNode.replaceChild(ft, o); }
    else {
      var main = document.querySelector('main');
      if (main && main.parentNode === document.body) main.parentNode.insertBefore(ft, main.nextSibling);
      else document.body.appendChild(ft);
    }
    /* Skip-link target */
    var mc = document.querySelector('main') || document.querySelector('section, article');
    if (mc) {
      if (!mc.id) mc.id = 'main-content';               // never overwrite an existing id (case studies use #cs-root)
      if (!mc.hasAttribute('tabindex')) mc.setAttribute('tabindex', '-1');
      var sk = document.querySelector('.skip-link'); if (sk) sk.setAttribute('href', '#' + mc.id);
    }

    var tb = document.getElementById('navThemeToggle');
    if (tb) tb.addEventListener('click', toggleTheme);
    themeLabel();
    initSheet(); initScroll(); initPalette();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
