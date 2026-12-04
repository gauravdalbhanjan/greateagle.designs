/* data/skills.js - single source for the skills list (About page flip card + candidate assessment).
   Sorted longest tenure first. Durations and strength are computed live from `since`. */
window.GED_SKILLS = [
  { name: 'Problem-Solving',     since: '2004-12-01' },
  { name: 'User Research',       since: '2017-10-22' },
  { name: 'AI Practitioner',     since: '2023-02-21' },
  { name: 'Product Vision',      since: '2018-10-22' },
  { name: 'Tech Adaptability',   since: '2011-09-11' },
  { name: 'Business Strategy',   since: '2019-05-23' },
  { name: 'Cross-collaboration', since: '2018-10-22' },
  { name: 'DFM & Prototyping',   since: '2010-05-22' },
  { name: 'Brand Design',        since: '2011-09-11' }
].sort(function (a, b) { return new Date(a.since) - new Date(b.since); });
