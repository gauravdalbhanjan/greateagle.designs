/* ══════════════════════════════════════════════════════════════
   GREAT EAGLE DESIGNS — Homepage scripts
   Theme · Nav · Command Palette · Cards · Logos · Filter · Reveal
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─── Walkthrough step overrides (applied before tour.js initialises) ──
   The preview stage is a same-origin iframe, so these selectors are resolved
   against the live homepage document inside that iframe. */
  window.GED_STEP_OVERRIDES = [
    { sel: '#cmdPaletteOpen', panelSel: '#cmdPalette', listSel: '#cmdList', palette: true, name: 'Search',
      title: 'Search & command palette',
      body: 'Open the command palette, then scroll to morph the live page from desktop to phone width. The palette stays open while the layout responds.',
      hint: 'Scroll to morph. Click Next when you are ready.',
      readouts: [['ROUTES', '\u221E'], ['PREVIEW', 'LIVE']] },
    { sel: '#navThemeToggle', name: 'Theme',
      title: 'Light or dark mode',
      body: "Switch the site's look to whatever is easier on your eyes. It remembers your choice.",
      hint: 'Scroll to morph the live header.',
      readouts: [['LUMENS', '72%', 0.72], ['MODE', 'DUAL']] },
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
      readouts: [['PROJECTS', '04'], ['GRID', 'LIVE']] },
    { sel: '#moreWorkFilters', name: 'Work filters',
      title: 'One grid, five live filters',
      body: 'Keep scrolling to cycle All, Product & UX, Enterprise & FinTech, AI & Privacy, and Industrial & Spatial. Each tab is clicked in the live page.',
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
      readouts: [['VIEWS', '05'], ['FILTER', 'LIVE']] },
    { sel: '#moreWorkGrid', name: 'Case studies',
      title: 'Deep-dive case studies',
      body: 'Scroll to move between Executive Metrics and the FP&A Design System while the project grid responds to the narrower preview.',
      hint: 'Scroll to morph and switch case studies.',
      targets: [
        '#moreWorkGrid .work-card[href="home/executive-metrics.html"]',
        '#moreWorkGrid .work-card[href="home/design-system-comment-panel.html"]'
      ],
      readouts: [['FILES', '02'], ['ACCESS', 'GRANTED']] }
  ];


  /* ─── Reveal observer (module-level so card builder can use it) ── */
  var revealObserver = null;

  function observeReveal(el) {
    if (revealObserver) {
      revealObserver.observe(el);
    } else {
      /* Fallback if observer not yet built or unsupported */
      el.classList.add('visible');
    }
  }

  /* ─── Run after DOM ready ────────────────────────────────────── */
  document.addEventListener('DOMContentLoaded', function () {

    /* ── Reveal animation observer (must run first so observer is ready) ── */
    initReveal();

    /* ── Same staggered scroll reveal for "Beyond the work" and "Working with me" cards ── */
    document.querySelectorAll('.built-card, .tstm').forEach(function (el) {
      el.classList.remove('reveal');
      el.classList.add('work-card-rv');
      observeCard(el);
    });

    /* ── Build Featured Work grid ── */
    buildFeaturedGrid();

    /* ── Build More Work grid ── */
    buildMoreGrid();

    /* ── Build Logo strip ── */
    buildLogoStrip();

  });


  /* ══════════════════════════════════════════════════════════════
     FEATURED WORK GRID
     ══════════════════════════════════════════════════════════════ */
  var FEATURED_IDS = ['opex', 'sous-chef', 'alexa', 'bmw'];

  function buildFeaturedGrid() {
    var grid = document.getElementById('featuredGrid');
    if (!grid || typeof PROJECTS === 'undefined') return;
    var featured = FEATURED_IDS.map(function (id) {
      return PROJECTS.find(function (p) { return p.id === id; });
    }).filter(Boolean);
    featured.forEach(function (p) {
      grid.appendChild(makeWorkCard(p, true));
    });
  }

  /* ══════════════════════════════════════════════════════════════
     MORE WORK GRID
     ══════════════════════════════════════════════════════════════ */
  var MORE_IDS = ['opex', 'alexa', 'spatialtuner', 'sous-chef', 'fast-food-research', 'souschef-brand', 'bmw', 'comment-panel', 'metrics', 'origami'];

  function buildMoreGrid() {
    var grid = document.getElementById('moreWorkGrid');
    if (!grid || typeof PROJECTS === 'undefined') return;
    var projects = MORE_IDS.map(function (id) {
      return PROJECTS.find(function (p) { return p.id === id; });
    }).filter(Boolean);
    projects.forEach(function (p) {
      var card = makeWorkCard(p, false);
      card.setAttribute('data-services', (p.services || []).join(','));
      grid.appendChild(card);
    });

    /* Filter bar */
    var filterBtns = document.querySelectorAll('#moreWorkFilters .filter-btn');
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        filterBtns.forEach(function (b) {
          b.classList.remove('active');
          b.setAttribute('aria-selected', 'false');
        });
        btn.classList.add('active');
        btn.setAttribute('aria-selected', 'true');
        var filter = btn.getAttribute('data-filter');
        applyFilter(filter);
      });
    });
  }

  function applyFilter(filter) {
    var cards = document.querySelectorAll('#moreWorkGrid .work-card');
    cards.forEach(function (card) {
      if (filter === 'all') {
        card.hidden = false;
      } else {
        var services = (card.getAttribute('data-services') || '').split(',');
        card.hidden = services.indexOf(filter) === -1;
      }
    });
  }


  /* ══════════════════════════════════════════════════════════════
     WORK CARD BUILDER
     ══════════════════════════════════════════════════════════════ */
  var POSTER_MAP = {
    'opex':          'assets/thumbnails/env/opex.webp',
    'sous-chef':     'assets/thumbnails/env/sous-chef-lite-devices-2.webp',  /* from assets/og/sous-chef-device new.jpg; hover GIF unchanged */
    'alexa':         'assets/thumbnails/env/alexa-devices.webp',            /* from assets/og/alexa-virtual-assistant.pre-full new.jpg; hover GIF unchanged */
    'bmw':           'assets/BMW/web/after-redesign.webp',   /* same redesign photo as Fig. 2.1; hover GIF unchanged */
    'comment-panel': 'assets/thumbnails/env/comment-panel.webp',
    'metrics':       'assets/thumbnails/env/metrics-card.webp',   /* first frame of the hover GIF, centre-cropped like the GIF */
    'origami':       'assets/thumbnails/origami-opening.webp'  /* opening frame of the GIF */
  };
  /* Projects that keep their still on hover (none right now). */
  var NO_SWAP = {};

  function makeWorkCard(p, featured) {
    var a = document.createElement('a');
    a.className = 'work-card work-card-rv';
    observeCard(a);
    a.href = p.href;

    var poster = POSTER_MAP[p.id] || p.poster || p.img;
    var gifSrc = p.img;
    var canSwap = gifSrc && gifSrc !== poster && !NO_SWAP[p.id];

    /* Media */
    var media = document.createElement('div');
    media.className = 'work-card-media';

    var img = document.createElement('img');
    img.src = poster;
    img.alt = p.name;
    img.loading = 'lazy';
    img.decoding = 'async';

    var overlay = document.createElement('div');
    overlay.className = 'work-card-overlay';
    overlay.textContent = 'Read case study →';

    media.appendChild(img);
    media.appendChild(overlay);

    /* GIF on hover — desktop + fine pointer + no prefers-reduced-motion only */
    if (canSwap) {
      (function (imgEl, gif, still) {
        var canAnimate =
          window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
          !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!canAnimate) {
          /* Phones and tablets (no hover): play the GIF while the card crosses the middle of the screen. */
          if (window.matchMedia('(hover: none)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) observeCentre(a, imgEl, gif, still);
          return;
        }
        a.addEventListener('pointerenter', function () { imgEl.src = gif; });
        a.addEventListener('pointerleave', function () { imgEl.src = still; });
      })(img, gifSrc, poster);
    }

    /* Body */
    var body = document.createElement('div');
    body.className = 'work-card-body';

    /* Top line: category on the left, status on the far right (same colours as the case-study stamps). */
    var meta = document.createElement('div');
    meta.className = 'work-card-meta';
    var cat = document.createElement('span');
    cat.className = 'work-card-cat';
    cat.textContent = (p.cats || []).slice(0, 2).join(' · ');
    meta.appendChild(cat);
    if (p.status) {
      var s = String(p.status).trim();
      var st = document.createElement('span');
      st.className = 'work-card-status' + (/^live\b/i.test(s) ? ' is-live' : /^(concept|under\s+construction)\b/i.test(s) ? ' is-concept' : ' is-other');
      st.textContent = s;
      meta.appendChild(st);
    }

    var title = document.createElement('h3');
    title.className = 'work-card-title';
    title.textContent = p.name;

    var desc = document.createElement('p');
    desc.className = 'work-card-desc';
    desc.textContent = p.desc;

    var chips = document.createElement('div');
    chips.className = 'work-card-chips';
    (p.chips || []).forEach(function (chip) {
      var span = document.createElement('span');
      span.className = 'work-card-chip';
      span.textContent = chip;
      chips.appendChild(span);
    });

    body.appendChild(meta);
    body.appendChild(title);
    body.appendChild(desc);
    if (p.chips && p.chips.length) body.appendChild(chips);

    if (featured) {
      if (p.role) {
        var role = document.createElement('div');
        role.className = 'work-card-role';
        role.innerHTML = '<span>My role</span> ';
        role.appendChild(document.createTextNode(p.role));
        body.appendChild(role);
      }
      var more = document.createElement('span');
      more.className = 'work-card-link';
      more.textContent = 'Read case study \u2192';
      body.appendChild(more);
    }

    a.appendChild(media);
    a.appendChild(body);

    return a;
  }


  /* ══════════════════════════════════════════════════════════════
     LOGO STRIP
     ══════════════════════════════════════════════════════════════ */
  function buildLogoStrip() {
    var grid = document.getElementById('logosGrid');
    if (!grid) return;

    fetch('assets/companies-logos/logos.json')
      .then(function (r) { return r.json(); })
      .then(function (logos) {
        logos.forEach(function (filename) {
          var key = filename.replace(/\.[^.]+$/, '');
          var NAMES = { amazon: 'Amazon', atmospark: 'AtmoSpark Technologies', bmw: 'BMW', daikin: 'Daikin',
            ibm: 'IBM', munters: 'Munters', parkinson: 'PCL Parkinson Consulting',
            scad: 'Savannah College of Art and Design', usarmy: 'US Army' };
          var img = document.createElement('img');
          img.src = 'assets/companies-logos/' + filename;
          img.alt = NAMES[key] || key;
          /* The seal has a faint tinted fill; keep it as-is (greyscale) instead of the solid-mark filter. */
          img.className = 'logo-item' + (key === 'usarmy' ? ' logo-plain' : '');
          img.loading = 'lazy';
          grid.appendChild(img);
        });
      })
      .catch(function () {
        /* Fail silently — logos are decorative */
      });
  }


  /* ══════════════════════════════════════════════════════════════
     REVEAL ANIMATION
     ══════════════════════════════════════════════════════════════ */
  /* Staggered scroll reveal for project cards: each card fades and rises
     as it enters the viewport. Cards that arrive together (one row) come
     in one after another, 90 ms apart. Reduced motion: shown at once. */
  var cardObserver = null, cardQueue = [], cardTimer = null;
  function showCards() {
    cardQueue.sort(function (x, y) {
      var a = x.getBoundingClientRect(), b = y.getBoundingClientRect();
      return (a.top - b.top) || (a.left - b.left);
    });
    cardQueue.forEach(function (el, i) {
      el.style.setProperty('--rv-delay', Math.min(i, 5) * 90 + 'ms');
      el.classList.add('is-in');
    });
    cardQueue = []; cardTimer = null;
  }
  /* One card at a time plays its GIF: the one crossing a thin band in the middle of the viewport. */
  var centreObs = null, centreMap = new WeakMap(), playing = null;
  /* Soft cross-fade: the GIF sits in its own layer over the still and fades in/out. */
  function fadeGif(card, on) {
    var d = centreMap.get(card); if (!d) return;
    var layer = card.querySelector('.work-card-gif');
    if (!layer) {
      layer = document.createElement('img'); layer.className = 'work-card-gif'; layer.alt = ''; layer.setAttribute('aria-hidden', 'true');
      d.img.parentNode.insertBefore(layer, d.img.nextSibling);
    }
    if (on) {
      if (layer.getAttribute('src') !== d.gif) { layer.onload = function () { layer.classList.add('is-on'); }; layer.src = d.gif; }
      else layer.classList.add('is-on');
    } else layer.classList.remove('is-on');
  }
  function observeCentre(card, img, gif, still) {
    if (!('IntersectionObserver' in window)) return;
    centreMap.set(card, { img: img, gif: gif, still: still });
    if (!centreObs) {
      centreObs = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          var d = centreMap.get(e.target); if (!d) return;
          if (e.isIntersecting) {
            if (playing && playing !== e.target) fadeGif(playing, false);
            playing = e.target; fadeGif(e.target, true);
          } else if (playing === e.target) { fadeGif(e.target, false); playing = null; }
        });
      }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    }
    centreObs.observe(card);
  }
  function observeCard(el) {
    var still = !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (still) { el.classList.add('is-in'); return; }
    if (!cardObserver) {
      cardObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (!e.isIntersecting) return;
          cardObserver.unobserve(e.target);
          cardQueue.push(e.target);
        });
        if (cardQueue.length && !cardTimer) cardTimer = requestAnimationFrame(showCards);
      }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    }
    /* observe once the card is in the page */
    requestAnimationFrame(function () { cardObserver.observe(el); });
    /* safety: never leave a card hidden (e.g. printed, or observer blocked) */
    setTimeout(function () { if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < window.innerHeight) el.classList.add('is-in'); }, 2500);
  }

  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      document.querySelectorAll('.reveal').forEach(function (el) {
        el.classList.add('visible');
      });
      /* observeReveal fallback already handles future elements */
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1 });

    /* Observe static .reveal elements already in the DOM */
    document.querySelectorAll('.reveal').forEach(function (el) {
      revealObserver.observe(el);
    });
  }


})();
