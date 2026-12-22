// Ikon garis (SVG, gaya Lucide, lisensi ISC). Dipasang otomatis di tab, kartu angka, judul panel, dan footer.
(function () {
  var P = {
    flame: '<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
    buoy: '<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="4"/><path d="m4.93 4.93 4.24 4.24M14.83 9.17l4.24-4.24M14.83 14.83l4.24 4.24M9.17 14.83l-4.24 4.24"/>',
    building: '<rect x="4" y="2" width="16" height="20" rx="2"/><path d="M9 22v-4h6v4M8 6h.01M16 6h.01M12 6h.01M12 10h.01M12 14h.01M16 10h.01M16 14h.01M8 10h.01M8 14h.01"/>',
    users: '<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M22 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>',
    activity: '<path d="M22 12h-4l-3 9L9 3l-3 9H2"/>',
    timer: '<path d="M10 2h4M12 14l3-3"/><circle cx="12" cy="14" r="8"/>',
    timerOff: '<path d="M10 2h4"/><circle cx="12" cy="14" r="8"/><path d="m9 11 6 6M15 11l-6 6"/>',
    shield: '<path d="M20 13c0 5-3.5 7.5-7.66 8.95a1 1 0 0 1-.67-.01C7.5 20.5 4 18 4 13V6a1 1 0 0 1 1-1c2 0 4.5-1.2 6.24-2.72a1.17 1.17 0 0 1 1.52 0C14.51 3.81 17 5 19 5a1 1 0 0 1 1 1z"/><path d="m9 12 2 2 4-4"/>',
    wallet: '<path d="M19 7V4a1 1 0 0 0-1-1H5a2 2 0 0 0 0 4h15a1 1 0 0 1 1 1v4h-3a2 2 0 0 0 0 4h3a1 1 0 0 0 1-1v-2a1 1 0 0 0-1-1"/><path d="M3 5v14a2 2 0 0 0 2 2h15a1 1 0 0 0 1-1v-4"/>',
    heart: '<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/><path d="M3.22 12H9.5l.5-1 2 4.5 2-7 1.5 3.5h5.27"/>',
    pin: '<path d="M20 10c0 4.99-5.54 10.19-7.4 11.8a1 1 0 0 1-1.2 0C9.54 20.19 4 14.99 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/>',
    map: '<path d="M14.1 4.6 9.9 2.6a2 2 0 0 0-1.8 0L3.6 4.8A1 1 0 0 0 3 5.7v14.7a1 1 0 0 0 1.4.9l4.5-2.2a2 2 0 0 1 1.8 0l4.2 2.1a2 2 0 0 0 1.8 0l4.7-2.2a1 1 0 0 0 .6-.9V3.6a1 1 0 0 0-1.4-.9l-4.5 2.2a2 2 0 0 1-1.8 0zM9 2.5v16.6M15 4.9v16.6"/>',
    calendar: '<rect x="3" y="4" width="18" height="18" rx="2"/><path d="M16 2v4M8 2v4M3 10h18"/>',
    chart: '<path d="M3 3v16a2 2 0 0 0 2 2h16"/><path d="M18 17V9M13 17V5M8 17v-3"/>',
    pie: '<path d="M21.21 15.89A10 10 0 1 1 8 2.83"/><path d="M22 12A10 10 0 0 0 12 2v10z"/>',
    list: '<path d="M3 12h.01M3 18h.01M3 6h.01M8 12h13M8 18h13M8 6h13"/>',
    tag: '<path d="M12.59 2.59A2 2 0 0 0 11.17 2H4a2 2 0 0 0-2 2v7.17a2 2 0 0 0 .59 1.42l8.7 8.7a2.43 2.43 0 0 0 3.42 0l6.58-6.58a2.43 2.43 0 0 0 0-3.42z"/><circle cx="7.5" cy="7.5" r=".5"/>',
    check: '<circle cx="12" cy="12" r="10"/><path d="m9 12 2 2 4-4"/>',
    x: '<circle cx="12" cy="12" r="10"/><path d="m15 9-6 6M9 9l6 6"/>',
    male: '<circle cx="10" cy="14" r="6"/><path d="M14.2 9.8 21 3M15 3h6v6"/>',
    female: '<circle cx="12" cy="9" r="6"/><path d="M12 15v7M9 19h6"/>',
    chat: '<path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"/><path d="M9.5 12.5c.5 1 1.5 2 2.5 2.5l1-1 2 1v1.5c-3 .5-6.5-3-6-6H10l1 2z"/>',
    insta: '<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37zM17.5 6.5h.01"/>',
    fb: '<path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>',
    link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
    database: '<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14a9 3 0 0 0 18 0V5M3 12a9 3 0 0 0 18 0"/>',
    home: '<path d="M3 10a2 2 0 0 1 .7-1.5l7-6a2 2 0 0 1 2.6 0l7 6A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>',
    trees: '<path d="M10 10v.2A3 3 0 0 1 8.9 16H5a3 3 0 0 1-1-5.8V10a3 3 0 0 1 6 0ZM7 16v6M13 19v3"/><path d="M12 19h8.3a1 1 0 0 0 .7-1.7L18 14h.3a1 1 0 0 0 .7-1.7L16 9h.2a1 1 0 0 0 .8-1.7L13 3l-1.4 1.5"/>',
    tree: '<path d="m17 14 3 3.3a1 1 0 0 1-.7 1.7H4.7a1 1 0 0 1-.7-1.7L7 14h-.3a1 1 0 0 1-.7-1.7L9 9h-.2A1 1 0 0 1 8 7.3L12 3l4 4.3a1 1 0 0 1-.8 1.7H15l3 3.3a1 1 0 0 1-.7 1.7H17ZM12 22v-3"/>',
    sprout: '<path d="M7 20h10M10 20c5.5-2.5.8-6.4 3-10"/><path d="M9.5 9.4c1.1.8 1.8 2.2 2.3 3.7-2 .4-3.5.4-4.8-.3-1.2-.6-2.3-1.9-3-4.2 2.8-.5 4.4 0 5.5.8zM14.1 6a7 7 0 0 0-1.1 4c1.9-.1 3.3-.6 4.3-1.4 1-1 1.6-2.3 1.7-4.6-2.7.1-4 1-4.9 2z"/>',
    zap: '<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
    paw: '<circle cx="11" cy="4" r="2"/><circle cx="18" cy="8" r="2"/><circle cx="20" cy="16" r="2"/><path d="M9 10a5 5 0 0 1 5 5v3.5a3.5 3.5 0 0 1-6.84 1.05Q6.52 17.48 4.46 16.84A3.5 3.5 0 0 1 5.5 10Z"/>',
    store: '<path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4M2 7h20"/><path d="M22 7v3a2 2 0 0 1-2 2 2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>',
    car: '<path d="M19 17h2c.6 0 1-.4 1-1v-3c0-.9-.7-1.7-1.5-1.9C18.7 10.6 16 10 16 10s-1.3-1.4-2.2-2.3c-.5-.4-1.1-.7-1.8-.7H5c-.6 0-1.1.4-1.4.9l-1.4 2.9A3.7 3.7 0 0 0 2 12v4c0 .6.4 1 1 1h2"/><circle cx="7" cy="17" r="2"/><path d="M9 17h6"/><circle cx="17" cy="17" r="2"/>',
    gas: '<rect x="6" y="5" width="12" height="17" rx="4"/><path d="M9 2h6v3H9zM6 13h12"/>',
    school: '<path d="M14 22v-4a2 2 0 1 0-4 0v4M18 10l4 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8l4-2M18 5v17M4 6l8-4 8 4M6 5v17"/><circle cx="12" cy="9" r="2"/>',
    more: '<circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/><circle cx="5" cy="12" r="1"/>',
    snake: '<path d="M4 20c4 0 4-4 8-4s4 4 8 4"/><path d="M20 20c0-3-3-4-6-5s-6-2-6-6a4 4 0 0 1 8 0"/><path d="M16 9h2.5M17.5 9l1 1.5"/>',
    bee: '<ellipse cx="12" cy="14" rx="5" ry="7"/><path d="M7.5 11h9M7.5 15h9M9 7.5 6 3M15 7.5 18 3"/><path d="M7 10C4 9 2 10 2 12s3 2 5 1M17 10c3-1 5 0 5 2s-3 2-5 1"/>',
    droplet: '<path d="M12 22a7 7 0 0 0 7-7c0-2-1-3.9-3-5.5s-3.5-4-4-6.5c-.5 2.5-2 4.9-4 6.5C6 11.1 5 13 5 15a7 7 0 0 0 7 7z"/>',
    ring: '<circle cx="12" cy="14" r="7"/><path d="m9 4 3 3 3-3-1.5-2h-3z"/>',
    cat: '<path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7 1.39-.58 4.72.23 6.5 2.23A9 9 0 0 1 12 5"/><path d="M8 14v.5M16 14v.5M11.25 16.25h1.5L12 17z"/>',
    ambulance: '<path d="M10 10H6M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M19 18h2a1 1 0 0 0 1-1v-3.28a1 1 0 0 0-.68-.95l-1.9-.63a1 1 0 0 1-.6-.53L17.38 8.4A1 1 0 0 0 16.46 8H14M8 8v4M9 18h6"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>',
    door: '<path d="M13 4h3a2 2 0 0 1 2 2v14M2 20h3M13 20h9M10 12v.01"/><path d="M13 4.56v16.16a.5.5 0 0 1-.6.49l-6-1.2A1 1 0 0 1 5.6 19V5.56a1 1 0 0 1 .76-.97l6-1.5a.5.5 0 0 1 .64.47z"/>',
    truck: '<path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2M15 18H9M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.62l-3.48-4.35A1 1 0 0 0 17.52 8H14"/><circle cx="17" cy="18" r="2"/><circle cx="7" cy="18" r="2"/>',
    gauge: '<path d="m12 14 4-4"/><path d="M3.34 19a10 10 0 1 1 17.32 0"/>',
    arrowUp: '<path d="m5 12 7-7 7 7M12 19V5"/>',
    phone: '<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
    download: '<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4M7 10l5 5 5-5M12 15V3"/>'
  };
  function ic(n, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';
  }
  window.PANTAU_ICON = ic;
  // urutan penting: aturan yang lebih khusus di atas
  var RULES = [
    [/respontime:\s*tidak/i, 'timerOff'], [/respontime/i, 'timer'], [/kerugian/i, 'wallet'], [/terselamatkan/i, 'shield'], [/korban/i, 'heart'],
    [/kecamatan terbanyak/i, 'pin'], [/^kecamatan/i, 'map'], [/rata-rata per hari/i, 'calendar'], [/per bulan/i, 'chart'],
    [/sebaran/i, 'pie'], [/^daftar/i, 'list'], [/tidak sesuai/i, 'x'], [/^sesuai/i, 'check'], [/laki/i, 'male'], [/perempuan/i, 'female'],
    [/peserta|kelompok/i, 'users'], [/penyebab|objek|jenis|giat/i, 'tag'], [/inspeksi|bangunan/i, 'building'], [/total/i, 'activity']
  ];
  function pick(t) { for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(t)) return RULES[i][1]; return null; }
  var ITEM = [
    [/hutan/i, 'trees'], [/lahan|pekarangan|sampah|jerami|bambu/i, 'sprout'], [/rumah|permukiman/i, 'home'],
    [/listrik|meteran|travo|gardu/i, 'zap'], [/kandang|ternak|hewan/i, 'paw'], [/usaha|toko/i, 'store'],
    [/kendaraan|laka/i, 'car'], [/lpg|^gas$/i, 'gas'], [/oven/i, 'flame'], [/gedung|sekolah/i, 'school'],
    [/pohon/i, 'tree'], [/^ular/i, 'snake'], [/tawon|lebah/i, 'bee'], [/bbm|tumpah/i, 'droplet'], [/cincin/i, 'ring'],
    [/kucing/i, 'cat'], [/evakuasi|korban/i, 'ambulance'], [/lain/i, 'more']
  ];
  function deco(root) {
    root.querySelectorAll('#objList .bn:not([data-ic]), #mod.m-penyelamatan #katList .bn:not([data-ic])').forEach(function (el) {
      el.setAttribute('data-ic', '1'); var t = el.textContent.trim();
      for (var i = 0; i < ITEM.length; i++) if (ITEM[i][0].test(t)) { el.insertAdjacentHTML('afterbegin', ic(ITEM[i][1], 'it')); break; }
    });
    root.querySelectorAll('.xbtn:not([data-ic])').forEach(function (el) { el.setAttribute('data-ic', '1'); el.insertAdjacentHTML('afterbegin', ic('download')); });
    root.querySelectorAll('.kl:not([data-ic]), .pt h2:not([data-ic])').forEach(function (el) {
      el.setAttribute('data-ic', '1');
      var n = pick(el.textContent.trim()); if (n) el.insertAdjacentHTML('afterbegin', ic(n));
    });
  }
  var CSS = '.ico{width:1em;height:1em;flex:0 0 auto;vertical-align:-.15em}' +
    '.kl .ico{width:15px;height:15px;margin-right:6px;color:var(--brand);vertical-align:-3px}' +
    '.kpi.hero .kl .ico,.kpi.dark .kl .ico{color:inherit}' +
    '.pt h2 .ico{width:17px;height:17px;margin-right:7px;color:var(--brand);vertical-align:-3px}' +
    '.tab b{display:inline-flex;align-items:center;gap:7px}.tab b .ico{width:17px;height:17px}.tab[aria-selected=true] b .ico{color:var(--brand)}' +
    '.bn .ico.it{width:16px;height:16px;margin-right:7px;color:var(--mute);vertical-align:-3px}.br.on .bn .ico.it{color:var(--brand)}' +
    '.site-foot h3{display:flex;align-items:center;gap:7px}.site-foot h3 .ico{width:15px;height:15px;color:#fff}' +
    '.site-foot .sos a{display:inline-flex;align-items:center;gap:6px}.site-foot .sos .ico{width:14px;height:14px}' +
    '.site-foot .wa span{display:inline-flex;align-items:center;gap:6px}.site-foot .wa .ico{width:14px;height:14px;color:#25D366}' +
    '.site-foot ul a{display:inline-flex;align-items:center;gap:6px}.site-foot ul .ico{width:14px;height:14px;opacity:.8}' +
    '#fMinta{display:inline-flex;align-items:center;gap:7px}#fMinta .ico{width:15px;height:15px}';
  function init() {
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    var TAB = { beranda: 'home', pemadaman: 'flame', penyelamatan: 'buoy', inspeksi: 'building', pemberdayaan: 'users', odod: 'door', sarana: 'truck', hydrant: 'droplet', sop: 'list', siaga: 'gauge' };
    document.querySelectorAll('.tab[data-m] b').forEach(function (b) {
      var n = TAB[b.parentNode.getAttribute('data-m')]; if (n && !b.querySelector('.ico')) b.insertAdjacentHTML('afterbegin', ic(n));
    });
    var mod = document.getElementById('mod');
    if (mod) { deco(mod); new MutationObserver(function () { deco(mod); }).observe(mod, { childList: true, subtree: true }); }
    var f = document.querySelector('.site-foot');
    if (f) {
      var H = { 'Call center': 'chat', 'Data': 'database', 'Tautan': 'link' };
      f.querySelectorAll('h3').forEach(function (h) { for (var k in H) if (h.textContent.indexOf(k) === 0) h.insertAdjacentHTML('afterbegin', ic(H[k])); });
      f.querySelectorAll('.wa span').forEach(function (s) { s.insertAdjacentHTML('afterbegin', ic('chat')); });
      f.querySelectorAll('.sos a').forEach(function (a) {
        var u = a.getAttribute('href') || ''; a.insertAdjacentHTML('afterbegin', ic(/instagram/.test(u) ? 'insta' : /facebook/.test(u) ? 'fb' : 'link'));
      });
      var mt = f.querySelector('#fMinta'); if (mt && !mt.querySelector('.ico')) mt.insertAdjacentHTML('afterbegin', ic('download'));
      f.querySelectorAll('ul a[data-go]').forEach(function (a) {
        var n = TAB[a.getAttribute('data-go')];
        if (n) a.insertAdjacentHTML('afterbegin', ic(n));
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
