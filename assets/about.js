/* GREAT EAGLE DESIGNS - About page: candidate assessment + "Beyond the Resume" photos */
(function () {
  'use strict';
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ─── Candidate assessment ─────────────────────────────────── */
  function yearsSince(iso) { return (new Date() - new Date(iso + 'T00:00:00')) / (365.25 * 24 * 3600 * 1000); }
  function strengthPct(y) { return Math.max(18, Math.min(100, Math.round((y / 21) * 100))); }
  function durationFrom(iso) {
    var s = new Date(iso + 'T00:00:00'), n = new Date();
    var y = n.getFullYear() - s.getFullYear(), m = n.getMonth() - s.getMonth(), d = n.getDate() - s.getDate();
    if (d < 0) { m -= 1; d += new Date(n.getFullYear(), n.getMonth(), 0).getDate(); }
    if (m < 0) { y -= 1; m += 12; }
    var p = []; if (y > 0) p.push(y + 'y'); if (m > 0) p.push(m + 'm'); p.push(d + 'd');
    return p.join(' ');
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var rows = document.getElementById('assessRows');
  if (rows && window.GED_SKILLS) {
    rows.innerHTML = window.GED_SKILLS.map(function (s) {
      var pct = strengthPct(yearsSince(s.since));
      return '<div class="ab-row" role="row">' +
        '<span class="ab-dur" role="cell">' + durationFrom(s.since) + '</span>' +
        '<span class="ab-skill" role="cell">' + esc(s.name) + '</span>' +
        '<span class="ab-bar" role="cell" aria-label="Strength ' + pct + ' percent"><i data-w="' + pct + '"></i></span></div>';
    }).join('');
    var bars = rows.querySelectorAll('.ab-bar i');
    function fill() { bars.forEach(function (b) { b.style.width = b.getAttribute('data-w') + '%'; }); }
    if (reduce || !('IntersectionObserver' in window)) fill();
    else {
      var io = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { fill(); io.disconnect(); } }, { threshold: 0.2 });
      io.observe(rows);
    }
  }

  /* ─── Beyond the Resume: photo viewer ──────────────────────── */
  var frame = document.getElementById('abPhoto');
  if (frame) {
    var DIR = '../assets/outside of work/';
    var img = frame.querySelector('img'), count = document.getElementById('abCount');
    var prev = document.getElementById('abPrev'), next = document.getElementById('abNext');
    fetch(DIR + 'images.json').then(function (r) { return r.json(); }).then(function (files) {
      if (!files || !files.length) return;
      var i = 0;
      function show(n) {
        i = (n + files.length) % files.length;
        img.classList.add('is-swapping');
        var im = new Image();
        im.onload = im.onerror = function () {
          img.src = im.src; img.alt = 'Photo from outside work, ' + (i + 1) + ' of ' + files.length;
          img.classList.remove('is-swapping');
        };
        im.src = DIR + encodeURIComponent(files[i]).replace(/%2F/g, '/');
        count.textContent = (i + 1) + ' / ' + files.length;
      }
      prev.addEventListener('click', function () { show(i - 1); });
      next.addEventListener('click', function () { show(i + 1); });
      frame.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowLeft') { e.preventDefault(); show(i - 1); }
        else if (e.key === 'ArrowRight') { e.preventDefault(); show(i + 1); }
      });
      show(0);
    }).catch(function () { frame.hidden = true; });
  }
})();
