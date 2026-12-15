// Gabungkan inputan satuan (tabel `entries`, status aktif) ke data dashboard.
// Dipakai dashboard (index.html) dan halaman admin. Payload sudah dinormalkan & disamarkan saat disimpan di admin.
window.PANTAU_ENTRIES = (function () {
  function ymdOf(t) {
    var m = String(t || '').match(/(\d{4})-(\d{2})-(\d{2})/);
    return m ? (+m[1]) * 10000 + (+m[2]) * 100 + (+m[3]) : 0;
  }
  function numOr(v, d) { return (v === '' || v == null || isNaN(+v)) ? d : +v; }

  // Ubah satu payload menjadi baris dashboard; `get(kamus, nilai)` mengembalikan indeks (menambah nilai baru bila perlu).
  function toRow(key, p, get, d) {
    var t = ymdOf(p.tanggal), y = Math.floor(t / 10000);
    if (key === 'pemadaman')
      return [y, t, get('kec', p.kec), get('desa', p.desa), get('obj', p.obj), get('peny', p.peny), get('giat', p.giat),
              numOr(p.kerugian, 0), numOr(p.korban, 0), p.rt === 'ya' ? 1 : p.rt === 'tidak' ? 2 : 0,
              numOr(p.selamat, 0), (d.pos || []).indexOf(p.pos)];
    if (key === 'penyelamatan')
      return [t, get('kats', p.kat), get('kecs', p.kec), get('desas', p.desa), get('names', p.nama)];
    if (key === 'inspeksi')
      return [y, t, get('kats', p.kat), get('kecs', p.kec), '', p.ket === 'sesuai' ? 1 : p.ket === 'tidak sesuai' ? 2 : 0];
    if (key === 'pemberdayaan')
      return [y, t, get('jenis', p.jenis), get('kel', p.kel), get('kec', p.kec), p.nama || '',
              numOr(p.peserta, 0), numOr(p.laki, -1), numOr(p.perempuan, -1)];
    return null;
  }

  // base: data dashboard {kamus..., rows}; entries: [{key, payload}]. Mengembalikan salinan baru, base tidak diubah.
  function merge(base, key, entries) {
    var mine = (entries || []).filter(function (e) { return e.key === key; });
    if (!base || !mine.length) return base;
    var d = {}, maps = {};
    Object.keys(base).forEach(function (k) { d[k] = Array.isArray(base[k]) ? base[k].slice() : base[k]; });
    function get(dk, v) {
      if (v == null) v = '';
      // Sama seperti pengolah Excel: hanya kecamatan/desa penyelamatan yang kosong dianggap "tidak tercatat" (-1).
      if (v === '' && key === 'penyelamatan' && (dk === 'kecs' || dk === 'desas')) return -1;
      var m = maps[dk];
      if (!m) { m = maps[dk] = new Map(); d[dk].forEach(function (x, i) { if (!m.has(x)) m.set(x, i); }); }
      if (!m.has(v)) { m.set(v, d[dk].length); d[dk].push(v); }
      return m.get(v);
    }
    mine.forEach(function (e) { var r = toRow(key, e.payload || {}, get, d); if (r) d.rows.push(r); });
    if (key === 'penyelamatan') d.rows.sort(function (a, b) { return a[0] - b[0]; });
    return d;
  }
  return { merge: merge, ymdOf: ymdOf };
})();
