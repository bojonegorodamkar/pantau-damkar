// Peta sebaran per kecamatan (choropleth). Geometri dari kecmap_geo.js (window.KEC_GEO).
// Pemakaian: kecMap(el, items, onClick, activeFn)  -- items = [{n:'Nama kecamatan', v:angka, i:indeks}]
(function () {
  var ALIAS = { sumberrejo: 'sumberejo' };
  function norm(s) {
    var k = String(s || '').toLowerCase().replace(/^(kec|kecamatan)\.?\s+/, '').replace(/[^a-z]/g, '');
    return ALIAS[k] || k;
  }
  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var STEPS = [14, 32, 52, 74, 100]; // persen warna modul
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
  function col(p) { return p === 0 ? 'var(--soft)' : 'color-mix(in srgb, var(--brand) ' + p + '%, var(--panel))'; }

  window.kecMap = function (el, items, onClick, activeFn) {
    var G = window.KEC_GEO;
    if (!el || !G) return;
    if (!injected) { var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s); injected = true; }
    var byKey = {}, max = 0;
    (items || []).forEach(function (it) { var k = norm(it.n); if (!k) return; byKey[k] = it; if (it.v > max) max = it.v; });
    function step(v) { if (!v || !max) return 0; return STEPS[Math.min(STEPS.length - 1, Math.floor((v / max) * STEPS.length - 1e-9))]; }
    var h = '<svg viewBox="0 0 ' + G.w + ' ' + G.h + '" role="img" aria-label="Peta sebaran kejadian per kecamatan">';
    var names = Object.keys(G.kec);
    names.forEach(function (n) {
      var it = byKey[norm(n)], v = it ? it.v : 0, c = col(step(v));
      var on = it && activeFn && activeFn(it);
      h += '<path class="k' + (onClick && it ? ' cl' : '') + (on ? ' on' : '') + '" data-n="' + esc(n) + '" d="' + G.kec[n] + '" fill="' + c + '" stroke="' + c + '"></path>';
    });
    h += '<path class="b" d="' + G.bnd + '"></path>';
    names.forEach(function (n) { var p = G.lab[n]; h += '<text class="lb" x="' + p[0] + '" y="' + p[1] + '">' + esc(n) + '</text>'; });
    h += '</svg><div class="tip"></div>';
    var lg = '<div class="lg"><span>Sedikit</span>';
    STEPS.forEach(function (p) { lg += '<i style="background:' + col(p) + '"></i>'; });
    lg += '<span>Banyak</span><span style="margin-left:auto">' + (onClick ? 'Klik kecamatan untuk memfilter' : 'Arahkan kursor untuk melihat angka') + '</span></div>';
    el.innerHTML = h + lg;
    // dorong kecamatan aktif ke atas supaya garis tepinya terlihat
    var a = el.querySelector('.k.on'); if (a) a.parentNode.insertBefore(a, el.querySelector('.b'));
    var tip = el.querySelector('.tip');
    el.querySelectorAll('.k').forEach(function (p) {
      var n = p.getAttribute('data-n'), it = byKey[norm(n)];
      p.addEventListener('mousemove', function (e) {
        var r = el.getBoundingClientRect();
        tip.style.left = (e.clientX - r.left) + 'px'; tip.style.top = (e.clientY - r.top) + 'px';
        tip.innerHTML = '<b>' + esc(n) + '</b>: ' + (it ? it.v.toLocaleString('id-ID') : 0) + ' kejadian';
        tip.style.display = 'block';
      });
      p.addEventListener('mouseleave', function () { tip.style.display = 'none'; });
      if (onClick && it) p.addEventListener('click', function () { tip.style.display = 'none'; onClick(it); });
    });
  };
})();
