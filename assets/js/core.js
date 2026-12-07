/* Shared chrome, environmental cost strip, dialogs, search, skeleton, error simulation. */
(function () {
  'use strict';
  var BT = window.BT;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(k) || 'null'); sessionStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  function pstore(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k) || 'null'); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }

  /* ---------- Icons ---------- */
  var I = {
    leaf: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="12" cy="12" r="11" fill="#e3f4ea"/><path d="M7 16c0-5 3.5-8 10-8 0 6-3 9.500-8.500 9.500M7 17c2-3 4-5 7-6.500" stroke="#14602f" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    search: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500" stroke="currentColor" stroke-width="2"/><path d="M15.500 15.500L21 21" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    arrow: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2 8h11M9 3.500L13.500 8 9 12.500" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back: '<svg width="14" height="14" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M14 8H3M7 3.500L2.500 8 7 12.500" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    ext: '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M4 12L12 4M6 4h6v6" stroke="currentColor" stroke-width="1.800" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    check: '<svg viewBox="0 0 12 12" fill="none" aria-hidden="true"><path d="M2 6.500l2.500 2.500L10 3" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    chev: '<svg width="18" height="18" viewBox="0 0 20 20" fill="none" aria-hidden="true"><path d="M5 7.500l5 5 5-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    plus: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 5v14M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    minus: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h14" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    reset: '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    warn: '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 3l10 18H2L12 3z" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/><path d="M12 10v5M12 18v.01" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>',
    star: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.800l2.500 5.300 5.800.7-4.300 4 1.200 5.700L10 14.600 4.800 17.500 6 11.800 1.700 7.800l5.800-.7L10 1.800z" fill="currentColor"/></svg>',
    starO: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.800l2.500 5.300 5.800.7-4.300 4 1.200 5.700L10 14.600 4.800 17.500 6 11.800 1.700 7.800l5.800-.7L10 1.800z" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round"/></svg>'
  };
  var glyphs = {
    bike: '<g fill="none" stroke="#fff" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"><circle cx="-6.500" cy="3.500" r="4"/><circle cx="6.500" cy="3.500" r="4"/><path d="M-6.500 3.500L-2 -4h5.500l3 7.500M-2 -4l3.500 7.500M3.500 -4L2 -6.500h-2.500M-3.500 -5.500h3"/></g>',
    car: '<g fill="none" stroke="#fff" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"><path d="M-8.500 3.500v-4.500l2-5a2 2 0 0 1 1.900-1.300h9.200a2 2 0 0 1 1.900 1.300l2 5v4.500M-9.500 3.500h19M-8.500 -1h17"/><path d="M-6 6.500v2M6 6.500v2"/><circle cx="-5" cy="1.800" r=".6" fill="#fff"/><circle cx="5" cy="1.800" r=".6" fill="#fff"/></g>'
  };
  function badge(kind, size) {
    size = size || 56;
    if (kind === 'shuttle') return '<img src="assets/img/bline-badge.png" width="' + size + '" height="' + size + '" alt="" style="border-radius:50%">';
    return '<svg width="' + size + '" height="' + size + '" viewBox="-24 -24 48 48" aria-hidden="true"><circle r="23.500" fill="#094c7e"/><circle r="19.500" fill="#f26e52"/>' + glyphs[kind] + '</svg>';
  }
  function stars(n) {
    var s = '';
    for (var i = 1; i <= 5; i++) s += i <= n ? I.star : I.starO;
    return '<span class="stars" role="img" aria-label="' + n + ' of 5 stars for sustainability">' + s + '</span>';
  }

  /* ---------- Simulation flags (prototype only) ---------- */
  var sim = store('bt-sim') || { map: false, page: false, offline: false };
  (function () {
    var q = new URLSearchParams(location.search).get('sim');
    if (q) { var k0 = q.split(',').filter(function (k) { return k in sim; })[0]; if (k0) { Object.keys(sim).forEach(function (k) { sim[k] = k === k0; }); store('bt-sim', sim); } }
    var on = Object.keys(sim).filter(function (k) { return sim[k]; });
    if (on.length > 1) { on.slice(1).forEach(function (k) { sim[k] = false; }); store('bt-sim', sim); }
  })();
  function setSim(k, v) { sim[k] = v; store('bt-sim', sim); }

  /* ---------- Chrome ---------- */
  var NAV = [
    { id: 'hub', label: 'Home', href: 'index.html' },
    { id: 'transit', label: 'Public Transit', href: 'transit.html' },
    { id: 'biking', label: 'Biking', href: 'biking.html' },
    { id: 'driving', label: 'Driving & Parking', href: 'driving.html' }
  ];
  function ecoConfig() { return (document.body.getAttribute('data-eco') || 'shuttle:Shuttle or transit,bike,drive').split(','); }

  function buildTop() {
    var page = document.body.getAttribute('data-nav') || document.body.getAttribute('data-page');
    var nav = NAV.map(function (n) { return '<li><a href="' + n.href + '"' + (n.id === page ? ' aria-current="page"' : '') + '>' + n.label + '</a></li>'; }).join('');
    return '' +
      '<div class="banner" id="offline-banner" role="status" hidden><div class="wrap">' + I.warn.replace('width="28" height="28"', 'width="20" height="20"') + '<span>You’re offline. Maps and filters you already loaded still work, but live shuttle tracking and outside links need a connection.</span></div></div>' +
      '<header class="hdr"><div class="wrap hdr__in">' +
      '<a class="logo" href="https://www.bentley.edu/" aria-label="Bentley University home"><img src="assets/img/logo.png" alt="Bentley University" width="360" height="48"></a>' +
      '<div class="hdr__links"><a href="https://www.bentley.edu/">Apply</a><a href="https://www.bentley.edu/">Visit</a><a href="https://www.bentley.edu/">Give</a>' +
      '<button type="button" class="hdr__search" data-open="search">' + I.search + '<span>Search</span></button></div></div></header>' +
      '<nav class="nav" aria-label="Transportation sections"><div class="wrap nav__in"><a class="nav__title" href="index.html">Transportation</a><ul class="nav__list">' + nav + '</ul></div></nav>' +
      '<section class="eco" aria-label="Estimated environmental cost"><div class="wrap eco__in">' +
      '<div class="eco__lead"><button type="button" class="eco__title eco__toggle" id="eco-toggle" aria-expanded="true" aria-controls="eco-row eco-items">' + I.leaf + '<span class="eco__h">Estimated environmental cost</span><span class="eco__chev" aria-hidden="true"></span></button>' +
      '<div class="eco__row" id="eco-row"><label class="eco__len">Trip <select id="eco-len" aria-label="Trip length in miles">' + BT.eco.lengths.map(function (l) { return '<option value="' + l + '">' + l + ' miles one way</option>'; }).join('') + '</select></label>' +
      '<button type="button" class="eco__more" data-open="eco">How we estimate</button></div></div>' +
      '<div class="eco__items" id="eco-items" aria-live="polite"></div></div></section>';
  }
  function buildBottom() {
    return '<footer class="ftr"><div class="wrap ftr__in"><b>BENTLEY UNIVERSITY</b>' +
      '<nav aria-label="Footer"><a href="faq.html">Transportation FAQs</a><a href="faq.html#help">Get help</a><a href="campus-map.html">Campus map</a><a href="https://www.bentley.edu/offices/shuttle-parking-safety/shuttle-routes-and-schedules">Shuttle routes on bentley.edu</a></nav>' +
      '<span class="loc">Transportation &nbsp;/&nbsp; Waltham, Massachusetts</span></div></footer>' +
      '<div class="proto" id="proto"><button type="button" aria-expanded="false" aria-controls="proto-panel">Prototype tools</button>' +
      '<div class="proto__panel" id="proto-panel" hidden><h2>Prototype tools</h2><p>For reviews only. Remove before launch.</p>' +
      '<button type="button" data-sim="replay">Replay loading state</button>' +
      '<button type="button" data-sim="map" aria-pressed="' + sim.map + '">Simulate map error</button>' +
      '<button type="button" data-sim="page" aria-pressed="' + sim.page + '">Simulate page error</button>' +
      '<button type="button" data-sim="offline" aria-pressed="' + sim.offline + '">Simulate offline</button>' +
      '<button type="button" data-sim="404">Open the 404 page</button></div></div>';
  }

  /* ---------- Eco strip ---------- */
  function ecoLen() { var v = +pstore('bt-len'); return BT.eco.lengths.indexOf(v) >= 0 ? v : BT.eco.defaultLength; }
  function fmt(v) { return v === 0 ? '0' : v < 10 ? v.toFixed(2) : v.toFixed(1); }
  function ecoCalc(key, len) {
    var m = BT.eco.modes[key], base = BT.eco.modes.drive.f;
    var save = Math.round((1 - m.f / base) * 100);
    var st = save >= 95 ? 5 : save >= 75 ? 4 : save >= 40 ? 3 : save >= 10 ? 2 : 1;
    return { val: m.f * len, save: save, stars: st, m: m };
  }
  function renderEco() {
    var host = $('#eco-items'); if (!host) return;
    var len = ecoLen(); var cfg = ecoConfig();
    var pg = document.body.getAttribute('data-page'), html = '';
    var hero = pg === 'transit' || pg === 'biking' ? cfg.filter(function (c) { return c.split(':')[0] !== 'drive'; })[0] : null;
    html += ecoItem('drive', 'Driving alone', len, pg === 'driving');
    cfg.forEach(function (c) {
      var p = c.split(':'), key = p[0], label = p[1] || BT.eco.modes[key].label;
      if (key === 'drive') return;
      html += ecoItem(key, label, len, c === hero);
    });
    host.innerHTML = html;
    var sel = $('#eco-len'); if (sel) sel.value = String(len);
  }
  function ecoItem(key, label, len, hero) {
    var c = ecoCalc(key, len), base = key === 'drive';
    var badgeTxt = base ? 'Baseline' : (c.save > 0 ? '\u2212' + c.save + '%' : '0%');
    var tag = c.m.status === 'placeholder' ? '<span class="eco__tag">Placeholder</span>' : c.m.status === 'estimate' ? '<span class="eco__tag">Estimate</span>' : '';
    var aria = label + ': ' + fmt(c.val) + ' kilograms of CO2e, ' + (base ? 'baseline' : c.save + ' percent less than driving alone') + ', ' + c.stars + ' of 5 stars';
    return '<div class="eco__item' + (base ? ' eco__item--base' : '') + (hero ? ' eco__item--hero' : '') + '" role="group" aria-label="' + esc(aria) + '" title="' + (base ? 'Baseline for comparison' : c.save + '% less than driving alone') + '">' +
      '<div class="eco__mode">' + esc(label) + tag + '</div>' +
      '<div class="eco__line"><span class="eco__val">' + fmt(c.val) + ' <small>kg CO\u2082e</small></span><span class="eco__badge ' + (base ? 'eco__badge--base' : 'eco__badge--save') + '" aria-hidden="true">' + badgeTxt + '</span>' + stars(c.stars) + '</div></div>';
  }

  /* ---------- Dialogs ---------- */
  var dlg = { el: null, opener: null };
  function openDialog(html, opts) {
    closeDialog(true);
    var ov = document.createElement('div'); ov.className = 'overlay'; ov.innerHTML = html;
    document.body.appendChild(ov); dlg.el = ov; dlg.opener = document.activeElement;
    var modal = $('.modal', ov); modal.setAttribute('role', 'dialog'); modal.setAttribute('aria-modal', 'true');
    document.body.style.overflow = 'hidden';
    ov.addEventListener('mousedown', function (e) { if (e.target === ov) closeDialog(); });
    $$('[data-close]', ov).forEach(function (b) { b.addEventListener('click', function () { closeDialog(); }); });
    var first = $(opts && opts.focus || '[data-close]', ov) || modal; first.focus();
    return ov;
  }
  function closeDialog(silent) {
    if (!dlg.el) return; dlg.el.remove(); dlg.el = null; document.body.style.overflow = '';
    if (!silent && dlg.opener && document.contains(dlg.opener)) dlg.opener.focus();
  }
  document.addEventListener('keydown', function (e) {
    if (!dlg.el) return;
    if (e.key === 'Escape') { e.preventDefault(); closeDialog(); }
    if (e.key === 'Tab') {
      var f = $$('a[href],button:not([disabled]),input,select,[tabindex]:not([tabindex="-1"])', dlg.el).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return; var a = f[0], z = f[f.length - 1];
      if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); }
      else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
    }
  });

  function ecoDialog() {
    var rows = Object.keys(BT.eco.modes).map(function (k) {
      var m = BT.eco.modes[k];
      var st = m.status === 'source' ? 'Published figure' : m.status === 'estimate' ? 'Estimate' : 'Placeholder';
      return '<tr><td>' + esc(m.label) + '</td><td>' + m.f.toFixed(3) + '</td><td><strong>' + st + '.</strong> ' + esc(m.src) + '</td></tr>';
    }).join('');
    openDialog('<div class="modal modal--sm" aria-labelledby="ed-t"><div class="modal__head"><h2 id="ed-t">How we estimate environmental cost</h2><button type="button" class="modal__x" data-close>✕ Close</button></div>' +
      '<div class="modal__body"><p>Estimated trip emissions are the trip length you pick times a factor for each way of traveling, in kilograms of CO₂e (carbon dioxide equivalent) per passenger-mile. Stars compare each option with driving alone: 5 stars saves 95% or more, 4 saves 75% or more, 3 saves 40% or more, 2 saves 10% or more.</p>' +
      '<table class="ecotable"><thead><tr><th scope="col">Way of traveling</th><th scope="col">kg CO₂e per mile</th><th scope="col">Source and status</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      '<p class="callout">These are estimates for comparing options, not measurements of any one trip. Values marked Estimate or Placeholder will be replaced with Bentley and MBTA data.</p></div>' +
      '<div class="modal__foot"><a class="btn btn--ghost" href="faq.html?cat=eco">Read the FAQ</a><button type="button" class="btn" data-close>Close</button></div></div>');
  }

  function score(f, terms) {
    var h = (f.q + ' ' + f.a).toLowerCase(), s = 0;
    for (var i = 0; i < terms.length; i++) { var t = terms[i]; if (!t) continue; if (f.q.toLowerCase().indexOf(t) >= 0) s += 3; if (h.indexOf(t) >= 0) s += 1; else return 0; }
    return s;
  }
  function searchFaqs(q) { var terms = q.toLowerCase().split(/\s+/).filter(Boolean); if (!terms.length) return []; return BT.faqs.map(function (f) { return { f: f, s: score(f, terms) }; }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; }).map(function (r) { return r.f; }); }
  function catLabel(id) { return BT.faqCats.filter(function (c) { return c.id === id; })[0].label; }
  function searchDialog() {
    var ov = openDialog('<div class="modal modal--sm" aria-labelledby="sd-t"><div class="modal__head"><h2 id="sd-t">Search transportation help</h2><button type="button" class="modal__x" data-close>✕ Close</button></div>' +
      '<div class="modal__body"><label for="sd-q" class="sr-only">Search questions</label><div class="search">' + I.search + '<input id="sd-q" type="search" placeholder="Try “parking permit” or “shuttle hours”" autocomplete="off"></div>' +
      '<p class="hint" style="margin-top:10px" id="sd-n" aria-live="polite">Showing popular questions.</p><ul class="sresults" id="sd-r"></ul></div></div>', { focus: '#sd-q' });
    var inp = $('#sd-q', ov), list = $('#sd-r', ov), n = $('#sd-n', ov);
    function draw() {
      var q = inp.value.trim(), res = q ? searchFaqs(q) : ['shuttle-hours', 'park-visitor', 'park-cost', 'bike-park', 'transit-boston'].map(function (id) { return BT.faqs.filter(function (f) { return f.id === id; })[0]; });
      n.textContent = q ? (res.length ? res.length + ' result' + (res.length > 1 ? 's' : '') : 'No results for “' + q + '”. Try fewer words.') : 'Showing popular questions.';
      list.innerHTML = res.slice(0, 6).map(function (f) { return '<li><a href="faq.html#' + f.id + '">' + esc(f.q) + '<small>' + esc(catLabel(f.cat)) + '</small></a></li>'; }).join('');
    }
    inp.addEventListener('input', draw); draw();
  }

  /* ---------- Skeleton ---------- */
  function sk(w, h, cls) { return '<div class="sk ' + (cls || '') + '" style="width:' + w + ';height:' + h + '"></div>'; }
  function skeleton(type) {
    var tiles = '<div class="tiles">' + [1, 2, 3, 4].map(function () { return '<div class="card" style="padding:16px 20px;border-top:4px solid #d8e1e7">' + sk('40%', '12px') + '<div style="height:10px"></div>' + sk('75%', '22px') + '</div>'; }).join('') + '</div>';
    var head = '<div class="skel-hero"><div class="wrap">' + sk('140px', '14px', 'sk--d') + '<div style="height:14px"></div>' + sk('min(420px,70%)', '46px', 'sk--d') + '<div style="height:14px"></div>' + sk('min(560px,85%)', '18px', 'sk--d') + '</div></div>';
    var out;
    if (type === 'hub') {
      out = '<div class="skel-hero"><div class="wrap" style="display:grid;grid-template-columns:1fr 1fr;gap:48px;align-items:center;min-height:360px"><div>' + sk('160px', '14px', 'sk--d') + '<div style="height:18px"></div>' + sk('80%', '56px', 'sk--d') + '<div style="height:12px"></div>' + sk('65%', '56px', 'sk--d') + '<div style="height:22px"></div>' + sk('75%', '18px', 'sk--d') + '<div style="height:28px"></div>' + sk('260px', '48px', 'sk--d') + '</div>' + sk('100%', '320px', 'sk--d') + '</div></div>' +
        '<div class="wrap skel"><div class="sectionhead">' + sk('320px', '34px') + '<div style="height:10px"></div>' + sk('380px', '18px') + '</div><div class="cards3">' + [1, 2, 3].map(function () { return '<div class="card" style="padding:24px;border-top:4px solid #d8e1e7"><div class="sk" style="width:48px;height:48px;border-radius:50%"></div><div style="height:18px"></div>' + sk('60%', '26px') + '<div style="height:12px"></div>' + sk('90%', '14px') + '<div style="height:8px"></div>' + sk('70%', '14px') + '</div>'; }).join('') + '</div></div>';
    } else if (type === 'faq') {
      out = head + '<div class="wrap skel" style="display:grid;grid-template-columns:260px 1fr;gap:48px"><div class="row">' + sk('100%', '48px') + [1, 2, 3, 4, 5].map(function () { return sk('100%', '40px'); }).join('') + '</div><div class="row">' + [1, 2, 3, 4, 5, 6].map(function () { return sk('100%', '58px'); }).join('') + '</div></div>';
    } else if (type === 'map') {
      out = head + '<div class="wrap skel">' + sk('220px', '22px') + '<div style="height:16px"></div>' + sk('100%', 'min(62vh,640px)') + '</div>';
    } else {
      out = head + '<div class="wrap" style="padding-top:8px">' + tiles + '</div><div class="wrap skel"><div class="split" style="margin-top:0"><div class="card" style="padding:20px"><div style="display:flex;gap:10px;margin-bottom:16px">' + [1, 2, 3, 4].map(function () { return sk('120px', '40px'); }).join('') + '</div>' + sk('100%', 'min(56vh,560px)') + '</div><div class="card"><div class="card__head" style="background:#d8e1e7;height:54px"></div><div class="card__body" style="padding-top:20px;display:grid;gap:14px">' + sk('50%', '16px') + sk('100%', '14px') + sk('90%', '14px') + sk('45%', '16px') + sk('100%', '14px') + sk('85%', '14px') + sk('55%', '16px') + sk('100%', '14px') + '</div></div></div></div>';
    }
    return '<div class="skel-wrap" role="status" aria-live="polite"><span class="sr-only">Loading page content</span><div aria-hidden="true">' + out + '</div></div>';
  }

  function pageError() {
    return '<div class="wrap pagerr"><div class="state" role="alert">' + I.warn + '<div><h3>We couldn’t load this page</h3><p>Something went wrong on our end, and your trip details are safe. Check your connection and try again. If it keeps happening, call 781-891-2000.</p>' +
      '<div class="state__act"><button type="button" class="btn" id="pe-retry">Try again</button><a class="btn btn--ghost" href="index.html">Back to home</a></div></div></div></div>';
  }

  /* ---------- Map loader with skeleton + error ---------- */
  function mapLoad(host, build, opts) {
    opts = opts || {};
    function attempt() {
      $$('.maperr,.mapload', host).forEach(function (n) { n.remove(); });
      var ld = document.createElement('div'); ld.className = 'mapload'; ld.innerHTML = '<div class="sk"></div><p>Loading map…</p>'; ld.setAttribute('role', 'status');
      host.appendChild(ld);
      setTimeout(function () {
        ld.remove();
        if (sim.map) {
          var er = document.createElement('div'); er.className = 'maperr';
          er.innerHTML = '<div class="state" role="alert">' + I.warn + '<div><h3>We couldn’t load the map</h3><p>The map didn’t load, but everything else on this page works. Try again, or use the list below the map.</p><div class="state__act"><button type="button" class="btn" data-retry>Try again</button>' + (opts.listId ? '<a class="btn btn--ghost" href="#' + opts.listId + '" data-list>Go to the list</a>' : '') + '</div></div></div>';
          host.appendChild(er);
          $('[data-retry]', er).addEventListener('click', attempt);
          var l = $('[data-list]', er); if (l) l.addEventListener('click', function (e) { e.preventDefault(); var d = document.getElementById(opts.listId); if (d) { d.open = true; d.scrollIntoView({ block: 'center' }); var s = $('summary', d); if (s) s.focus(); } });
          if (document.activeElement === document.body) $('[data-retry]', er).focus();
          return;
        }
        if (!host.__built) { host.__built = true; build(host); } else if (host.__show) host.__show();
      }, opts.delay || 750);
    }
    attempt();
  }

  /* ---------- Init ---------- */
  function init() {
    var top = $('#chrome-top'), bot = $('#chrome-bottom');
    if (top) top.innerHTML = buildTop();
    if (bot) bot.innerHTML = buildBottom();
    renderEco();
    (function () {
      var t = $('#eco-toggle'), sec = t && t.closest('.eco'); if (!t) return;
      function set(open) { t.setAttribute('aria-expanded', String(open)); sec.classList.toggle('eco--closed', !open); }
      set(pstore('bt-eco-open') !== false);
      t.addEventListener('click', function () { var open = t.getAttribute('aria-expanded') !== 'true'; set(open); pstore('bt-eco-open', open); });
    })();
    var s = $('#eco-len'); if (s) s.addEventListener('change', function () { pstore('bt-len', +s.value); renderEco(); document.dispatchEvent(new CustomEvent('eco:change')); });
    var off = $('#offline-banner');
    function net() { if (off) off.hidden = !(sim.offline || navigator.onLine === false); }
    net(); window.addEventListener('offline', net); window.addEventListener('online', net);

    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return; var pp = $('#proto-panel'); if (!pp || pp.hidden || !e.target.closest || !e.target.closest('#proto')) return;
      pp.hidden = true; var tb = $('.proto > button'); if (tb) { tb.setAttribute('aria-expanded', 'false'); tb.focus(); }
    });
    document.addEventListener('click', function (e) {
      var o = e.target.closest('[data-open]');
      if (o) { e.preventDefault(); if (o.getAttribute('data-open') === 'eco') ecoDialog(); if (o.getAttribute('data-open') === 'search') searchDialog(); }
      var t = e.target.closest('.proto > button');
      if (t) { var p = $('#proto-panel'); p.hidden = !p.hidden; t.setAttribute('aria-expanded', String(!p.hidden)); }
      var bk = e.target.closest('[data-back]');
      if (bk) { var fm = (/[?&]from=([^&]+)/.exec(location.search) || [])[1], ok = document.referrer && document.referrer.indexOf(location.origin) === 0; if (ok && history.length > 1) history.back(); else location.href = fm ? decodeURIComponent(fm) : 'index.html'; return; }
      var sm = e.target.closest('[data-sim]');
      if (sm) {
        var k = sm.getAttribute('data-sim');
        if (k === 'replay') { location.reload(); }
        else if (k === '404') { location.href = '404.html?from=' + encodeURIComponent((location.pathname.split('/').pop() || 'index.html') + location.search); }
        else {
          var v = !sim[k], cleared = [];
          if (v) { Object.keys(sim).forEach(function (o) { if (o !== k && sim[o]) { sim[o] = false; cleared.push(o); var ob = $('[data-sim="' + o + '"]'); if (ob) ob.setAttribute('aria-pressed', 'false'); } }); }
          setSim(k, v); sm.setAttribute('aria-pressed', String(v));
          if (k === 'offline' || cleared.indexOf('offline') >= 0) net();
          if (k === 'page' && v) { location.reload(); return; }
          if (k === 'map' || cleared.indexOf('map') >= 0) document.dispatchEvent(new CustomEvent('sim:map'));
        }
      }
    });

    var main = $('#main'), content = $('#content'), skel = $('#skeleton');
    if (!content) { document.dispatchEvent(new CustomEvent('page:ready')); return; }
    content.hidden = true;
    if (skel) skel.innerHTML = skeleton(document.body.getAttribute('data-skel') || 'detail');
    main.setAttribute('aria-busy', 'true');
    setTimeout(function () {
      if (sim.page) {
        skel.innerHTML = pageError(); main.removeAttribute('aria-busy');
        $('#pe-retry').addEventListener('click', function () { location.reload(); }); $('#pe-retry').focus(); return;
      }
      skel.innerHTML = ''; content.hidden = false; main.removeAttribute('aria-busy');
      if (location.hash) { var t = document.getElementById(location.hash.slice(1)); if (t) setTimeout(function () { t.scrollIntoView({ block: 'center' }); }, 30); }
      document.dispatchEvent(new CustomEvent('page:ready'));
    }, document.body.getAttribute('data-page') === 'notfound' ? 0 : 850);
  }

  window.BTCore = { $: $, $$: $$, esc: esc, I: I, badge: badge, stars: stars, mapLoad: mapLoad, openDialog: openDialog, closeDialog: closeDialog, sim: sim, setSim: setSim, searchFaqs: searchFaqs, catLabel: catLabel, init: init, fmt: fmt };
  document.addEventListener('DOMContentLoaded', init);
})();

/* Smooth page transitions. Browsers with cross-document view transitions use the CSS; others get a short fade. */
(function () {
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || 'CSSViewTransitionRule' in window) return;
  document.documentElement.classList.add('bt-fade-in');
  addEventListener('pageshow', function () { document.documentElement.classList.remove('bt-leave'); });
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return;
    var u; try { u = new URL(a.href, location.href); } catch (x) { return; }
    if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash) || !/\.html$|\/$/.test(u.pathname)) return;
    e.preventDefault(); document.documentElement.classList.add('bt-leave');
    setTimeout(function () { location.href = a.href; }, 170);
  });
})();
