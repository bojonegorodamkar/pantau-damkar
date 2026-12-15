// Panel wilayah bersama: peta + daftar kecamatan, klik kecamatan -> peta + daftar desa di kecamatan itu.
// wilayahPanel({map,list,sub,ttl, rows, kec:r=>nama, desa:r=>nama, val:r=>angka, c:kecKey|null, d:desaKey|null,
//               set:(c,d)=>{}, bars, unit, marks})
(function () {
  const tc = s => String(s || '').toLowerCase().replace(/(^|[\s\/(-])([a-z])/g, (m, a, b) => a + b.toUpperCase());
  const HD = { sumberejo: 'sumberrejo' };
  window.kecSlug = k => HD[k] || k;
  window.wilayahPanel = function (o) {
    const val = o.val || (() => 1), unit = o.unit || 'kejadian';
    const names = {}; // kecKey -> nama tampil
    o.rows.forEach(r => { const n = o.kec(r); if (n) names[kecKey(n)] = names[kecKey(n)] || tc(n); });
    if (!o.c) {
      const t = {}; let tot = 0;
      o.rows.forEach(r => { const n = o.kec(r); if (!n) return; const k = kecKey(n), v = val(r); t[k] = (t[k] || 0) + v; tot += v; });
      const items = Object.keys(t).map(k => ({ n: names[k], i: k, v: t[k] })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
      if (o.ttl) o.ttl.textContent = 'Kecamatan';
      if (o.sub) o.sub.textContent = items.length + ' kecamatan · klik untuk melihat desa';
      o.bars(o.list, items, tot, () => '--c2', it => o.set(it.i, null), () => false);
      if (window.kecMap) { kecMap(o.map, items, it => o.set(it.i, null), () => false, { unit }); window.addMarks && addMarks(o.map, o.marks); }
      return;
    }
    const sub = o.rows.filter(r => o.kec(r) && kecKey(o.kec(r)) === o.c);
    const t = {}, nm = {}; let tot = 0;
    sub.forEach(r => { const dn = o.desa(r); if (!dn) return; const k = geoKey(o.kec(r), dn), v = val(r); t[k] = (t[k] || 0) + v; nm[k] = nm[k] || tc(dn); tot += v; });
    const items = Object.keys(t).map(k => ({ n: nm[k], i: k, v: t[k] })).filter(x => x.v > 0).sort((a, b) => b.v - a.v);
    const kn = names[o.c] || tc(o.c), total = desaCount(o.c);
    if (o.ttl) o.ttl.textContent = 'Desa di Kec. ' + kn;
    if (o.sub) o.sub.textContent = items.length + (total ? ' dari ' + total : '') + ' desa';
    o.bars(o.list, items, tot, () => '--c2', it => o.set(o.c, o.d === it.i ? null : it.i), it => it.i === o.d);
    if (window.desaMap) desaMap(o.map, kn, items, it => o.set(o.c, o.d === it.i ? null : it.i), it => it.i === o.d,
      { unit, marks: o.marks, hd: 'img/peta/' + kecSlug(o.c) + '.jpg', title: kn, onBack: () => o.set(null, null) });
  };
  // Filter baris berdasarkan wilayah terpilih.
  window.inWil = function (kecName, desaName, c, d) {
    if (!c) return true;
    if (!kecName || kecKey(kecName) !== c) return false;
    return !d || geoKey(kecName, desaName) === d;
  };
  // Titik pos (dan hydrant) dari data Pos & Hydrant.
  window.posMarks = function () {
    const S = (window.__LIVE && __LIVE.sarana) || (window.__EMB && __EMB.sarana);
    return S ? S.pos.filter(p => p[2] != null).map(p => ({ lat: p[2], lon: p[3], cls: 'pos', label: 'Pos ' + p[0] })) : [];
  };
})();
