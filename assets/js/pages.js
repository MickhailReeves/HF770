/* Page behavior. Each page sets <body data-page="...">. */
(function () {
  'use strict';
  var BT = window.BT, C = window.BTCore, M = window.BTMaps, $ = C.$, $$ = C.$$, esc = C.esc, I = C.I;

  /* ---------- Chip helpers ---------- */
  function chip(id, label, o) {
    o = o || {};
    return '<li class="chip"><input type="checkbox" id="' + id + '" checked><label for="' + id + '"><span class="box">' + I.check.replace('<svg', '<svg class="c"') + I.minus.replace('<svg', '<svg class="m"') + '</span>' + (o.sample || '') + '<span>' + esc(label) + '</span></label></li>';
  }
  function sampleLine(rt) { return '<svg width="30" height="10" aria-hidden="true"><line x1="1" y1="5" x2="29" y2="5" stroke="' + rt.col + '" stroke-width="4" stroke-dasharray="' + rt.dash + '" stroke-linecap="' + (rt.key === 'harvard' ? 'round' : 'butt') + '"/></svg>'; }
  var SW = {
    visitor: '<span class="sw" style="background:#0075be;border:2px solid #005f99"></span>',
    commuter: '<span class="sw" style="background:#fff;border:2px solid #294567"></span>',
    general: '<span class="sw" style="background:#f6dc5a;border:2px solid #294567"></span>',
    service: '<span class="sw" style="background:#dfe3e8;border:2px solid #294567"></span>',
    resident: '<span class="sw" style="background:#294567;border:2px solid #294567"></span>',
    staff: '<span class="sw" style="background:#fff;border:2px dashed #294567"></span>',
    ev: '<svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10" fill="#1d7a46"/><path d="M1.500 -6L-3.500 1.500H0L-1.500 6L4 -2.500H0.700Z" fill="#fff"/></svg>',
    acc: '<svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10" fill="#294567"/><g fill="none" stroke="#fff" stroke-width="1.400" stroke-linecap="round" stroke-linejoin="round"><circle cx="0" cy="-5" r="1.200" fill="#fff"/><path d="M-.500 -2.500v4h3.500l1.800 3.500M-.500 -.500h2.800"/><path d="M-2.800 .5A3.500 3.500 0 1 0 1.800 5"/></g></svg>',
    carpool: '<svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10" fill="#c93a1f"/><path d="M-3.6 -1a2 2 0 1 0 0.01 0M-6.4 4.6a2.9 2.9 0 0 1 5.8 0M3.2 -1.3a1.7 1.7 0 1 0 0.01 0M1.5 4.6a2.6 2.6 0 0 1 5.1 0" transform="scale(1.1)" fill="none" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/></svg>',
    rack: '<svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10.500" fill="#9c6500" stroke="#1b2a38" stroke-width="1.500"/><g fill="none" stroke="#fff" stroke-width="1.400" stroke-linecap="round" transform="scale(.6)"><circle cx="-6.500" cy="3.500" r="4"/><circle cx="6.500" cy="3.500" r="4"/><path d="M-6.500 3.500L-2 -4h5.500l3 7.500M-2 -4l3.500 7.500"/></g></svg>',
    shower: '<svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10.500" fill="#9c6500" stroke="#1b2a38" stroke-width="1.500"/><g transform="scale(.6)"><path d="M-8 -2A8 8 0 0 1 8 -2Z" fill="#fff"/><path d="M-5 3v2.500M0 3v4.500M5 3v2.500" stroke="#fff" stroke-width="2" stroke-linecap="round"/></g></svg>',
    fixit: '<svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10.500" fill="#9c6500" stroke="#1b2a38" stroke-width="1.500"/><g fill="none" stroke="#fff" stroke-linecap="round" transform="scale(.6)"><path d="M-6.500 7.500L0.500 0.500" stroke-width="3"/><path d="M-3 -5A5.500 5.500 0 1 1 5 3" stroke-width="2.400"/></g></svg>'
  };
  function group(root, masterId, ids, onChange) {
    var master = $('#' + masterId, root), kids = ids.map(function (i) { return $('#' + i, root); });
    function state() { var o = {}; kids.forEach(function (k) { o[k.id] = k.checked; }); return o; }
    function sync() { if (!master) return; var n = kids.filter(function (k) { return k.checked; }).length; master.checked = n === kids.length; master.indeterminate = false; }
    if (master) master.addEventListener('change', function () { kids.forEach(function (k) { k.checked = master.checked; }); master.indeterminate = false; onChange(state()); });
    kids.forEach(function (k) { k.addEventListener('change', function () { sync(); onChange(state()); }); });
    sync(); return { state: state, sync: sync, kids: kids, master: master };
  }
  function status(text) { var s = $('#map-status'); if (s) s.textContent = text; }
  function plural(n, w, p) { return n + ' ' + (n === 1 ? w : (p || w + 's')); }

  /* ---------- Hub ---------- */
  function hub() {
    var host = $('#pv-map'); if (!host) return;
    var NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 90 760 444'); svg.setAttribute('preserveAspectRatio', 'xMidYMid slice'); svg.setAttribute('aria-hidden', 'true'); host.appendChild(svg);
    svg.setAttribute('aria-hidden', 'true'); var g = document.createElementNS(NS, 'g'); svg.appendChild(g); M.drawCampus(g);
    function mk(t, a) { var n = document.createElementNS(NS, t); for (var k in a) n.setAttribute(k, a[k]); g.appendChild(n); return n; }
    var col = { visitor: '#0075be', resident: '#294567', commuter: '#fff', general: '#f6dc5a', staff: '#fff', service: '#dfe3e8' };
    BT.lots.forEach(function (l) { if (l.x == null) return; var r = mk('rect', { x: l.x - 20, y: l.y - 11, width: 40, height: 22, rx: 5, fill: col[l.type], stroke: '#294567', 'stroke-width': 2 }); if (l.type === 'staff') r.setAttribute('stroke-dasharray', '5 3'); });
    BT.ev.forEach(function (e) { mk('circle', { cx: e.x, cy: e.y, r: 8, fill: '#1d7a46', stroke: '#fff', 'stroke-width': 2.5 }); });
    mk('circle', { cx: BT.hub.x, cy: BT.hub.y, r: 9, fill: '#f26e52', stroke: '#094c7e', 'stroke-width': 2.5 });
  }

  /* ---------- Shuttles ---------- */
  function transit() {
    var host = $('#map'); if (!host) return;
    var rt = M.RT, ul = $('#chips');
    ul.innerHTML = chip('c-bline', 'B-Line', { sample: sampleLine(rt.bline) }) + chip('c-harvard', 'Harvard Shuttle', { sample: sampleLine(rt.harvard) }) + chip('c-falcon', 'Waltham Falcon Flyer', { sample: sampleLine(rt.falcon) });
    var ctl, grp;
    function apply(s) {
      var chk = { bline: s['c-bline'], harvard: s['c-harvard'], falcon: s['c-falcon'] };
      if (ctl) ctl.update(chk);
      var names = Object.keys(chk).filter(function (k) { return chk[k]; }).map(function (k) { return rt[k].name; });
      var n = ctl ? ctl.stops.filter(function (x) { return x.routes.some(function (r) { return chk[r]; }); }).length : 0;
      status(names.length ? 'Showing ' + names.join(' and ') + ' with ' + plural(n, 'stop') + '.' : 'No routes selected. Check a route to see it on the map.');
    }
    grp = group(document, 'c-all', ['c-bline', 'c-harvard', 'c-falcon'], apply);
    C.mapLoad(host, function () { ctl = M.ShuttleMap(host, {}); host.__show = function () { }; apply(grp.state()); }, { listId: 'stoplist' });
    /* list view */
    var lv = $('#stoplist .lv');
    lv.innerHTML = ['bline', 'harvard', 'falcon'].map(function (k) {
      var st = window.BT_SHUTTLE.stops.filter(function (s) { return s[5].indexOf(k) >= 0; });
      return '<div><h4><span style="display:inline-block;width:22px;border-top:4px solid ' + rt[k].col + '"></span>' + rt[k].name + '</h4><ul>' + st.map(function (s) { return '<li><button type="button" data-stop="' + esc(s[0]) + '">' + esc(s[0]) + '</button></li>'; }).join('') + '</ul></div>';
    }).join('');
    lv.addEventListener('click', function (e) { var b = e.target.closest('[data-stop]'); if (!b || !ctl) return; var n = b.getAttribute('data-stop'), s = ctl.stops.filter(function (x) { return x.name === n; })[0]; if (s.wrap.getAttribute('display') === 'none') { var k = s.routes[0]; var inp = $('#c-' + k); inp.checked = true; inp.dispatchEvent(new Event('change')); } ctl.select(n); host.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  }

  /* ---------- Driving ---------- */
  function driving() {
    var host = $('#map'); if (!host) return;
    var T = BT.lotTypes, ul = $('#chips');
    ul.innerHTML = '<li class="lotsel"><label for="c-type">Lot type</label><select id="c-type"><option value="">Select a type</option>' + ['visitor', 'commuter', 'general', 'resident', 'staff', 'service'].map(function (k) { return '<option value="' + k + '">' + esc(T[k].label) + '</option>'; }).join('') + '<option value="all">All lot types</option></select></li><li class="lotnote" id="lotnote" role="status" hidden></li>' + chip('c-ev', 'EV charging', { sample: SW.ev }) + chip('c-acc', 'Accessible parking', { sample: SW.acc }) + chip('c-carpool', 'Carpool spots', { sample: SW.carpool });
    $('#empty [role=status]').textContent = 'Select a lot type or check a layer to see it on the map.';
    var cm, grp, sel = $('#selline');
    function setSelText(type, d) {
      if (!type) { sel.innerHTML = '<span class="hint">Select a lot type to overlay it on the map. Select a lot or charger to see details.</span>'; return; }
      if (type === 'lot') sel.innerHTML = '<b>' + esc(d.title || 'Lot ' + d.n) + '</b> · ' + T[d.type].label + (d.carpool ? ' · Carpool spot' : '');
      else if (type === 'acc') sel.innerHTML = '<b>Accessible parking</b> · ' + esc(d.name);
      else sel.innerHTML = '<b>EV charging</b> · ' + esc(d.name);
    }
    function apply() {
      var lt = $('#c-type').value, ln = $('#lotnote'), nt = T[lt] && T[lt].note, ev = $('#c-ev').checked, ac = $('#c-acc').checked, cp = $('#c-carpool').checked; ln.hidden = !nt; ln.textContent = nt || '';
      if (cm) {
        cm.showWhere(function (it) { return it.type === 'lot' ? (lt === 'all' || (lt !== '' && it.data.type === lt)) : it.type === 'acc' ? ac : ev; });
        cm.showCarpool(cp);
        var n = cm.count(function (it) { return it.type === 'lot'; }), e = cm.count(function (it) { return it.type === 'ev'; }), a = cm.count(function (it) { return it.type === 'acc'; });
        status('Showing ' + plural(n, 'parking lot') + (ev ? ', ' + plural(e, 'EV charging station') : '') + (ac ? ', ' + plural(a, 'accessible parking area') : '') + '.');
        var none = !n && !ev && !ac; $('#empty').hidden = !none;
      }
    }
    grp = group(document, 'c-none', ['c-ev', 'c-acc', 'c-carpool'], apply);
    $('#c-type').addEventListener('change', apply);
    setSelText(null);
    C.mapLoad(host, function () {
      cm = M.CampusMap(host, { label: 'Campus parking map', trails: false, onSelect: setSelText });
      apply();
      var want = new URLSearchParams(location.search).get('lot');
      if (want === 'visitor') { $('#c-type').value = 'visitor'; apply(); cm.select('L2', { pan: true, zoom: 1.4 }); }
    }, { listId: 'lotlist' });
    /* list */
    var lv = $('#lotlist .lv');
    lv.innerHTML = Object.keys(T).map(function (k) { return '<div><h4>' + T[k].label + '</h4><ul>' + BT.lots.filter(function (l) { return l.type === k; }).map(function (l) { return '<li><button type="button" data-lot="' + l.id + '">' + esc(l.title || 'Lot ' + l.n) + '</button>' + (l.carpool ? ' (carpool)' : '') + '</li>'; }).join('') + '</ul></div>'; }).join('') +
      '<div class="lv-wide"><h4>EV charging</h4><ul>' + BT.ev.map(function (e) { return '<li><button type="button" data-lot="' + e.id + '">' + esc(e.name) + '</button></li>'; }).join('') + '</ul></div>' +
      '<div><h4>Accessible parking</h4><ul>' + BT.acc.map(function (a) { return '<li><button type="button" data-lot="' + a.id + '">' + esc(a.name) + '</button></li>'; }).join('') + '</ul></div>';
    lv.addEventListener('click', function (e) { var b = e.target.closest('[data-lot]'); if (!b || !cm) return; var id = b.getAttribute('data-lot'), it = cm.items[id]; if (it.g.getAttribute('display') === 'none') { if (it.type === 'lot') { var sel = $('#c-type'); sel.value = 'all'; sel.dispatchEvent(new Event('change')); } else { var inp = $('#' + (it.type === 'ev' ? 'c-ev' : 'c-acc')); inp.checked = true; inp.dispatchEvent(new Event('change')); } } cm.select(id, { pan: true }); host.scrollIntoView({ block: 'center', behavior: 'smooth' }); });

    /* directions pop-up */
    var D = BT.directions;
    function open(e) {
      var pickHtml = D.map(function (d) { return '<div class="opt"><input type="radio" name="from" id="o-' + d.id + '" value="' + d.id + '"><label for="o-' + d.id + '"><span class="rd" aria-hidden="true"></span><span><strong>' + d.from + '</strong><small>' + d.via + '</small></span></label></div>'; }).join('');
      var ov = C.openDialog('<div class="modal" aria-labelledby="dd-t"><div class="modal__head"><h2 id="dd-t">Driving directions to 175 Forest Street</h2><button type="button" class="modal__x" data-close>✕ Close</button></div>' +
        '<div class="modal__body"><h3 id="dd-1">1. Where are you coming from?</h3><fieldset class="opts" aria-labelledby="dd-1">' + pickHtml + '</fieldset><h3 style="margin-top:28px">2. Your route</h3><div id="dd-out" aria-live="polite"><div class="route-empty"><strong>Choose a starting point above</strong>We will show the exit to take, which side the entrance is on, and step-by-step directions.</div></div></div>' +
        '<div class="modal__foot"><a class="btn btn--ghost" href="https://www.google.com/maps/dir/?api=1&destination=175+Forest+Street,+Waltham,+MA+02452" target="_blank" rel="noopener">Open in Google Maps<span class="sr-only"> (opens in a new tab)</span></a><button type="button" class="btn" data-close>Close</button></div></div>', { focus: 'input[name=from]' });
      $$('input[name=from]', ov).forEach(function (r) {
        r.addEventListener('change', function () {
          var d = D.filter(function (x) { return x.id === r.value; })[0];
          $('#dd-out', ov).innerHTML = '<div class="rtiles"><div class="rtile"><span>Take this exit</span><strong>' + d.exit + '</strong><p>' + d.exitSub + '</p></div><div class="rtile"><span>Your entrance</span><strong>Main entrance, Forest Street</strong><p>' + d.side + ' 175 Forest Street, Waltham, MA 02452</p></div><div class="rtile"><span>Where to park</span><strong>Visitors: Lot 2 only</strong><p>Commuters: Lots 6, 7, 8, and 9</p></div></div>' +
            '<ol class="steps" aria-label="Step-by-step directions">' + d.steps.map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('') + '</ol>' + (d.note ? '<p class="callout"><strong>Good to know.</strong> ' + esc(d.note) + '</p>' : '');
        });
      });
    }
    $$('[data-directions]').forEach(function (b) { b.addEventListener('click', open); });
  }

  /* ---------- Biking ---------- */
  function biking() {
    var host = $('#map'); if (!host) return;
    var K = BT.bikeKinds, ul = $('#chips');
    ul.innerHTML = chip('c-rack', 'Bike racks', { sample: SW.rack }) + chip('c-shower', 'Commuter showers', { sample: SW.shower }) + chip('c-fixit', 'Fix-It station', { sample: SW.fixit });
    var cm, grp;
    function tiles(d) {
      var k = K[d.kind]; $('#t-name').textContent = d.name; $('#t-where').textContent = d.where; $('#t-req').textContent = k.requires; $('#t-cost').textContent = k.cost;
    }
    function apply(s) {
      if (!cm) return; cm.showWhere(function (it) { return s['c-' + it.data.kind]; });
      var n = cm.count(function () { return true; }); status('Showing ' + plural(n, 'bike location') + '.'); $('#empty').hidden = n > 0;
    }
    grp = group(document, 'c-all', ['c-rack', 'c-shower', 'c-fixit'], apply);
    C.mapLoad(host, function () {
      cm = M.CampusMap(host, { label: 'Bike amenities map', trails: false, lots: false, ev: false, acc: false, bike: true, onSelect: function (t, d) { if (t === 'bike') tiles(d); } });
      cm.pz.onClose = function () { };
      apply(grp.state()); cm.setSel('rack-lindsay');
    }, { listId: 'bikelist' });
    var lv = $('#bikelist .lv');
    lv.innerHTML = Object.keys(K).map(function (k) { return '<div><h4>' + K[k].label + '</h4><ul>' + BT.bike.filter(function (b) { return b.kind === k; }).map(function (b) { return '<li><button type="button" data-b="' + b.id + '">' + esc(b.where) + '</button></li>'; }).join('') + '</ul></div>'; }).join('');
    lv.addEventListener('click', function (e) { var b = e.target.closest('[data-b]'); if (!b || !cm) return; var id = b.getAttribute('data-b'), it = cm.items[id]; if (it.g.getAttribute('display') === 'none') { var inp = $('#c-' + it.data.kind); inp.checked = true; inp.dispatchEvent(new Event('change')); } cm.select(id, { pan: true }); tiles(it.data); host.scrollIntoView({ block: 'center', behavior: 'smooth' }); });
  }

  /* ---------- Campus explorer ---------- */
  SW.hub = '<svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10.500" fill="#094c7e"/><circle r="8" fill="#f26e52"/><rect x="-4" y="-4.500" width="8" height="8" rx="2" fill="#fff"/></svg>';
  window.BT_SW = SW;
  function explorer() {
    var host = $('#map'); if (!host) return;
    var ul = $('#chips');
    ul.innerHTML = chip('c-all', 'Show all') + chip('c-lots', 'Parking lots', { sample: SW.commuter }) + chip('c-ev', 'EV charging', { sample: SW.ev }) + chip('c-acc', 'Accessible parking', { sample: SW.acc }) + chip('c-carpool', 'Carpool spots', { sample: SW.carpool }) + chip('c-bike', 'Bike racks', { sample: SW.rack }) + chip('c-shower', 'Showers', { sample: SW.shower }) + chip('c-fixit', 'Fix-It station', { sample: SW.fixit }) + chip('c-hub', 'Shuttle hubs', { sample: '<svg width="22" height="22" viewBox="-12 -12 24 24" aria-hidden="true"><circle r="10.500" fill="#094c7e"/><circle r="8" fill="#f26e52"/><rect x="-4" y="-4.500" width="8" height="8" rx="2" fill="#fff"/></svg>' });
    var cm, grp, ids = ['c-lots', 'c-ev', 'c-acc', 'c-carpool', 'c-bike', 'c-shower', 'c-fixit', 'c-hub'];
    function apply(s) {
      if (!cm) return;
      cm.showWhere(function (it) { if (it.type === 'lot') return s['c-lots']; if (it.type === 'ev') return s['c-ev']; if (it.type === 'acc') return s['c-acc']; if (it.type === 'hub') return s['c-hub']; if (it.type === 'bike') return s['c-' + it.data.kind]; return true; });
     
      cm.showCarpool(s['c-carpool'] && s['c-lots']);
      var n = cm.count(function () { return true; }); status('Showing ' + plural(n, 'place') + ' on the map.'); $('#empty').hidden = n > 0;
    }
    grp = group(document, 'c-all', ids, apply);
    C.mapLoad(host, function () { cm = M.CampusMap(host, { label: 'Campus map', trails: false, bike: true, hub: true, onSelect: function () { } }); apply(grp.state()); }, { listId: 'findlist' });
    /* find a place */
    var all = [];
    BT.lots.forEach(function (l) { if (l.x != null) all.push({ id: l.id, label: (l.title || 'Lot ' + l.n) + ' (' + BT.lotTypes[l.type].label + ')', type: 'lot' }); });
    BT.ev.forEach(function (e) { all.push({ id: e.id, label: 'EV charging: ' + e.name, type: 'ev' }); });
    BT.acc.forEach(function (a) { all.push({ id: a.id, label: a.name, type: 'acc' }); });
    BT.bike.forEach(function (b) { all.push({ id: b.id, label: b.name + ' (' + b.where + ')', type: 'bike' }); });
    BT.hubs.forEach(function (h) { all.push({ id: h.id, label: h.name, type: 'hub' }); });
    var inp = $('#find'), list = $('#find-r');
    function ensureOn(it) { var s = cm.items[it.id]; if (s.g.getAttribute('display') !== 'none') return; var k = it.type === 'lot' ? 'c-lots' : it.type === 'ev' ? 'c-ev' : it.type === 'acc' ? 'c-acc' : it.type === 'hub' ? 'c-hub' : 'c-' + s.data.kind; var c = $('#' + k); c.checked = true; c.dispatchEvent(new Event('change')); }
    function draw() {
      var q = inp.value.trim().toLowerCase(); var res = q ? all.filter(function (a) { return a.label.toLowerCase().indexOf(q) >= 0; }) : [];
      list.innerHTML = res.slice(0, 8).map(function (a) { return '<li><button type="button" class="btn btn--ghost" style="min-height:40px;margin:2px 6px 2px 0" data-id="' + a.id + '">' + esc(a.label) + '</button></li>'; }).join('');
      $('#find-n').textContent = q ? (res.length ? plural(res.length, 'match', 'matches') + '.' : 'No matches for “' + inp.value.trim() + '”. Try a lot number or building name.') : '';
    }
    inp.addEventListener('input', draw);
    list.addEventListener('click', function (e) { var b = e.target.closest('[data-id]'); if (!b || !cm) return; var it = all.filter(function (a) { return a.id === b.getAttribute('data-id'); })[0]; ensureOn(it); cm.select(it.id, { pan: true, zoom: 1.8 }); });
    $('#findlist .lv').innerHTML = '<div><h4>Parking lots</h4><ul>' + BT.lots.map(function (l) { return '<li>' + esc(l.title || 'Lot ' + l.n) + ', ' + BT.lotTypes[l.type].label + '</li>'; }).join('') + '</ul></div><div><h4>EV charging</h4><ul>' + BT.ev.map(function (e) { return '<li>' + esc(e.name) + '</li>'; }).join('') + '</ul></div><div><h4>Bike amenities</h4><ul>' + BT.bike.map(function (b) { return '<li>' + esc(b.name) + '</li>'; }).join('') + '</ul></div>';
  }

  /* ---------- FAQ ---------- */
  function faq() {
    var acc = $('#acc'), cats = $('#cats'), q = $('#q'), count = $('#count'), cat = 'all', open = {};
    var params = new URLSearchParams(location.search); if (params.get('q')) q.value = params.get('q'); if (params.get('cat')) cat = params.get('cat');
    function visible() {
      var term = q.value.trim(); var base = term ? C.searchFaqs(term) : BT.faqs.slice();
      return base.filter(function (f) { return cat === 'all' || f.cat === cat; });
    }
    function drawCats() {
      var term = q.value.trim(), base = term ? C.searchFaqs(term) : BT.faqs;
      cats.innerHTML = '<li><button type="button" data-cat="all" aria-pressed="' + (cat === 'all') + '">All questions <span class="n">' + base.length + '</span></button></li>' + BT.faqCats.map(function (c) { var n = base.filter(function (f) { return f.cat === c.id; }).length; return '<li><button type="button" data-cat="' + c.id + '" aria-pressed="' + (cat === c.id) + '">' + c.label + ' <span class="n">' + n + '</span></button></li>'; }).join('');
    }
    function draw() {
      var list = visible(); drawCats();
      count.textContent = list.length + (list.length === 1 ? ' question' : ' questions') + (q.value.trim() ? ' for “' + q.value.trim() + '”' : '') + (cat !== 'all' ? ' in ' + C.catLabel(cat) : '');
      if (!list.length) { acc.innerHTML = '<div class="noresult"><strong>No questions match</strong><p>Try fewer words, or clear the search to browse every topic.</p><p style="margin-top:14px"><button type="button" class="btn" id="clear">Clear search and filters</button></p></div>'; $('#clear').addEventListener('click', function () { q.value = ''; cat = 'all'; draw(); q.focus(); }); return; }
      function item(f) {
        var o = !!open[f.id];
        return '<div class="acc__item" id="' + f.id + '"><h3><button type="button" class="acc__btn" aria-expanded="' + o + '" aria-controls="p-' + f.id + '" id="b-' + f.id + '"><span>' + esc(f.q) + '</span>' + I.chev + '</button></h3><div class="acc__panel" id="p-' + f.id + '" role="region" aria-labelledby="b-' + f.id + '"' + (o ? '' : ' hidden') + '>' + answer(f) + '<div class="acc__meta"><span class="pill">' + C.catLabel(f.cat) + '</span>' + related(f) + '</div></div></div>';
      }
      if (cat === 'all' && !q.value.trim()) {
        acc.innerHTML = BT.faqCats.map(function (c) { var l = list.filter(function (f) { return f.cat === c.id; }); return l.length ? '<section aria-labelledby="g-' + c.id + '" class="acc__group"><h2 id="g-' + c.id + '" class="acc__gh">' + c.label + '</h2><div class="acc">' + l.map(item).join('') + '</div></section>' : ''; }).join('');
      } else acc.innerHTML = list.map(item).join('');
    }
    function answer(f) {
      if (!f.rich) { var h = esc(f.a); if (f.link) h = h.replace(esc(f.link.t), '<a href="' + f.link.href + '" target="_blank" rel="noopener">' + esc(f.link.t) + '<span class="sr-only"> (opens in a new tab)</span></a>'); return '<p>' + h + '</p>'; }
      return '<div class="acc__rich">' + f.rich.map(function (g) { return '<div class="acc__g"><h4>' + esc(g.h) + '</h4><ul>' + g.items.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div>'; }).join('') + '</div>' + (f.foot ? '<p class="acc__foot">' + esc(f.foot) + '</p>' : '');
    }
    function related(f) { var m = { shuttles: ['transit.html', 'See the shuttle map'], transit: ['transit.html', 'See shuttle and transit options'], driving: ['driving.html', 'See the parking map'], carpool: ['driving.html', 'See carpool spots on the map'], ev: ['driving.html', 'See EV chargers on the map'], biking: ['biking.html', 'See the bike map'], eco: ['index.html', 'Compare travel options'] }[f.cat]; return '<a class="link-arrow" href="' + m[0] + '">' + m[1] + ' ' + I.arrow + '</a>'; }
    acc.addEventListener('click', function (e) { var b = e.target.closest('.acc__btn'); if (!b) return; var id = b.id.slice(2), p = $('#p-' + id), ex = b.getAttribute('aria-expanded') === 'true'; b.setAttribute('aria-expanded', String(!ex)); p.hidden = ex; open[id] = !ex; });
    cats.addEventListener('click', function (e) { var b = e.target.closest('[data-cat]'); if (!b) return; cat = b.getAttribute('data-cat'); draw(); });
    var t; q.addEventListener('input', function () { clearTimeout(t); t = setTimeout(draw, 120); });
    $('#qform').addEventListener('submit', function (e) { e.preventDefault(); });
    var h = location.hash.slice(1); if (h) { var f = BT.faqs.filter(function (x) { return x.id === h; })[0]; if (f) { open[h] = true; cat = 'all'; } }
    draw(); if (h) { var tgt = document.getElementById(h); if (tgt) { tgt.classList.add('is-target'); setTimeout(function () { tgt.scrollIntoView({ block: 'center' }); }, 40); } }
    $('#contacts').innerHTML = BT.contacts.map(function (c) { return '<div><dt>' + esc(c.label) + '</dt><dd><a href="' + c.href + '">' + esc(c.value) + '</a></dd></div>'; }).join('');
  }

  document.addEventListener('page:ready', function () {
    $$('[data-badge]').forEach(function (n) { n.innerHTML = C.badge(n.getAttribute('data-badge'), +n.getAttribute('data-size') || 56); });
    var p = document.body.getAttribute('data-page');
    ({ hub: hub, transit: transit, driving: driving, biking: biking, explorer: explorer, faq: faq })[p] && ({ hub: hub, transit: transit, driving: driving, biking: biking, explorer: explorer, faq: faq })[p]();
  });
  document.addEventListener('sim:map', function () { /* error shows on next load or retry */ });
})();
