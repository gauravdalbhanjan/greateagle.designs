/* ═══ About · Player card (PHONE-ONLY EXPERIMENT) ══════════════════════════
   On phones (< 600px) the About page is shown as one game-style character
   card with tabs: Profile, Stats, Origin, Quest log, Inventory, Now.
   Laptops and tablets keep the normal About page.

   TO TURN IT OFF: set PLAYER_CARD = false below (or remove the two
   <link>/<script> lines for player-card.* from home/about.html).

   Content is taken from the About page itself and data/skills.js; no
   invented numbers (stat bars use the same live years-since formula). */
(function () {
  'use strict';
  var PLAYER_CARD = false;   /* parked 3 Dec 2026: keep the current About page; set true to try it again */
  if (!PLAYER_CARD) return;
  var mq = window.matchMedia('(max-width: 600px)');
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var built = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function yearsSince(iso) { return (new Date() - new Date(iso + 'T00:00:00')) / (365.25 * 24 * 3600 * 1000); }
  function strengthPct(y) { return Math.max(18, Math.min(100, Math.round((y / 21) * 100))); }
  function yrs(iso) { var y = yearsSince(iso); return y >= 1 ? Math.floor(y) + ' yr' + (Math.floor(y) === 1 ? '' : 's') : Math.max(1, Math.round(y * 12)) + ' mo'; }

  var BASE = '../';
  var RESUME = BASE + 'assets/Gaurav_Dalbhanjan_Master_CV_Product_UX.pdf';

  var QUESTS = [
    ['2026 \u2014 Now', 'UX Designer', 'PCL Parkinson Consulting \u00B7 Seattle, WA (Remote)', 'Shipping end-to-end products with applied AI solutions, brand assets and design system.', true],
    ['2025 \u2014 2026', 'Creative Designer', 'Amazon \u00B7 Seattle, WA', 'Designing and digitizing UI/UX for Global Corporate FP&A tools to help executives plan smarter, act faster, and drive progress.'],
    ['2024 \u2014 2025', 'Industrial Design Intern', 'AtmoSpark Technologies Inc \u00B7 Houston, TX', 'Shipped novel patented technology to harvest water from the atmosphere for defense and industrial applications. Clients: Munters, US Army, Daikin.'],
    ['2023 \u2014 2024', 'Industrial Design UX Intern', 'BMW Group \u00B7 Greenville, SC', 'Delivered a workspace redesign addressing employee well-being to boost productivity, collaboration and innovative thinking through multisensory spatial design.'],
    ['2022', 'Student Administrative Assistant', 'SCAD \u00B7 Savannah, GA', "Assisted the Deans' office in administration, developing thorough knowledge of the college, academic programs and student support services."],
    ['2021', 'Process Design Engineer', 'Equipment Manufacturer \u00B7 Pune, India', 'Improved manufacturing processes of complex equipment through Six Sigma principles, improving productivity by 42% and mentoring junior engineers.'],
    ['2018 \u2014 2020', 'Graduate Assistant', 'UNC Charlotte \u00B7 Charlotte, NC', 'Handled teaching duties, authored examinations, and mentored undergraduate students through dedicated office hours and constructive feedback.']
  ];
  /* "Now": public projects only, with their real status */
  var NOW = [
    ['SousChef Lite', 'A private, pantry-first cooking app. No sign-up, nothing on a server.', 'LIVE', 'https://souschef-hvj5.vercel.app/', 'Open app'],
    ['SousChef product line', 'Two automated kiosk concepts, a countertop device and the app, under one brand.', 'CONCEPT', BASE + 'home/souschef-brand.html', 'Read'],
    ['Alexa for the 3.1B people offline', 'One assistant in three tiers: a plain call, a screen, then the room.', 'CONCEPT', BASE + 'home/alexa-virtual-assistant.html', 'Read'],
    ['BMW IT Research Center', 'Design delivered; physical workspace under construction by BMW.', 'DESIGN DELIVERED', BASE + 'home/bmw-workspace.html', 'Read']
  ];

  function stamp(s) {
    var c = /^live/i.test(s) ? ' pc-stamp--live' : /^(concept|under\s+construction)/i.test(s) ? ' pc-stamp--concept' : '';
    return '<span class="pc-stamp' + c + '">' + esc(s) + '</span>';
  }

  function build() {
    if (built) return; built = true;
    var main = document.getElementById('main-content'); if (!main) return;
    var skills = (window.GED_SKILLS || []).slice().sort(function (a, b) { return new Date(a.since) - new Date(b.since); });

    var tabs = [
      { id: 'profile', label: 'Profile', html:
        '<div class="pc-hero">' +
          '<div class="pc-portrait"><img src="' + BASE + 'assets/logo/badge-1.webp" alt="Gaurav Dalbhanjan" width="600" height="625" decoding="async"></div>' +
          '<div class="pc-id">' +
            '<p class="pc-k">Player</p><h1 class="pc-name">Gaurav<br>Dalbhanjan</h1>' +
            '<p class="pc-class">Vision | UX/UI | AI | Ship</p>' +
            stamp('LIVE \u00B7 Open to work') +
          '</div></div>' +
        '<dl class="pc-sheet">' +
          '<div><dt>Class</dt><dd>Multidisciplinary product designer</dd></div>' +
          '<div><dt>Guilds</dt><dd>Ex-Amazon, Ex-BMW &amp; Startups</dd></div>' +
          '<div><dt>Base</dt><dd>Seattle, WA, USA</dd></div>' +
          '<div><dt>Training</dt><dd>MA Industrial Design (SCAD) \u00B7 BE Mechanical Engineering</dd></div>' +
        '</dl>' +
        '<p class="pc-quote">\u201CBridging engineering logic and human-centered craft.\u201D</p>' },
      { id: 'stats', label: 'Stats', html:
        '<p class="pc-k">Skill stats \u00B7 counted live from the day each skill started</p>' +
        '<ol class="pc-stats">' + skills.map(function (s) {
          var p = strengthPct(yearsSince(s.since));
          return '<li><span class="pc-stat-n">' + esc(s.name) + '</span><span class="pc-stat-y">' + yrs(s.since) + '</span>' +
            '<span class="pc-bar" role="img" aria-label="' + esc(s.name) + ': ' + yrs(s.since) + '"><i style="--w:' + p + '%"></i></span></li>';
        }).join('') + '</ol>' },
      { id: 'origin', label: 'Origin', html:
        '<p class="pc-k">Origin story</p>' +
        '<ol class="pc-beats">' +
          '<li><b>Ch. 1</b><p>As a child, I was always sketching and redesigning the world around me, unaware that <em>everything had once been designed by someone</em>.</p></li>' +
          '<li><b>Ch. 2</b><p>Engineering is rooted in logic. Design is about philosophy, poetry, emotions and human experiences. The switch was tough, but engineering gave me <em>a \u201Cnever give up\u201D mindset</em>.</p></li>' +
          '<li><b>Ch. 3</b><p>I stand for Good, Ethical, Creative, Sustainable and Innovative Design: design <em>that positively impacts human life</em>.</p></li>' +
        '</ol>' +
        '<p class="pc-quote">Let\u2019s create that future together! \u2014 GD</p>' },
      { id: 'quests', label: 'Quest log', html:
        '<p class="pc-k">Quest log \u00B7 newest first</p>' +
        '<ol class="pc-quests">' + QUESTS.map(function (q) {
          return '<li' + (q[4] ? ' class="is-active"' : '') + '><span class="pc-q-when">' + esc(q[0]) + (q[4] ? ' \u00B7 <b>Active quest</b>' : '') + '</span>' +
            '<h3>' + esc(q[1]) + '</h3><p class="pc-q-org">' + esc(q[2]) + '</p><p>' + esc(q[3]) + '</p></li>';
        }).join('') + '</ol>' },
      { id: 'inventory', label: 'Inventory', html:
        '<p class="pc-k">Inventory</p>' +
        '<ul class="pc-inv">' +
          '<li><b>Master\u2019s in Industrial Design</b><span>Savannah College of Art and Design, USA</span></li>' +
          '<li><b>Bachelor\u2019s in Mechanical Engineering</b><span>Savitribai Phule Pune University, India</span></li>' +
          '<li><b>Side skills</b><span>Reading, writing, composing music, playing instruments, cooking, science exhibitions</span></li>' +
        '</ul>' +
        '<p class="pc-quote">Noticing pattern, timing, and constraint, then making sense out of them. That is the exact instinct I bring to design.</p>' },
      { id: 'now', label: 'Now', html:
        '<p class="pc-k">Now playing</p>' +
        '<ul class="pc-now">' + NOW.map(function (n) {
          return '<li><div class="pc-now-top"><h3>' + esc(n[0]) + '</h3>' + stamp(n[2]) + '</div><p>' + esc(n[1]) + '</p>' +
            '<a class="pc-link" href="' + n[3] + '"' + (/^https?:/.test(n[3]) ? ' target="_blank" rel="noopener"' : '') + '>' + esc(n[4]) + ' \u2192</a></li>';
        }).join('') + '</ul>' }
    ];

    var card = document.createElement('section');
    card.className = 'pc'; card.setAttribute('aria-label', 'About Gaurav Dalbhanjan, player card');
    card.innerHTML =
      '<div class="pc-frame">' +
        '<span class="pc-crop pc-crop--tl"></span><span class="pc-crop pc-crop--tr"></span><span class="pc-crop pc-crop--bl"></span><span class="pc-crop pc-crop--br"></span>' +
        '<div class="pc-top"><span class="pc-no">Card A-01</span><img class="pc-mark" src="' + BASE + 'assets/logo/GreatEagleDesigns_logo_Nov26.png" alt="" width="28" height="28"></div>' +
        '<div class="pc-tabs" role="tablist" aria-label="Player card sections">' + tabs.map(function (t, i) {
          return '<button type="button" role="tab" id="pc-t-' + t.id + '" aria-controls="pc-p-' + t.id + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '">' + esc(t.label) + '</button>';
        }).join('') + '</div>' +
        '<div class="pc-panels">' + tabs.map(function (t, i) {
          return '<div class="pc-panel" role="tabpanel" id="pc-p-' + t.id + '" aria-labelledby="pc-t-' + t.id + '"' + (i ? ' hidden' : '') + '>' + t.html + '</div>';
        }).join('') + '</div>' +
        '<div class="pc-dots" aria-hidden="true">' + tabs.map(function (t, i) { return '<i' + (i === 0 ? ' class="on"' : '') + '></i>'; }).join('') + '</div>' +
      '</div>' +
      '<nav class="pc-actions" aria-label="Next moves">' +
        '<a class="pc-btn pc-btn--primary" href="' + BASE + 'index.html#work">See my work</a>' +
        '<a class="pc-btn" href="' + BASE + 'home/contact.html#book" data-open="booking" data-booking-label="Book a call"><span class="booking-cta-book">Book a call</span><span class="booking-cta-request">Request a call</span></a>' +
        '<a class="pc-btn" href="' + RESUME + '" target="_blank" rel="noopener">R\u00E9sum\u00E9</a>' +
        '<button type="button" class="pc-btn" data-pc-go="now">What I\u2019m on now</button>' +
      '</nav>' +
      '<button type="button" class="pc-classic">View the classic About page</button>';
    main.parentNode.insertBefore(card, main);
    document.documentElement.classList.add('pc-on');

    var btns = [].slice.call(card.querySelectorAll('[role="tab"]'));
    var panels = [].slice.call(card.querySelectorAll('.pc-panel'));
    var dots = [].slice.call(card.querySelectorAll('.pc-dots i'));
    var cur = 0;
    function show(i, focus) {
      i = (i + btns.length) % btns.length; cur = i;
      btns.forEach(function (b, k) { b.setAttribute('aria-selected', k === i); b.tabIndex = k === i ? 0 : -1; });
      panels.forEach(function (p, k) { p.hidden = k !== i; });
      dots.forEach(function (d, k) { d.classList.toggle('on', k === i); });
      btns[i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduce ? 'auto' : 'smooth' });
      if (focus) btns[i].focus();
      if (panels[i].id === 'pc-p-stats') animateBars(panels[i]);
    }
    function animateBars(p) { p.querySelectorAll('.pc-bar i').forEach(function (b) { b.classList.add('go'); }); }
    btns.forEach(function (b, i) { b.addEventListener('click', function () { show(i); }); });
    card.querySelector('.pc-tabs').addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight') { e.preventDefault(); show(cur + 1, true); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); show(cur - 1, true); }
    });
    /* swipe the card body left / right to change tab */
    var sx = 0, sy = 0, body = card.querySelector('.pc-panels');
    body.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    body.addEventListener('touchend', function (e) {
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) show(cur + (dx < 0 ? 1 : -1));
    }, { passive: true });
    card.querySelector('[data-pc-go="now"]').addEventListener('click', function () { show(btns.length - 1); card.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth' }); });
    card.querySelector('.pc-classic').addEventListener('click', function () {
      document.documentElement.classList.remove('pc-on'); card.remove();
      try { sessionStorage.setItem('ged:pc-off', '1'); } catch (e) {}
    });
  }

  function check() {
    var off = false; try { off = sessionStorage.getItem('ged:pc-off') === '1'; } catch (e) {}
    if (mq.matches && !off) build();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', check); else check();
  if (mq.addEventListener) mq.addEventListener('change', function () { if (!mq.matches) document.documentElement.classList.remove('pc-on'); else if (built) document.documentElement.classList.add('pc-on'); else check(); });
})();
