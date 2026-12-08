/* Interactive SVG maps: pan, zoom, keyboard, focusable markers, filters. No tiles or API keys needed. */
(function () {
  'use strict';
  var BT = window.BT, C = window.BTCore, NS = 'http://www.w3.org/2000/svg';
  var NAVY = '#294567', BLUE = '#0075be', LABEL = '#094a7b', INK = '#1b2a38';
  function el(tag, attrs, parent) { var n = document.createElementNS(NS, tag); for (var k in attrs) if (attrs[k] !== null && attrs[k] !== undefined) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function path(pts) { return 'M' + pts.map(function (p) { return p[0] + ' ' + p[1]; }).join(' L'); }
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Pan / zoom engine ---------- */
  function PanZoom(host, o) {
    var svg = el('svg', { 'class': 'map__svg', role: 'presentation' }); var vp = el('g', {}, svg); host.appendChild(svg);
    host.setAttribute('tabindex', '0'); host.setAttribute('role', 'group'); host.setAttribute('aria-label', o.label);
    var hintId = 'mh-' + Math.random().toString(36).slice(2, 7);
    var hint = document.createElement('span'); hint.className = 'sr-only'; hint.id = hintId; hint.textContent = 'Interactive map. Use the arrow keys to pan, plus and minus to zoom, and zero to reset. Tab to reach locations.'; host.appendChild(hint); host.setAttribute('aria-describedby', hintId);
    var st = { k: 1, x: 0, y: 0, fit: 1, touched: false }, layers = {}, api = {};
    function size() { var r = host.getBoundingClientRect(); return { w: r.width, h: r.height }; }
    function hits() { Array.prototype.forEach.call(svg.querySelectorAll('.hit'), function (c) { c.setAttribute('r', (13 / (st.k * (+c.getAttribute('data-sc') || 1))).toFixed(2)); }); }
    function apply() { vp.setAttribute('transform', 'translate(' + st.x.toFixed(2) + ' ' + st.y.toFixed(2) + ') scale(' + st.k.toFixed(4) + ')'); hits(); }
    function clamp() {
      var s = size(), cw = o.w * st.k, ch = o.h * st.k, m = 0.25;
      st.x = Math.min(s.w * (1 - m), Math.max(s.w * m - cw, st.x)); st.y = Math.min(s.h * (1 - m), Math.max(s.h * m - ch, st.y));
    }
    function target() { var s = size(); if (!s.w || !s.h) return null; var pad = o.pad == null ? 20 : o.pad, B = st.box || { x: 0, y: 0, w: o.w, h: o.h }; var k = Math.min((s.w - pad * 2) / B.w, (s.h - pad * 2) / B.h); return { k: k, x: (s.w - B.w * k) / 2 - B.x * k, y: (s.h - B.h * k) / 2 - B.y * k }; }
    function fit() { var t = target(); if (!t) return; st.fit = t.k; st.k = t.k; st.x = t.x; st.y = t.y; st.touched = false; apply(); }
    function tween(k, x, y) {
      if (reduce) { st.k = k; st.x = x; st.y = y; clamp(); apply(); return; }
      var k0 = st.k, x0 = st.x, y0 = st.y, t0 = performance.now(), D = 260;
      (function step(t) { var p = Math.min(1, (t - t0) / D), e = 1 - Math.pow(1 - p, 3); st.k = k0 + (k - k0) * e; st.x = x0 + (x - x0) * e; st.y = y0 + (y - y0) * e; apply(); if (p < 1) requestAnimationFrame(step); else { clamp(); apply(); } })(t0);
    }
    function zoomAt(f, cx, cy, animate) {
      var nk = Math.min(st.fit * 6, Math.max(st.fit * 0.8, st.k * f)), r = nk / st.k, nx = cx - (cx - st.x) * r, ny = cy - (cy - st.y) * r; st.touched = true;
      if (animate) tween(nk, nx, ny); else { st.k = nk; st.x = nx; st.y = ny; clamp(); apply(); }
    }
    function center() { var s = size(); return { x: s.w / 2, y: s.h / 2 }; }
    api.fit = fit; api.hits = hits;
    api.setBox = function (b) { st.box = b; var t = target(); if (!t) return; st.fit = t.k; st.touched = false; tween(t.k, t.x, t.y); };
    api.zoom = function (f) { var c = center(); zoomAt(f, c.x, c.y, true); };
    api.pan = function (dx, dy) { st.x += dx; st.y += dy; st.touched = true; clamp(); apply(); };
    api.focusOn = function (x, y, mult) { var s = size(), k = Math.max(st.k, st.fit * (mult || 1.6)); st.touched = true; tween(k, s.w / 2 - x * k, s.h / 2 - y * k); };
    api.ensureVisible = function (x, y) {
      var s = size(), px = x * st.k + st.x, py = y * st.k + st.y, m = 70;
      if (px < m || px > s.w - m || py < m || py > s.h - m) { st.touched = true; tween(st.k, st.x + (px < m ? m - px : px > s.w - m ? s.w - m - px : 0), st.y + (py < m ? m - py : py > s.h - m ? s.h - m - py : 0)); }
    };
    api.layer = function (name) { return layers[name] || (layers[name] = el('g', { 'data-layer': name }, vp)); };
    api.svg = svg; api.vp = vp; api.host = host; api.state = st;
    api.sw = function () { return size(); };

    /* controls */
    var ctrl = document.createElement('div'); ctrl.className = 'map__ctrl'; ctrl.setAttribute('role', 'group'); ctrl.setAttribute('aria-label', 'Map controls');
    ctrl.innerHTML = '<button type="button" data-z="in" aria-label="Zoom in">' + C.I.plus + '</button><button type="button" data-z="out" aria-label="Zoom out">' + C.I.minus + '</button><button type="button" data-z="reset" aria-label="Reset map view">' + C.I.reset + '</button>';
    host.appendChild(ctrl);
    ctrl.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var z = b.getAttribute('data-z'); if (z === 'in') api.zoom(1.4); else if (z === 'out') api.zoom(1 / 1.4); else { var t = target(); if (t) { st.fit = t.k; tween(t.k, t.x, t.y); st.touched = false; } } });
    var note = document.createElement('div'); note.className = 'map__note'; note.setAttribute('aria-hidden', 'true'); note.textContent = o.note || 'Drag to pan. Ctrl + scroll or the + and − buttons to zoom.'; host.appendChild(note);

    /* pointer drag + pinch */
    var ptrs = {}, drag = null, pinch = null, suppress = false;
    svg.addEventListener('pointerdown', function (e) {
      ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ptrs);
      if (ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) }; drag = null; }
      else drag = { x: e.clientX, y: e.clientY, sx: st.x, sy: st.y, moved: false };
    });
    svg.addEventListener('pointermove', function (e) {
      if (!ptrs[e.pointerId]) return; ptrs[e.pointerId] = { x: e.clientX, y: e.clientY };
      var ids = Object.keys(ptrs);
      if (pinch && ids.length === 2) { var a = ptrs[ids[0]], b = ptrs[ids[1]], d = Math.hypot(a.x - b.x, a.y - b.y), r = host.getBoundingClientRect(); zoomAt(d / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top, false); pinch.d = d; suppress = true; return; }
      if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (!drag.moved && Math.hypot(dx, dy) > 5) { drag.moved = true; host.classList.add('is-dragging'); try { svg.setPointerCapture(e.pointerId); } catch (x) { } }
      if (drag.moved) { st.x = drag.sx + dx; st.y = drag.sy + dy; st.touched = true; clamp(); apply(); suppress = true; }
    });
    function up(e) { delete ptrs[e.pointerId]; if (Object.keys(ptrs).length < 2) pinch = null; if (drag && Object.keys(ptrs).length === 0) { drag = null; host.classList.remove('is-dragging'); if (suppress) setTimeout(function () { suppress = false; }, 0); } }
    svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
    svg.addEventListener('click', function (e) { if (suppress) { e.stopPropagation(); e.preventDefault(); suppress = false; } }, true);
    /* touch-friendly: a tap within 13px of a pin, but not on a pin, opens the nearest pin (hit circles take no pointer events so they never cover a neighbour) */
    svg.addEventListener('click', function (e) {
      if (e.target.closest && e.target.closest('g[role=button]')) return;
      var best = null, bd = 13.5;
      Array.prototype.forEach.call(svg.querySelectorAll('.hit'), function (c) {
        var r = c.getBoundingClientRect(); if (!r.width) return;
        var d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2));
        if (d < bd) { bd = d; best = c.parentNode; }
      });
      if (best) { e.stopPropagation(); best.dispatchEvent(new MouseEvent('click', { bubbles: false, clientX: e.clientX, clientY: e.clientY })); }
    });
    host.addEventListener('wheel', function (e) { if (!(e.ctrlKey || e.metaKey)) return; e.preventDefault(); var r = host.getBoundingClientRect(); zoomAt(e.deltaY < 0 ? 1.15 : 1 / 1.15, e.clientX - r.left, e.clientY - r.top, false); }, { passive: false });
    host.addEventListener('keydown', function (e) {
      if (e.target !== host) return; var s = 60, h = true;
      if (e.key === 'ArrowLeft') api.pan(s, 0); else if (e.key === 'ArrowRight') api.pan(-s, 0); else if (e.key === 'ArrowUp') api.pan(0, s); else if (e.key === 'ArrowDown') api.pan(0, -s);
      else if (e.key === '+' || e.key === '=') api.zoom(1.3); else if (e.key === '-' || e.key === '_') api.zoom(1 / 1.3); else if (e.key === '0') fit(); else h = false;
      if (h) e.preventDefault();
    });
    if (window.ResizeObserver) new ResizeObserver(function () { if (!st.touched) fit(); else { clamp(); apply(); } }).observe(host); else window.addEventListener('resize', fit);
    fit(); setTimeout(fit, 60);

    /* pop-up card */
    var pop = null, popOpener = null;
    api.pop = function (html, opener) {
      api.closePop(true); popOpener = opener || null;
      pop = document.createElement('div'); pop.className = 'pop'; pop.setAttribute('role', 'region'); pop.setAttribute('aria-label', 'Selected location'); pop.setAttribute('aria-live', 'polite');
      pop.innerHTML = '<div class="pop__body">' + html + '</div><button type="button" class="pop__x" aria-label="Close details">×</button>'; host.appendChild(pop);
      pop.querySelector('.pop__x').addEventListener('click', function () { api.closePop(); });
      pop.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.stopPropagation(); api.closePop(); } });
      var hd = pop.querySelector('h3'); if (hd) pop.setAttribute('aria-label', hd.textContent.trim());
      pop.setAttribute('tabindex', '-1');
      if (opener && opener.__kbd) { opener.__kbd = false; try { pop.focus({ preventScroll: true }); } catch (e) { } }
    };
    host.addEventListener('keydown', function (e) { if (e.key === 'Escape' && pop) { e.stopPropagation(); api.closePop(); } });
    api.closePop = function (silent) { if (!pop) return; pop.remove(); pop = null; if (!silent && popOpener && popOpener.isConnected) { try { popOpener.focus(); } catch (e) { } } if (api.onClose && !silent) api.onClose(); };
    return api;
  }

  /* ---------- Shared drawing ---------- */
  function halo(t) { t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke', '#eef3f5'); t.setAttribute('stroke-width', '5'); t.setAttribute('stroke-linejoin', 'round'); return t; }
  function text(parent, x, y, s, o) {
    o = o || {}; var t = el('text', { x: x, y: y, 'text-anchor': o.anchor || 'middle', 'font-family': 'Inter,Segoe UI,Arial,sans-serif', 'font-size': o.size || 15, 'font-weight': o.weight || 600, fill: o.fill || '#52677a', 'pointer-events': 'none' }, parent);
    String(s).split('\n').forEach(function (ln, i) { var ts = el('tspan', { x: x, dy: i === 0 ? 0 : (o.lh || (o.size || 15) * 1.12) }, t); ts.textContent = ln; });
    if (o.halo) halo(t); if (o.rot) t.setAttribute('transform', 'rotate(' + o.rot + ' ' + x + ' ' + y + ')'); return t;
  }
  var BNAME = { 'Solomon R. Baker Library': 'Library', 'Bentley Arena': 'Arena', 'Dana Athletic Center': 'Dana Center', 'Copley North': 'Copley N', 'Copley South': 'Copley S', 'Fenway Hall': 'Fenway', 'Harrington House': 'Harrington', 'Stratton House': 'Stratton', 'Morison Hall': 'Morison', 'The Trees': 'Tree Dorms', 'Adamian Academic Center': 'Adamian', 'Lindsay Hall': 'Lindsay', 'Smith Academic Technology Center': 'Smith', 'Jennison Hall': 'Jennison', 'LaCava Campus Center': 'LaCava Center', 'Slade Hall': 'Slade', 'Rauch Administration Center': 'Rauch', 'Campus Police': 'Police', 'Falcone East': 'Falcone E', 'Falcone North': 'Falcone N', 'Falcone West': 'Falcone W', 'Collins Hall': 'Collins', 'Boylston A and B': 'Boylston', 'Rhodes Hall': 'Rhodes', 'Student Center': 'Student Center', 'Miller Hall': 'Miller', 'Kresge Hall': 'Kresge', 'Orchard North': 'Orchard N', 'Orchard South': 'Orchard S', 'Forest Hall': 'Forest Hall', 'Lewis Hall': 'Lewis' };
  var ACAD = { 'Solomon R. Baker Library': 1, 'Jennison Hall': 1, 'Smith Academic Technology Center': 1, 'Lindsay Hall': 1, 'Adamian Academic Center': 1, 'Lewis Hall': 1, 'Morison Hall': 1 };
  var RESI = { 'Falcone East': 1, 'Falcone North': 1, 'Falcone West': 1, 'Collins Hall': 1, 'Boylston A and B': 1, 'Rhodes Hall': 1, 'Miller Hall': 1, 'Kresge Hall': 1, 'Slade Hall': 1, 'The Trees': 1, 'Orchard North': 1, 'Orchard South': 1, 'Cape House': 1, 'Castle Hall': 1, 'Forest Hall': 1, 'Stratton House': 1, 'Copley North': 1, 'Copley South': 1, 'Fenway Hall': 1 };
  function poly(s) { return s.trim().split(' ').map(function (p) { return p.replace(',', ' '); }).join(' L'); }
  function ring(s) { return 'M' + poly(s) + 'Z'; }
  function centroid(s) { var q = s.trim().split(' ').map(function (p) { return p.split(',').map(Number); }), x = 0, y = 0; q.forEach(function (p) { x += p[0]; y += p[1]; }); return [x / q.length, y / q.length]; }
  function drawCampus(layer) {
    var c = BT.campus, D = window.BT_OSM, sh = c.shift;
    el('rect', { x: -3000, y: -3000, width: 7200, height: 6800, fill: '#e8eee4' }, layer);
    var g = el('g', { transform: 'translate(' + sh[0] + ' ' + sh[1] + ')' }, layer), sdefs = el('defs', {}, g);
    D.water.forEach(function (w) { el('path', { d: ring(w), fill: '#bcdcee', stroke: '#9cc6de', 'stroke-width': 1 }, g); });
    D.pitch.forEach(function (w) { el('path', { d: ring(w[1]), fill: '#cfe6c4', stroke: '#b4d3a6', 'stroke-width': 1 }, g); });
    var fw = D.roads.filter(function (r) { return r[0] === 'f'; }), rd = D.roads.filter(function (r) { return r[0] !== 'f'; });
    var ASPH = '#5d646c', ASPH_EDGE = '#454b52';
    function rw(r) { return r[0] === 't' ? 10 : r[1] === 'Beaver Street' ? 12 : r[1] === 'College Drive' || r[1] === 'Circle Road' ? 8.5 : r[0] === 'r' ? 6.5 : 5.2; }
    /* footpaths: cream, like the interactive map */
    fw.forEach(function (r) { el('path', { d: 'M' + poly(r[2]), fill: 'none', stroke: '#f1e7b8', 'stroke-width': 2, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g); });
    /* roads: asphalt with a darker edge and a centre line on the wider streets */
    rd.forEach(function (r) { el('path', { d: 'M' + poly(r[2]), fill: 'none', stroke: ASPH_EDGE, 'stroke-width': rw(r) + 1.6, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g); });
    rd.forEach(function (r) { el('path', { d: 'M' + poly(r[2]), fill: 'none', stroke: ASPH, 'stroke-width': rw(r), 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g); });
    /* parking lots: asphalt with painted stalls and aisles */
    D.park.forEach(function (w, i) {
      var q = w.trim().split(' ').map(function (t) { return t.split(',').map(Number); }), mx = 0, my = 0; q.forEach(function (t) { mx += t[0]; my += t[1]; }); mx /= q.length; my /= q.length;
      var sxx = 0, syy = 0, sxy = 0; q.forEach(function (t) { var dx = t[0] - mx, dy = t[1] - my; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; });
      var ang = 0.5 * Math.atan2(2 * sxy, sxx - syy) * 180 / Math.PI;
      var pid = 'stall-' + i, pt = el('pattern', { id: pid, width: 3.1, height: 19, patternUnits: 'userSpaceOnUse', patternTransform: 'rotate(' + ang.toFixed(1) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ')' }, sdefs);
      el('line', { x1: 0, y1: 0.5, x2: 0, y2: 6.5, stroke: '#fff', 'stroke-opacity': .85, 'stroke-width': .75 }, pt); el('line', { x1: 0, y1: 12.5, x2: 0, y2: 18.5, stroke: '#fff', 'stroke-opacity': .85, 'stroke-width': .75 }, pt);
      el('path', { d: ring(w), fill: '#6a7178', stroke: ASPH_EDGE, 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, g);
      el('path', { d: ring(w), fill: 'url(#' + pid + ')' }, g);
    });
    /* centre lines on the main streets */
    rd.forEach(function (r) { if (rw(r) < 8) return; el('path', { d: 'M' + poly(r[2]), fill: 'none', stroke: '#f2c94c', 'stroke-width': .9, 'stroke-dasharray': '5 4', 'stroke-linejoin': 'round' }, g); });
    D.b.forEach(function (b) {
      var n = b[0], deck = /^Lot /.test(n), acad = ACAD[n], resi = RESI[n];
      el('path', { d: ring(b[1]), fill: deck ? '#cdd6dc' : acad ? '#cfe3f3' : resi ? '#fbdcd3' : '#d6dfe5', stroke: deck ? '#8c99a3' : acad ? '#4f86b5' : resi ? '#d98d78' : '#8d9fad', 'stroke-width': 1.5, 'stroke-linejoin': 'round' }, g);
    });
    var LNUDGE = { 'LaCava Center': [30, 12], 'Jennison': [22, 16], 'Morison': [14, -14], 'Orchard N': [16, -8], 'Police': [-18, 0], 'Slade': [20, -10], 'Falcone W': [-14, 0], 'Falcone E': [10, 0], 'Lindsay': [4, -16], 'Kresge': [-46, -28], 'Orchard S': [-26, 14], 'Dana Center': [44, 22] };
    D.b.forEach(function (b) { var t = BNAME[b[0]]; if (!t) return; var ct = centroid(b[1]), nd = LNUDGE[t] || [0, 0]; text(g, ct[0] + nd[0], ct[1] + 4 + nd[1], t, { size: 12, fill: '#3e556a', weight: 600, halo: true }); });
    /* road names along the street */
    var defs = el('defs', {}, layer);
    function along(id, pts, label, off, size) { var pid = 'rp-' + id; el('path', { id: pid, d: 'M' + poly(pts) }, defs); var t = el('text', { 'font-family': 'Inter,Segoe UI,Arial,sans-serif', 'font-size': size || 12, 'font-weight': 600, fill: '#fff', 'letter-spacing': '.4', 'pointer-events': 'none', 'paint-order': 'stroke', stroke: '#3b434b', 'stroke-width': 3, 'stroke-linejoin': 'round' }, g); var tp = el('textPath', { href: '#' + pid, startOffset: off }, t); tp.textContent = label; try { tp.setAttributeNS('http://www.w3.org/1999/xlink', 'xlink:href', '#' + pid); } catch (e) { } }
    var fs = rd.filter(function (r) { return r[1] === 'Forest Street'; })[0], bs = rd.filter(function (r) { return r[1] === 'Beaver Street' && r[2].length > 40; })[0], cd = rd.filter(function (r) { return r[1] === 'College Drive' && r[2].indexOf('413,292 474,235') === 0; })[0];
    if (fs) { var rev = fs[2].split(' ').reverse().join(' '); along('forest', rev, 'Forest Street', '38%', 13); }
    if (bs) along('beaver', bs[2], 'Beaver Street', '20%', 13);
    if (cd) along('college', cd[2], 'College Drive', '52%', 11);
    var e = c.entrance, mg = el('g', {}, layer);
    el('circle', { cx: e.x, cy: e.y, r: 8, fill: NAVY, stroke: '#fff', 'stroke-width': 2.4 }, mg);
    var lb = el('g', {}, mg); el('rect', { x: e.x - 112, y: e.y - 12, width: 96, height: 24, rx: 5, fill: '#fff', stroke: NAVY, 'stroke-width': 1.8 }, lb); text(lb, e.x - 64, e.y + 5, 'Main Entrance', { size: 12, fill: NAVY, weight: 700 });
  }

  var GLYPH = {
    bike: function (c) { return '<g fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" transform="scale(.9)"><circle cx="-6.500" cy="3.500" r="4"/><circle cx="6.500" cy="3.500" r="4"/><path d="M-6.500 3.500L-2 -4h5.500l3 7.500M-2 -4l3.500 7.500M3.500 -4L2 -6.500h-2.500M-3.500 -5.500h3"/></g>'; },
    shower: function (c) { return '<g transform="scale(.95)"><path d="M-8 -2A8 8 0 0 1 8 -2Z" fill="' + c + '"/><path d="M-5 3v2.500M0 3v4.500M5 3v2.500M-6 -8V-4M-6 -8h6" fill="none" stroke="' + c + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></g>'; },
    fixit: function (c) { return '<g fill="none" stroke="' + c + '" stroke-linecap="round" transform="scale(.95)"><path d="M-6.500 7.500L0.500 0.500" stroke-width="3"/><path d="M-3 -5A5.500 5.500 0 1 1 5 3" stroke-width="2.400"/></g>'; },
    bolt: function (c) { return '<path d="M2 -9.500L-5 2H0L-2 9.500L6 -3H1Z" fill="' + c + '" transform="scale(.95)"/>'; },
    bus: function (c) { return '<g transform="scale(.95)"><rect x="-7" y="-8" width="14" height="14" rx="3" fill="' + c + '"/><rect x="-5" y="-6" width="10" height="5" rx="1" fill="' + NAVY + '"/><circle cx="-3" cy="2" r="1.300" fill="' + NAVY + '"/><circle cx="3" cy="2" r="1.300" fill="' + NAVY + '"/><rect x="-6" y="6" width="3" height="3" rx="1" fill="' + c + '"/><rect x="3" y="6" width="3" height="3" rx="1" fill="' + c + '"/></g>'; }
  };
  function pinShell(parent, x, y, label, onActivate, pressed, sc) {
    var g = el('g', { 'class': 'pin', transform: 'translate(' + x + ' ' + y + ')' + (sc ? ' scale(' + sc + ')' : ''), role: 'button', tabindex: 0, 'aria-label': label, 'aria-pressed': pressed === undefined ? null : 'false', style: 'cursor:pointer;outline:none' }, parent);
    el('circle', { 'class': 'hit', r: 13, 'data-sc': sc || 1, fill: 'none', 'pointer-events': 'none' }, g);
    function act(e) { onActivate(e, g); }
    g.addEventListener('click', function (e) { e.stopPropagation(); act(e); });
    g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); g.__kbd = true; act(e); } });
    return g;
  }
  function focusRing(g, r) { var f = el('circle', { 'class': 'fr', r: r + 7, fill: 'none', stroke: '#ffbf47', 'stroke-width': 4, display: 'none' }, g); el('circle', { 'class': 'fr', r: r + 10.500, fill: 'none', stroke: NAVY, 'stroke-width': 2, display: 'none' }, g); g.addEventListener('focus', function () { Array.prototype.forEach.call(g.querySelectorAll('.fr'), function (n) { n.setAttribute('display', 'block'); }); }); g.addEventListener('blur', function () { Array.prototype.forEach.call(g.querySelectorAll('.fr'), function (n) { n.setAttribute('display', 'none'); }); }); }
  function focusRect(g, w, h) { el('rect', { 'class': 'fr', x: -w / 2 - 6, y: -h / 2 - 6, width: w + 12, height: h + 12, rx: 10, fill: 'none', stroke: '#ffbf47', 'stroke-width': 4, display: 'none' }, g); el('rect', { 'class': 'fr', x: -w / 2 - 9, y: -h / 2 - 9, width: w + 18, height: h + 18, rx: 12, fill: 'none', stroke: NAVY, 'stroke-width': 2, display: 'none' }, g); g.addEventListener('focus', function () { Array.prototype.forEach.call(g.querySelectorAll('.fr'), function (n) { n.setAttribute('display', 'block'); }); }); g.addEventListener('blur', function () { Array.prototype.forEach.call(g.querySelectorAll('.fr'), function (n) { n.setAttribute('display', 'none'); }); }); }

  /* ---------- Campus map (parking, EV, carpool, bike, hub) ---------- */
  function CampusMap(host, o) {
    var pz = PanZoom(host, { w: BT.campus.w, h: BT.campus.h, label: o.label, pad: 8 });
    drawCampus(pz.layer('base'));
    var items = {}, selected = null, layers = {};
    ['trails', 'lots', 'carpool', 'ev', 'acc', 'bike', 'hub'].forEach(function (n) { layers[n] = pz.layer(n); });
    function setSel(id) {
      if (selected && items[selected]) { items[selected].setPressed(false); }
      selected = id; if (id && items[id]) items[id].setPressed(true);
    }
    function select(id, opts) {
      var it = items[id]; if (!it || it.g.getAttribute('display') === 'none') return;
      setSel(id); var d = it.data;
      pz.pop(it.popHtml(), it.g);
      if (opts && opts.pan) pz.focusOn(d.x, d.y, opts.zoom || 1.5); else pz.ensureVisible(d.x, d.y);
      if (o.onSelect) o.onSelect(it.type, d, it);
    }
    pz.onClose = function () { setSel(null); if (o.onSelect) o.onSelect(null, null); };
    function reg(id, type, data, g, popHtml, setPressed) { items[id] = { id: id, type: type, data: data, g: g, popHtml: popHtml, setPressed: setPressed }; }

    if (o.trails !== false && window.BT_OSM && window.BT_OSM.trails) (function () {
      var sh = BT.campus.shift, tg = el('g', { transform: 'translate(' + sh[0] + ' ' + sh[1] + ')' }, layers.trails), defs = el('defs', {}, tg), TC = '#0b7f74';
      window.BT_OSM.trails.forEach(function (t, i) {
        var d = 'M' + poly(t[2]);
        el('path', { d: d, fill: 'none', stroke: '#fff', 'stroke-width': 8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' }, tg);
        el('path', { d: d, fill: 'none', stroke: TC, 'stroke-width': 4, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'stroke-dasharray': t[0] === 'link' ? '2 6' : '10 6' }, tg);
        if (t[0] === 'rail') { el('path', { id: 'tr-' + i, d: d }, defs); var tx = el('text', { 'font-family': 'Inter,Segoe UI,Arial,sans-serif', 'font-size': 13, 'font-weight': 700, fill: TC, 'pointer-events': 'none', dy: -9 }, tg); var tp = el('textPath', { href: '#tr-' + i, startOffset: '2%' }, tx); tp.textContent = t[1]; }
      });
    })();
    if (o.lots !== false) BT.lots.forEach(function (l) {
      if (l.x == null) return;
      var w = 64, h = 38, t = BT.lotTypes[l.type];
      var lab = (l.title || 'L' + l.n) + ', ' + t.label + (l.carpool ? ', ' + l.carpool + ' carpool spot' + (l.carpool > 1 ? 's' : '') : '');
      var g = pinShell(layers.lots, l.x, l.y, lab, function () { select(l.id); }, false, 0.78);
      g.setAttribute('data-type', l.type);
      var halo = el('rect', { x: -w / 2 - 5, y: -h / 2 - 5, width: w + 10, height: h + 10, rx: 11, fill: 'none', stroke: '#f26e52', 'stroke-width': 4, display: 'none' }, g);
      var fill = l.type === 'visitor' ? BLUE : l.type === 'resident' ? NAVY : l.type === 'general' ? '#f6dc5a' : l.type === 'service' ? '#dfe3e8' : '#fff', tc = (l.type === 'visitor' || l.type === 'resident') ? '#fff' : NAVY;
      var r = el('rect', { x: -w / 2, y: -h / 2, width: w, height: h, rx: 7, fill: fill, stroke: l.type === 'visitor' ? '#005f99' : NAVY, 'stroke-width': 2.5, 'stroke-dasharray': l.type === 'staff' ? '7 5' : null }, g);
      text(g, 0, l.tag ? 5 : 6, l.tag || 'L' + l.n, { size: l.tag ? 14 : 17, weight: 700, fill: tc });
      focusRect(g, w, h);
      if (l.type === 'visitor') { var vb = el('g', { transform: g.getAttribute('transform') + ' translate(' + (w / 2 + 62) + ' 0)', 'pointer-events': 'none', 'aria-hidden': 'true' }, layers.lots); g.__lbl = vb; el('rect', { x: -52, y: -15, width: 104, height: 30, rx: 6, fill: '#fff', stroke: NAVY, 'stroke-width': 2 }, vb); text(vb, 0, 5, 'Visitor Lot 2', { size: 14, weight: 700, fill: NAVY }); }
      if (l.carpool) { var cb = el('g', { 'class': 'cp', transform: 'translate(' + (w / 2 - 2) + ' ' + (-h / 2 + 2) + ')', 'pointer-events': 'none' }, layers.lots === g.parentNode ? g : g); el('circle', { r: 12, fill: '#c93a1f', stroke: '#fff', 'stroke-width': 2.500 }, cb); el('path', { d: 'M-4.2 -1.2a2.3 2.3 0 1 0 0.01 0M-7.6 5.4a3.4 3.4 0 0 1 6.8 0M3.6 -1.6a2 2 0 1 0 0.01 0M1.6 5.4a3 3 0 0 1 6 0', fill: 'none', stroke: '#fff', 'stroke-width': 1.7, 'stroke-linecap': 'round' }, cb); }
      reg(l.id, 'lot', l, g, function () {
        return '<h3>' + C.esc(l.title || 'Lot ' + l.n) + '</h3><p><strong>' + t.label + '</strong>' + (l.id === 'L2' ? ' (visitors)' : '') + '</p>' + (l.note ? '<p>' + C.esc(l.note) + '</p>' : '<p>No special notes. Check your permit type in the Parking Portal.</p>') + (l.carpool ? '<div class="tags"><span class="tag">Carpool spot' + (l.carpool > 1 ? 's: ' + l.carpool : '') + '</span></div>' : '');
      }, function (p) { g.setAttribute('aria-pressed', String(p)); halo.setAttribute('display', p ? 'block' : 'none'); });
    });
    if (o.ev !== false) BT.ev.forEach(function (e) {
      var g = pinShell(layers.ev, e.x, e.y, 'EV charging: ' + e.name, function () { select(e.id); }, false, 0.6);
      var halo = el('circle', { r: 25, fill: 'none', stroke: '#f26e52', 'stroke-width': 4, display: 'none' }, g);
      el('circle', { r: 18, fill: '#1d7a46', stroke: '#fff', 'stroke-width': 3 }, g); g.insertAdjacentHTML('beforeend', '<g>' + GLYPH.bolt('#fff') + '</g>'); focusRing(g, 18);
      reg(e.id, 'ev', e, g, function () { return '<h3>EV charging</h3><p><strong>' + C.esc(e.name) + '</strong></p><p>' + C.esc(e.note) + '</p><div class="tags"><span class="tag">ChargePoint</span><span class="tag">Park here only while charging</span></div>'; }, function (p) { g.setAttribute('aria-pressed', String(p)); halo.setAttribute('display', p ? 'block' : 'none'); });
    });
    if (o.acc !== false) (BT.acc || []).forEach(function (a) {
      var g = pinShell(layers.acc, a.x, a.y, 'Accessible parking: ' + a.name, function () { select(a.id); }, false, 0.6);
      var halo = el('circle', { r: 25, fill: 'none', stroke: '#f26e52', 'stroke-width': 4, display: 'none' }, g);
      el('circle', { r: 18, fill: NAVY, stroke: '#fff', 'stroke-width': 3 }, g);
      g.insertAdjacentHTML('beforeend', '<g fill="#fff" transform="scale(1.1)"><circle cx="-0.500" cy="-9" r="2.600"/><path d="M-1.500 -5.500v7h6l3 6" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round" stroke-linejoin="round"/><path d="M-1.500 -2.500h5" fill="none" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/><path d="M-4.500 -1A6 6 0 1 0 3 8" fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/></g>'); focusRing(g, 18);
      reg(a.id, 'acc', a, g, function () { return '<h3>Accessible parking</h3><p><strong>' + C.esc(a.name) + '</strong></p><p>Valid state-issued handicapped placard or City of Waltham temporary pass required. Call 781-891-2201 for assistance.</p><div class="tags"><span class="tag">Accessible</span></div>'; }, function (p) { g.setAttribute('aria-pressed', String(p)); halo.setAttribute('display', p ? 'block' : 'none'); });
    });
    if (o.bike) BT.bike.forEach(function (b) {
      var g = pinShell(layers.bike, b.x, b.y, b.name + ', ' + b.where, function () { select(b.id); }, false, 0.6); g.setAttribute('data-kind', b.kind);
      var halo = el('circle', { r: 28, fill: 'none', stroke: '#f26e52', 'stroke-width': 4, display: 'none' }, g);
      var disc = el('circle', { r: 20, fill: '#9c6500', stroke: INK, 'stroke-width': 2.500 }, g);
      var gl = el('g', {}, g); gl.innerHTML = GLYPH[b.kind === 'rack' ? 'bike' : b.kind]('#fff'); focusRing(g, 20);
      reg(b.id, 'bike', b, g, function () { var k = BT.bikeKinds[b.kind]; return '<h3>' + C.esc(b.name) + '</h3><p>' + C.esc(b.where) + '</p><div class="tags"><span class="tag">' + k.label.replace(/s$/, '') + '</span><span class="tag">Free</span></div>'; },
        function (p) { g.setAttribute('aria-pressed', String(p)); disc.setAttribute('fill', p ? NAVY : '#9c6500'); disc.setAttribute('stroke', p ? '#fff' : INK); gl.innerHTML = GLYPH[b.kind === 'rack' ? 'bike' : b.kind]('#fff'); halo.setAttribute('display', p ? 'block' : 'none'); });
    });
    if (o.hub) BT.hubs.forEach(function (hd) {
      var nm = hd.name, g = pinShell(layers.hub, hd.x, hd.y, nm + ', catch all three shuttle lines here', function () { select(hd.id); }, false, 0.64);
      var halo = el('circle', { r: 28, fill: 'none', stroke: '#f26e52', 'stroke-width': 4, display: 'none' }, g);
      el('circle', { r: 20, fill: '#094c7e', stroke: '#fff', 'stroke-width': 3 }, g); el('circle', { r: 16, fill: '#f26e52' }, g); g.insertAdjacentHTML('beforeend', GLYPH.bus('#fff')); focusRing(g, 20);
      reg(hd.id, 'hub', hd, g, function () { return '<h3>' + C.esc(nm) + '</h3><p>Catch the B-Line, Harvard Shuttle and Waltham Falcon Flyer here. Show your Bentley ID when you board.</p><p><a href="transit.html">See shuttle routes</a></p>'; }, function (p) { g.setAttribute('aria-pressed', String(p)); halo.setAttribute('display', p ? 'block' : 'none'); });
    });
    var lg = document.createElement('div'); lg.className = 'map__legend'; lg.setAttribute('role', 'group'); lg.setAttribute('aria-label', 'Map key');
    var SWt = window.BT_SW || {}, LT = BT.lotTypes, rows = [];
    function row(sw, label) { rows.push('<li><span class="k">' + sw + '</span>' + label + '</li>'); }
    if (o.lots !== false) ['visitor', 'commuter', 'general', 'resident', 'staff', 'service'].forEach(function (k) { row(SWt[k] || '', LT[k].label); });
    if (o.lots !== false) row(SWt.carpool || '', 'Carpool spot');
    if (o.ev !== false) row(SWt.ev || '', 'EV charging');
    if (o.acc !== false) row(SWt.acc || '', 'Accessible parking');
    if (o.trails !== false) row('<svg width="24" height="10" aria-hidden="true"><line x1="1" y1="5" x2="23" y2="5" stroke="#0b7f74" stroke-width="4" stroke-dasharray="7 4" stroke-linecap="round"/></svg>', 'Bike trail');
    if (o.bike) { row(SWt.rack || '', 'Bike rack'); row(SWt.shower || '', 'Shower'); row(SWt.fixit || '', 'Fix-It station'); }
    if (o.hub) row(SWt.hub || '', 'Shuttle hub (all three lines)');
    lg.innerHTML = '<ul>' + rows.join('') + '</ul>'; host.appendChild(lg);
    Object.keys(items).forEach(function (k) { items[k].g.querySelectorAll('text').forEach(function (t) { t.setAttribute('aria-hidden', 'true'); }); });
    pz.hits();
    return {
      pz: pz, items: items, select: select, setSel: setSel,
      showLayer: function (n, v) { if (layers[n]) layers[n].setAttribute('display', v ? 'inline' : 'none'); if (n === 'trails' && o.trails !== false) { pz.setBox(v ? null : { x: 0, y: 0, w: 770, h: 1040 }); } },
      showWhere: function (fn) { Object.keys(items).forEach(function (id) { var it = items[id], v = fn(it); it.g.setAttribute('display', v ? 'inline' : 'none'); if (it.g.__lbl) it.g.__lbl.setAttribute('display', v ? 'inline' : 'none'); if (!v && selected === id) { pz.closePop(true); setSel(null); if (o.onSelect) o.onSelect(null, null); } }); },
      showCarpool: function (v) { Array.prototype.forEach.call(host.querySelectorAll('.cp'), function (n) { n.setAttribute('display', v ? 'inline' : 'none'); }); },
      count: function (fn) { return Object.keys(items).filter(function (id) { var it = items[id]; return it.g.getAttribute('display') !== 'none' && fn(it); }).length; }
    };
  }

  /* ---------- Shuttle map ---------- */
  var RT = {
    bline: { name: 'B-Line', col: '#c9501a', dash: '16 7', key: 'bline' },
    harvard: { name: 'Harvard Shuttle', col: '#18868c', dash: '3 8', key: 'harvard' },
    falcon: { name: 'Waltham Falcon Flyer', col: '#35590a', dash: '16 6 3 6', key: 'falcon' }
  };
  var NOTES = {
    'Waverley Square': 'Continue to Harvard Square, Cambridge, for the MBTA Red Line to downtown Boston. Bring a CharlieCard or cash.',
    'Carter Street': 'Waltham Commuter Rail Station: MBTA Fitchburg Line to Boston’s North Station.',
    'LaCava': 'The LaCava Shuttle Hub. You can catch all three lines here.',
    'Collins Hall': 'You can also catch all three lines here.',
    'Moody and High Streets': 'Moody Street is also where the Fitchburg Line stop is, about a mile from campus.'
  };
  var ACADN = { 'Solomon R. Baker Library': 1, 'Jennison Hall': 1, 'Smith Academic Technology Center': 1, 'Lindsay Hall': 1, 'Adamian Academic Center': 1, 'Lewis Hall': 1, 'Morison Hall': 1 };
  function ShuttleMap(host, o) {
    var D = window.BT_SHUTTLE, pz = PanZoom(host, { w: 1320, h: 900, label: 'Shuttle route map', pad: 6 });
    host.style.background = '#f7f9fa';
    var base = pz.layer('base'); el('rect', { x: -3000, y: -3000, width: 7200, height: 7200, fill: '#f7f9fa' }, base);
    el('rect', { x: -3000, y: -3000, width: 7200, height: 7200, fill: '#e8eee4' }, base);
    D.water.forEach(function (w) { el('path', { d: 'M' + w.map(function (q) { return q[0] + ' ' + q[1]; }).join(' L') + 'Z', fill: '#bcdcee' }, base); });
    D.river.forEach(function (w) { el('path', { d: 'M' + w.map(function (q) { return q[0] + ' ' + q[1]; }).join(' L'), fill: 'none', stroke: '#bcdcee', 'stroke-width': 9, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, base); });
    var RW = { m: 10, p: 9, s: 6, t: 4.500 };
    function rp(r) { return 'M' + r[2].map(function (q) { return q[0] + ' ' + q[1]; }).join(' L'); }
    function big(r) { return r[0] === 'p' || r[0] === 'm'; }
    D.roads.forEach(function (r) { el('path', { d: rp(r), fill: 'none', stroke: big(r) ? '#454b52' : '#6f7880', 'stroke-width': RW[r[0]] + 2.200, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, base); });
    D.roads.forEach(function (r) { el('path', { d: rp(r), fill: 'none', stroke: big(r) ? '#5d646c' : '#8f98a0', 'stroke-width': RW[r[0]], 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, base); });
    D.roads.forEach(function (r) { if (!big(r)) return; el('path', { d: rp(r), fill: 'none', stroke: '#f2c94c', 'stroke-width': 1, 'stroke-dasharray': '7 6', 'stroke-linejoin': 'round' }, base); });
    /* campus footprints from the same OpenStreetMap data as the campus map (1 px = 4 m) */
    if (window.BT_OSM) {
      var cg = el('g', { transform: 'translate(471.5 167.3) scale(0.25)' }, base);
      var sh2 = el('g', { transform: 'translate(10 -30)' }, cg);
      function rg(q) { return 'M' + q.trim().split(' ').map(function (t) { return t.replace(',', ' '); }).join(' L') + 'Z'; }
      window.BT_OSM.park.forEach(function (q) { el('path', { d: rg(q), fill: '#dfe6ea' }, sh2); });
      window.BT_OSM.pitch.forEach(function (q) { el('path', { d: rg(q[1]), fill: '#dcebdc' }, sh2); });
      window.BT_OSM.b.forEach(function (q) { el('path', { d: rg(q[1]), fill: ACADN[q[0]] ? '#b5d3ea' : '#c3cfd8', stroke: '#9fb2bf', 'stroke-width': 3 }, sh2); });
    }
    /* street names along the roads. Major ones always show, minor ones appear when zoomed in. */
    /* nudge each street name along its road to the stretch least covered by route lines */
    var RSEG = []; ['falcon', 'harvard', 'bline'].forEach(function (k) { D.routes[k].forEach(function (pl) { for (var i = 1; i < pl.length; i++) RSEG.push([pl[i - 1][0], pl[i - 1][1], pl[i][0], pl[i][1]]); }); });
    var OBS = D.stops.map(function (t) { return [t[1][0], t[1][1], 16]; }).concat([[330, 735, 40], [1130, 480, 40], [585, 168, 60], [120, 140, 45]]);
    function dRoute(x, y) { var m = 1e9; OBS.forEach(function (o) { m = Math.min(m, Math.hypot(x - o[0], y - o[1]) - o[2]); }); for (var i = 0; i < RSEG.length; i++) { var a = RSEG[i], dx = a[2] - a[0], dy = a[3] - a[1], L = dx * dx + dy * dy, t = L ? Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / L)) : 0, d = Math.hypot(x - a[0] - t * dx, y - a[1] - t * dy); if (d < m) m = d; } return m; }
    function bestOff(pts, span) {
      var cum = [0]; for (var i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); var tot = cum[cum.length - 1];
      function at(d) { var j = 1; while (j < cum.length - 1 && cum[j] < d) j++; var f = (d - cum[j - 1]) / ((cum[j] - cum[j - 1]) || 1); return [pts[j - 1][0] + f * (pts[j][0] - pts[j - 1][0]), pts[j - 1][1] + f * (pts[j][1] - pts[j - 1][1])]; }
      var best = 0.5, bs = 1e9; if (tot < span + 20) return '50%';
      for (var c, k = 0; k < 17; k++) { c = 0.5 + (k % 2 ? 1 : -1) * Math.ceil(k / 2) * 0.05; if (c < span / 2 / tot + 0.02 || c > 1 - span / 2 / tot - 0.02) continue; var sc = 0; for (var d = c * tot - span / 2; d <= c * tot + span / 2; d += 6) { var p = at(d); if (dRoute(p[0], p[1]) < 11) sc++; } sc += Math.abs(c - 0.5) * 2; if (sc < bs) { bs = sc; best = c; } }
      return (best * 100).toFixed(1) + '%';
    }
    var defs2 = el('defs', {}, base), majorL = el('g', {}, base), minorL = el('g', { display: 'none' }, base), rid = 0;
    var SKIP = { 'Beaver Street Rotary': 1 }, seen = {};
    D.roads.forEach(function (r) {
      var nm = r[1]; if (!nm || SKIP[nm]) return; var q = r[2], len = 0; for (var i = 1; i < q.length; i++) len += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
      var major = r[0] === 'p' || r[0] === 'm' || nm === 'Beaver Street' || nm === 'Linden Street' || nm === 'Forest Street' || nm === 'Moody Street';
      if (len < (major ? 140 : 90)) return; var key = nm + (major ? '' : rid % 2); if (major && seen[nm] > 1) return; seen[nm] = (seen[nm] || 0) + 1;
      var pts = q.slice(); if (pts[0][0] > pts[pts.length - 1][0]) pts.reverse();
      var id = 'sr-' + (rid++); el('path', { id: id, d: 'M' + pts.map(function (t) { return t[0] + ' ' + t[1]; }).join(' L') }, defs2);
      var t = el('text', { 'font-family': 'Inter,Segoe UI,Arial,sans-serif', 'font-size': major ? 17 : 13, 'font-weight': 700, fill: '#fff', 'letter-spacing': '.3', 'pointer-events': 'none', 'paint-order': 'stroke', stroke: '#3b434b', 'stroke-width': 3.2, 'stroke-linejoin': 'round', dy: major ? 4 : 3.500 }, major ? majorL : minorL);
      var tp = el('textPath', { href: '#' + id, startOffset: bestOff(pts, nm.length * (major ? 10.500 : 7.800)), 'text-anchor': 'middle' }, t); tp.textContent = nm;
    });
    new MutationObserver(function () { var m = /scale\(([\d.]+)\)/.exec(pz.vp.getAttribute('transform') || ''); minorL.setAttribute('display', m && +m[1] > pz.state.fit * 1.7 ? 'inline' : 'none'); }).observe(pz.vp, { attributes: true, attributeFilter: ['transform'] });
    [['WALTHAM', 330, 735, 20], ['BELMONT', 1130, 480, 20], ['BENTLEY UNIVERSITY', 585, 168, 15], ['NEWTON CORNER', 120, 140, 14]].forEach(function (a) { text(base, a[1], a[2], a[0], { size: a[3], weight: 800, fill: '#8a9bab', halo: true, anchor: 'middle' }); });
    text(base, 150, 790, 'Charles River', { size: 13, weight: 600, fill: '#6aa3c4', halo: true, rot: -62 });
    var rl = {}; ['falcon', 'harvard', 'bline'].forEach(function (k) {
      var g = pz.layer('route-' + k); rl[k] = g; g.setAttribute('data-route', k);
      D.routes[k].forEach(function (pl) { el('path', { d: path(pl), fill: 'none', stroke: '#fff', 'stroke-width': (k === 'harvard' ? 6.500 : 5) + 3.500, 'stroke-linejoin': 'round', 'stroke-linecap': 'round' }, g); });
      D.routes[k].forEach(function (pl) { el('path', { d: path(pl), fill: 'none', stroke: RT[k].col, 'stroke-width': k === 'harvard' ? 6.500 : 5, 'stroke-dasharray': RT[k].dash, 'stroke-linecap': k === 'harvard' ? 'round' : 'butt', 'stroke-linejoin': 'round' }, g); });
    });
    var sl = pz.layer('stops'), stops = [], selected = null;
    function pie(g, routes) {
      var n = routes.length; if (n === 1) { el('circle', { r: 15, fill: RT[routes[0]].col }, g); return; }
      routes.forEach(function (r, i) { var a0 = -Math.PI / 2 + i * 2 * Math.PI / n, a1 = -Math.PI / 2 + (i + 1) * 2 * Math.PI / n; var x0 = 15 * Math.cos(a0), y0 = 15 * Math.sin(a0), x1 = 15 * Math.cos(a1), y1 = 15 * Math.sin(a1); el('path', { d: 'M0 0 L' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' A15 15 0 ' + (n === 2 ? 0 : 0) + ' 1 ' + x1.toFixed(2) + ' ' + y1.toFixed(2) + ' Z', fill: RT[r].col }, g); });
    }
    D.stops.forEach(function (s) {
      var name = s[0], m = s[1], dot = s[2], lc = s[3], txt = s[4], routes = s[5];
      var nice = name;
      var wrap = el('g', { 'data-stop': name }, sl);
      if (dot) { el('line', { x1: m[0], y1: m[1], x2: dot[0], y2: dot[1], stroke: LABEL, 'stroke-width': 2.200, 'pointer-events': 'none' }, wrap); el('circle', { cx: dot[0], cy: dot[1], r: 4.500, fill: LABEL, 'pointer-events': 'none' }, wrap); }
      var an = s[6] || 'middle', lines = txt.split('\n'), lh = 19, th = lines.length * lh;
      var t = el('text', { x: lc[0], y: lc[1] - (an === 'middle' ? 0 : th / 2) + 15, 'text-anchor': an, 'font-family': 'Inter,Segoe UI,Arial,sans-serif', 'font-size': 16, 'font-weight': 700, fill: LABEL, 'pointer-events': 'none', 'paint-order': 'stroke', stroke: '#eef3f5', 'stroke-width': 5, 'stroke-linejoin': 'round' }, wrap);
      lines.forEach(function (ln, i) { var ts = el('tspan', { x: lc[0], dy: i === 0 ? 0 : lh }, t); ts.textContent = ln; });
      if (name === 'Waverley Square') { text(wrap, m[0], m[1] + 96, 'Route continues to\nHarvard Square, Cambridge', { size: 13, weight: 600, fill: RT.harvard.col, halo: true, lh: 16 }); }
      var label = nice + ', served by ' + routes.map(function (r) { return RT[r].name; }).join(', ');
      var g = pinShell(wrap, m[0], m[1], label, function () { select(name); }, false, 0.62);
      var ring = el('circle', { r: 27, fill: 'none', stroke: '#f26e52', 'stroke-width': 4.500, display: 'none' }, g);
      el('circle', { r: 19, fill: LABEL, stroke: '#fff', 'stroke-width': 2.500 }, g); pie(g, routes); g.insertAdjacentHTML('beforeend', GLYPH.bus('#fff')); focusRing(g, 19);
      stops.push({ name: name, routes: routes, wrap: wrap, g: g, m: m, ring: ring });
    });
    function find(n) { return stops.filter(function (s) { return s.name === n; })[0]; }
    function select(n) {
      var s = find(n); if (!s) return; if (selected) { selected.g.setAttribute('aria-pressed', 'false'); selected.ring.setAttribute('display', 'none'); }
      selected = s; s.g.setAttribute('aria-pressed', 'true'); s.ring.setAttribute('display', 'block');
      var tags = s.routes.map(function (r) { return '<span class="tag"><i style="border-color:' + RT[r].col + '"></i>' + RT[r].name + '</span>'; }).join('');
      var note = NOTES[n] ? '<p>' + C.esc(NOTES[n]) + '</p>' : '';
      pz.pop('<h3>' + C.esc(n) + '</h3><div class="tags">' + tags + '</div>' + note + '<p style="margin-top:8px"><a href="https://trackmyshuttle.com/bentley" target="_blank" rel="noopener">Track live on TrackMyShuttle<span class="sr-only"> (opens in a new tab)</span></a></p>', s.g);
      pz.ensureVisible(s.m[0], s.m[1]);
    }
    pz.onClose = function () { if (selected) { selected.g.setAttribute('aria-pressed', 'false'); selected.ring.setAttribute('display', 'none'); selected = null; } };
    var empty = document.createElement('div'); empty.className = 'empty'; empty.hidden = true; empty.innerHTML = '<div role="status">No routes selected. Check a route to see it on the map.</div>'; host.appendChild(empty);
    pz.hits();
    return {
      pz: pz, stops: stops, select: select, routes: RT,
      update: function (checked) {
        var any = false;
        Object.keys(RT).forEach(function (k) { rl[k].setAttribute('display', checked[k] ? 'inline' : 'none'); if (checked[k]) any = true; });
        stops.forEach(function (s) { var v = s.routes.some(function (r) { return checked[r]; }); s.wrap.setAttribute('display', v ? 'inline' : 'none'); if (!v && selected === s) { pz.closePop(true); pz.onClose(); } });
        empty.hidden = any;
      }
    };
  }

  window.BTMaps = { CampusMap: CampusMap, ShuttleMap: ShuttleMap, RT: RT, drawCampus: drawCampus, PanZoom: PanZoom };
})();
