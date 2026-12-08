/* data/skills.js - single source for capabilities and project evidence.
   Experience durations are computed live from `since`; evidence links point
   to the case studies where each capability was used. */
window.GED_SKILLS = [
  { name: 'Problem-Solving',     since: '2004-12-01', evidence: 'OPEX: contextual inquiry + friction mapping', evidenceHref: 'opex-allocation.html' },
  { name: 'User Research',       since: '2017-10-22', evidence: 'BMW: 6 interviews + on-site observation', evidenceHref: 'bmw-workspace.html' },
  { name: 'AI Practitioner',     since: '2023-02-21', evidence: 'SousChef: on-device AI measured, then switched off', evidenceHref: 'sous-chef-device.html' },
  { name: 'Product Vision',      since: '2018-10-22', evidence: 'SousChef: pantry-first guest experience', evidenceHref: 'sous-chef-device.html' },
  { name: 'Tech Adaptability',   since: '2011-09-11', evidence: 'SousChef: browser-only app + IndexedDB', evidenceHref: 'sous-chef-device.html' },
  { name: 'Business Strategy',   since: '2019-05-23', evidence: 'Executive Metrics: one dashboard, one truth', evidenceHref: 'executive-metrics.html' },
  { name: 'Cross-collaboration', since: '2018-10-22', evidence: 'BMW: 20-person cross-disciplinary studio', evidenceHref: 'bmw-workspace.html' },
  { name: 'DFM & Prototyping',   since: '2010-05-22', evidence: 'SousChef: CAD + physical prototype', evidenceHref: 'sous-chef-device.html' },
  { name: 'Brand Design',        since: '2011-09-11', evidence: 'SousChef: product line and brand system', evidenceHref: 'souschef-brand.html' }
].sort(function (a, b) { return new Date(a.since) - new Date(b.since); });
