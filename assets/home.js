/* ══════════════════════════════════════════════════════════════
   GREAT EAGLE DESIGNS — Homepage scripts
   Theme · Nav · Command Palette · Cards · Logos · Filter · Reveal
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ─── Walkthrough step overrides (applied before inline script initialises) ── */
  window.GED_STEP_OVERRIDES = [
    { sel: '#cmdPaletteOpen', name: 'Search', above: false,
      title: 'Command palette',
      body: 'Press Ctrl K (or \u2318K) to jump anywhere: open a case study, download the r\u00e9sum\u00e9, book a call or switch mode.',
      hint: 'Click it, or use the shortcut.',
      readouts: [['ROUTES', '\u221E'], ['SPEED', 'INSTANT']] },
    { sel: '#navThemeToggle', name: 'Mode',
      title: 'Light or dark mode',
      body: "Switch the site's look to whatever is easier on your eyes. It remembers your choice.",
      hint: 'Click to toggle.',
      readouts: [['LUMENS', '72%', 0.72], ['MODE', 'DUAL']] },
    { sel: '.hero-h1', name: 'Who I am',
      title: 'Product designer',
      body: 'I research, design, build and ship. Ex-Amazon, ex-BMW, open to work in Seattle.',
      hint: 'The proof numbers sit just below.',
      readouts: [['ID', 'GD-01'], ['STATUS', 'OPEN']] },
    { sel: '#work .section-title', name: 'Featured work',
      title: 'Four case studies',
      body: 'Enterprise tools, a privacy-first consumer app, a voice service and a spatial redesign. Each card opens the full story.',
      hint: 'Click any card to read it.',
      readouts: [['PROJECTS', '04'], ['ACCESS', 'GRANTED']] },
    { sel: '#moreWorkFilters', name: 'More work', above: true,
      title: 'Filter the rest',
      body: 'Browse every project by discipline: Enterprise & FinTech, Product & UX, or Industrial & Spatial.',
      hint: 'Pick a filter.',
      readouts: [['TOTAL', '07'], ['FILTER', 'ON']] },
    { sel: '#built .section-title', name: 'Built by me', above: true,
      title: 'Built and shipped',
      body: 'A live app, a free Chrome extension and an essay, all made by me.',
      hint: 'Open any of them.',
      readouts: [['SHIPPED', '03'], ['STATUS', 'LIVE']] },
    { sel: '.contact-title', name: 'Contact', above: true,
      title: 'Get in touch',
      body: 'Book a 30-minute call, email, LinkedIn or download the r\u00e9sum\u00e9.',
      hint: 'Every option is right here.',
      readouts: [['UPLINK', 'LIVE'], ['ENC', 'AES']] }
  ];
  /* Phones: fewer steps, each aimed at something visible on a small screen. */
  if (window.matchMedia('(max-width: 600px)').matches) window.GED_STEP_OVERRIDES = [
    { sel: '#mobileMenuBtn', name: 'Menu',
      title: 'Menu',
      body: 'Pages, search, light or dark mode, the r\u00e9sum\u00e9 and this tour all live here.',
      hint: 'Tap it any time.',
      readouts: [['ROUTES', '09'], ['MODE', 'DUAL']] },
    { sel: '.hero-h1', name: 'Who I am',
      title: 'Product designer',
      body: 'I research, design, build and ship. Ex-Amazon, ex-BMW, open to work in Seattle.',
      hint: 'The proof numbers sit just below.',
      readouts: [['ID', 'GD-01'], ['STATUS', 'OPEN']] },
    { sel: '#featuredGrid .work-card', name: 'Featured work',
      title: 'Four case studies',
      body: 'Each card plays a short clip as it reaches the middle of the screen. Tap one for the full story.',
      hint: 'Scroll to see all four.',
      readouts: [['PROJECTS', '04']] },
    { sel: '#moreWorkFilters', name: 'More work',
      title: 'Filter the rest',
      body: 'Every project, by discipline.',
      hint: 'Pick a filter.',
      readouts: [['TOTAL', '07']] },
    { sel: '.contact-title', name: 'Contact',
      title: 'Get in touch',
      body: 'Book a 30-minute call, email, LinkedIn or download the r\u00e9sum\u00e9.',
      hint: 'Every option is right here.',
      readouts: [['UPLINK', 'LIVE']] }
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
  var MORE_IDS = ['opex', 'alexa', 'sous-chef', 'fast-food-research', 'souschef-brand', 'bmw', 'comment-panel', 'metrics', 'origami'];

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
