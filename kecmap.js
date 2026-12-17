// Peta sebaran per kecamatan (choropleth). Geometri dari kecmap_geo.js (window.KEC_GEO).
// Pemakaian: kecMap(el, items, onClick, activeFn)  -- items = [{n:'Nama kecamatan', v:angka, i:indeks}]
(function () {
  var ALIAS = { sumberrejo: 'sumberejo' };
  function norm(s) {
    var k = String(s || '').toLowerCase().replace(/^(kec|kecamatan)\.?\s+/, '').replace(/[^a-z]/g, '');
    return ALIAS[k] || k;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var STEPS = [18, 38, 58, 78, 100]; // persen warna modul
  var CSS = '.kmap{position:relative;margin:2px 0 12px}.kmap svg{width:100%;height:auto;display:block}' +
    '.kmap .k{stroke-width:.9;transition:filter .15s}.kmap .k.cl{cursor:pointer}.kmap .k:hover{filter:brightness(.88)}' +
    '.kmap .k.on{filter:none;stroke:var(--ink);stroke-width:2}' +
    '.kmap .b{fill:none;stroke:var(--panel);stroke-width:1.1;stroke-linejoin:round;pointer-events:none}' +
    '.kmap .lb{font:600 8.5px Figtree,system-ui,sans-serif;fill:var(--ink);paint-order:stroke;stroke:var(--panel);stroke-width:2.4px;stroke-linejoin:round;pointer-events:none;text-anchor:middle}' +
    '.kmap .tip{position:absolute;pointer-events:none;background:var(--head);color:#fff;font:500 12px Figtree,sans-serif;padding:5px 9px;border-radius:7px;white-space:nowrap;transform:translate(-50%,-120%);display:none;z-index:5}' +
    '.kmap .lg{display:flex;align-items:center;gap:4px;font:500 11px Figtree,sans-serif;color:var(--mute);margin-top:6px;flex-wrap:wrap}' +
    '.kmap .lg i{display:inline-block;width:22px;height:10px;border-radius:2px}' +
    '@media (max-width:560px){.kmap .lb{display:none}}';
  var injected = false;
  // Pemadaman: skala hijau (sedikit) -> merah (banyak) supaya kontras; modul lain pakai warna modul.
  var GR = { 18: '#4CAF63', 38: '#A8C64A', 58: '#F2C443', 78: '#EE8A3A', 100: '#D9362C' };
  function col(p) {
    if (p === 0) return 'var(--soft)';
    if (document.documentElement.dataset.mod === 'pemadaman') return GR[p];
    return 'color-mix(in srgb, var(--brand) ' + p + '%, var(--panel))';
  }

  window.kecMap = function (el, items, onClick, activeFn, opt) {
    opt = opt || {};
    var G = window.KEC_GEO;
    if (!el || !G) return;
    if (!injected) { var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); injected = true; }
    var byKey = {}, max = 0;
    (items || []).forEach(function (it) { var k = norm(it.n); if (!k) return; byKey[k] = it; if (it.v > max) max = it.v; });
    function step(v) { if (!v || !max) return 0; return STEPS[Math.min(STEPS.length - 1, Math.floor((v / max) * STEPS.length - 1e-9))]; }
    var h = '<svg viewBox="0 0 ' + G.w + ' ' + G.h + '" role="img" aria-label="Peta sebaran kejadian per kecamatan">';
    var names = Object.keys(G.kec);
    names.forEach(function (n) {
      var it = byKey[norm(n)], v = it ? it.v : 0, c = opt.color ? opt.color(it) : col(step(v));
      var on = it && activeFn && activeFn(it);
      h += '<path class="k' + (onClick && it ? ' cl' : '') + (on ? ' on' : '') + '" data-n="' + esc(n) + '" d="' + G.kec[n] + '" fill="' + c + '" stroke="' + c + '"></path>';
    });
    h += '<path class="b" d="' + G.bnd + '"></path>';
    names.forEach(function (n) { var p = G.lab[n]; h += '<text class="lb" x="' + p[0] + '" y="' + p[1] + '">' + esc(n) + '</text>'; });
    h += '</svg><div class="tip"></div>';
    var lg = '<div class="lg"><span>Sedikit</span>';
    STEPS.forEach(function (p) { lg += '<i style="background:' + col(p) + '"></i>'; });
    lg += '<span>Banyak</span><span style="margin-left:auto">' + (onClick ? 'Klik kecamatan untuk memfilter' : 'Arahkan kursor untuk melihat angka') + '</span></div>';
    if (opt.legend) lg = opt.legend;
    if (opt.plain) lg = '';
    el.innerHTML = h + lg;
    // dorong kecamatan aktif ke atas supaya garis tepinya terlihat
    var a = el.querySelector('.k.on'); if (a) a.parentNode.insertBefore(a, el.querySelector('.b'));
    var tip = el.querySelector('.tip');
    el.querySelectorAll('.k').forEach(function (p) {
      var n = p.getAttribute('data-n'), it = byKey[norm(n)];
      p.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px';
        tip.innerHTML = opt.tip ? opt.tip(n, it) : (opt.icon || '') + '<b>' + esc(n) + '</b>: ' + (it ? it.v.toLocaleString('id-ID') : 0) + ' ' + (opt.unit || 'kejadian');
        tip.style.display = 'block';
      });
      p.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
      if (onClick && it) p.addEventListener('click', function () { tip.style.display = 'none'; onClick(it); });
    });
  };
})();

// ---- Peta desa (zoom ke satu kecamatan) + titik pos/hydrant. Geometri dari desa_geo.js (window.DESA_GEO). ----
(function () {
  var KALIAS = { sumberrejo: 'sumberejo' };
  var DALIAS = { cangaan: 'cangakan', dukohlor: 'dukuhlor', trumbrasanom: 'tumbrasanom', pumpungan: 'pungpungan', belimbinggede: 'blimbinggede', sumberjokidul: 'sumberjokidul' };
  function nk(s) { var k = String(s || '').toLowerCase().replace(/^(kec|kecamatan)\.?\s+/, '').replace(/[^a-z]/g, ''); return KALIAS[k] || k; }
  function nd(s) {
    var k = String(s || '').toLowerCase().replace(/[^a-z]/g, '');
    var k2 = k.replace(/^(kelurahan|desa|kel|ds)/, ''); if (k2.length > 3) k = k2;
    k = k.replace(/rejo/g, 'rjo').replace(/rr/g, 'r');
    return DALIAS[k] || k;
  }
  window.geoKey = function (kec, desa) { return nk(kec) + '|' + nd(desa); };
  window.kecKey = nk;
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var idx = null;
  function index() {
    if (idx || !window.DESA_GEO) return idx;
    idx = { byKec: {}, byKey: {} };
    Object.keys(DESA_GEO.d).forEach(function (key) {
      var p = key.split('|'), k = nk(p[0]), n = p[1], d = DESA_GEO.d[key];
      var nums = d.match(/-?\d+(\.\d+)?/g).map(Number), x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
      for (var i = 0; i < nums.length; i += 2) { x0 = Math.min(x0, nums[i]); x1 = Math.max(x1, nums[i]); y0 = Math.min(y0, nums[i + 1]); y1 = Math.max(y1, nums[i + 1]); }
      var o = { key: k + '|' + nd(n), n: n, d: d, lab: DESA_GEO.lab[key], bb: [x0, y0, x1, y1] };
      (idx.byKec[k] = idx.byKec[k] || []).push(o); idx.byKey[o.key] = o;
    });
    return idx;
  }
  window.geoXY = function (lon, lat) { var p = window.DESA_GEO && DESA_GEO.proj; if (!p) return null; return [(lon - p[0]) * p[2] * p[3], (p[1] - lat) * p[3]]; };
  window.desaCount = function (kec) { var I = index(); return I && I.byKec[nk(kec)] ? I.byKec[nk(kec)].length : 0; };
  window.desaAll = function () { var I = index(); return I ? I.byKey : {}; };
  var STEPS = [18, 38, 58, 78, 100];
  var ICON = {
    pos: 'M2.5 9h11.5v7.2H2.5zM14.8 10.6h3.6l3.1 3.3v2.3h-6.7zM3 6.4h10.4v1.3H3zM4.2 7.7h1.1v1.3H4.2zM11.2 7.7h1.1v1.3h-1.1zM5.6 17.6a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0zM15.6 17.6a1.9 1.9 0 1 0 3.8 0a1.9 1.9 0 1 0-3.8 0z',
    hyd: 'M9.5 3.5h5v1.8h-5zM8.3 6h7.4v2H8.3zM9.2 8.6h5.6v9.6H9.2zM6 11h3v3.2H6zM15 11h3v3.2h-3zM7.5 18.8h9v1.9h-9z'
  };
  window.iconSvg = function (k, c) { return '<svg class="ic" viewBox="0 0 24 24" width="15" height="15" style="vertical-align:-3px;margin-right:5px"><path fill="' + (c || 'currentColor') + '" d="' + ICON[k] + '"/></svg>'; };
  // Pemadaman: skala hijau (sedikit) -> merah (banyak) supaya kontras; modul lain pakai warna modul.
  var GR = { 18: '#4CAF63', 38: '#A8C64A', 58: '#F2C443', 78: '#EE8A3A', 100: '#D9362C' };
  function col(p) {
    if (p === 0) return 'var(--soft)';
    if (document.documentElement.dataset.mod === 'pemadaman') return GR[p];
    return 'color-mix(in srgb, var(--brand) ' + p + '%, var(--panel))';
  }
  function marksSvg(marks, r) {
    return (marks || []).map(function (m) {
      var xy = window.geoXY(m.lon, m.lat); if (!xy) return '';
      var ic = /hyd/.test(m.cls) ? 'hyd' : 'pos';
      var g = '<g class="mk ' + (m.cls || '') + '" data-t="' + esc(m.label || '') + '" transform="translate(' + xy[0].toFixed(2) + ' ' + xy[1].toFixed(2) + ')">' +
        '<circle r="' + r + '"></circle><path transform="scale(' + (r / 17).toFixed(3) + ') translate(-12 -12)" d="' + ICON[ic] + '" fill="#fff"></path>';
      if (m.text) g += '<text class="mt" x="' + (r * 1.25).toFixed(2) + '" y="' + (r * 0.4).toFixed(2) + '" style="font-size:' + (r * 1.45).toFixed(2) + 'px">' + esc(m.text) + '</text>';
      return g + '</g>';
    }).join('');
  }
  var CSS2 = '.kmap .mk circle{stroke:#fff;stroke-width:.8;cursor:default;filter:drop-shadow(0 1px 1.5px rgba(0,0,0,.35))}.kmap .mk.pos circle{fill:#C2410C}.kmap .mk.hyd circle{fill:#2563EB}.kmap .mk.hyd.rusak circle{fill:#8A94A3}' +
    '.kmap .mt{font-family:Figtree,system-ui,sans-serif;font-weight:700;fill:#7C2D12;paint-order:stroke;stroke:#fff;stroke-width:2.2px;stroke-linejoin:round;pointer-events:none}' +
    '.kmap svg{max-height:460px}.kmap svg.ic{width:15px;height:15px;display:inline-block;max-height:none}.kmap .back{font:600 12px Figtree,sans-serif;color:var(--brand);background:none;border:0;cursor:pointer;padding:0;text-decoration:underline}' +
    '.kmap .bar{display:flex;gap:12px;align-items:center;justify-content:space-between;margin-bottom:6px;flex-wrap:wrap}.kmap .hd{font:600 12px Figtree,sans-serif;color:var(--brand)}' +
    '.kmap .mlg{display:flex;gap:12px;font:500 11px Figtree,sans-serif;color:var(--mute);margin-top:4px;flex-wrap:wrap}.kmap .mlg span{display:inline-flex;align-items:center}';
  var inj = false;
  function inject() { if (inj) return; var s = document.createElement('style'); s.textContent = CSS2; document.head.appendChild(s); inj = true; }
  function tips(el, fmtItem) {
    var tip = el.querySelector('.tip'), svg = el.querySelector('svg');
    function show(e, html) { var r = el.getBoundingClientRect(); tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.innerHTML = html; tip.style.display = 'block'; }
    el.querySelectorAll('[data-tip]').forEach(function (p) { p.addEventListener('mousemove', function (e) { show(e, p.getAttribute('data-tip')); }); p.addEventListener('mouseleave', function () { tip.style.display = 'none'; }); });
    el.querySelectorAll('.mk').forEach(function (p) { p.addEventListener('mousemove', function (e) { show(e, esc(p.getAttribute('data-t'))); }); p.addEventListener('mouseleave', function () { tip.style.display = 'none'; }); });
  }
  window.legendMarks = function (marks) {
    var c = {}; (marks || []).forEach(function (m) { c[m.cls] = 1; });
    var h = ''; if (c.pos) h += '<span>' + iconSvg('pos', '#C2410C') + 'Pos damkar</span>';
    if (c.hyd) h += '<span>' + iconSvg('hyd', '#2563EB') + 'Hydrant</span>';
    if (c['hyd rusak']) h += '<span>' + iconSvg('hyd', '#8A94A3') + 'Hydrant rusak</span>';
    return h ? '<div class="mlg">' + h + '</div>' : '';
  };
  // Tambah titik ke peta kecamatan yang sudah digambar kecMap.
  window.addMarks = function (el, marks) {
    inject(); var svg = el && el.querySelector('svg'); if (!svg || !marks || !marks.length) return;
    svg.insertAdjacentHTML('beforeend', marksSvg(marks, 5.2));
    el.insertAdjacentHTML('beforeend', window.legendMarks(marks)); tips(el);
  };
  // items: [{n:'Nama desa', v:angka, i:indeks}], unit: 'kejadian'
  window.desaMap = function (el, kec, items, onClick, activeFn, opt) {
    var I = index(); opt = opt || {}; if (!el || !I) return;
    inject(); if (!window.__kmcss && window.kecMap) { window.kecMap(document.createElement('div'), []); window.__kmcss = 1; }
    var list = I.byKec[nk(kec)] || [];
    var by = {}, max = 0, unit = opt.unit || 'kejadian';
    (items || []).forEach(function (it) { var k = nk(kec) + '|' + nd(it.n); by[k] = it; if (it.v > max) max = it.v; });
    function step(v) { if (!v || !max) return 0; return STEPS[Math.min(STEPS.length - 1, Math.floor((v / max) * STEPS.length - 1e-9))]; }
    var x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    list.forEach(function (o) { x0 = Math.min(x0, o.bb[0]); y0 = Math.min(y0, o.bb[1]); x1 = Math.max(x1, o.bb[2]); y1 = Math.max(y1, o.bb[3]); });
    var pad = Math.max(x1 - x0, y1 - y0) * 0.04, W = x1 - x0 + 2 * pad, H = y1 - y0 + 2 * pad, fs = Math.max(W, H) / 48, sw = Math.max(W, H) / 400;
    var h = '<div class="bar"><button class="back" type="button">&larr; Semua kecamatan</button>' + (opt.hd ? '<a class="hd" href="' + opt.hd + '" target="_blank" rel="noopener">Peta resmi Kec. ' + esc(opt.title || kec) + ' (HD) &#8599;</a>' : '') + '</div>';
    h += '<svg viewBox="' + (x0 - pad).toFixed(2) + ' ' + (y0 - pad).toFixed(2) + ' ' + W.toFixed(2) + ' ' + H.toFixed(2) + '" role="img" aria-label="Peta desa Kecamatan ' + esc(kec) + '">';
    list.forEach(function (o) {
      var it = by[o.key], v = it ? it.v : 0, c = col(step(v)), on = it && activeFn && activeFn(it);
      h += '<path class="k' + (onClick && it ? ' cl' : '') + (on ? ' on' : '') + '" data-k="' + o.key + '" d="' + o.d + '" fill="' + c + '" stroke="var(--panel)" style="stroke-width:' + sw.toFixed(3) + '" data-tip="<b>' + esc(o.n) + '</b>: ' + (v ? v.toLocaleString('id-ID') : 0) + ' ' + unit + '"></path>';
    });
    list.forEach(function (o) { h += '<text class="lb" x="' + o.lab[0] + '" y="' + o.lab[1] + '" style="font-size:' + fs.toFixed(2) + 'px;stroke-width:' + (fs / 4).toFixed(2) + 'px">' + esc(o.n) + '</text>'; });
    h += marksSvg(opt.marks, +(fs / 1.4).toFixed(2)) + '</svg><div class="tip"></div>';
    var lg = '<div class="lg"><span>Sedikit</span>'; STEPS.forEach(function (p) { lg += '<i style="background:' + col(p) + '"></i>'; });
    lg += '<span>Banyak</span><span style="margin-left:auto">' + (onClick ? 'Klik desa untuk memfilter' : '') + '</span></div>';
    el.innerHTML = h + lg + window.legendMarks(opt.marks);
    var a = el.querySelector('.k.on'); if (a) a.parentNode.insertBefore(a, el.querySelector('.lb'));
    el.querySelector('.back').onclick = function () { opt.onBack && opt.onBack(); };
    el.querySelectorAll('.k').forEach(function (p) { var it = by[p.getAttribute('data-k')]; if (onClick && it) p.addEventListener('click', function () { el.querySelector('.tip').style.display = 'none'; onClick(it); }); });
    tips(el);
  };
})();
