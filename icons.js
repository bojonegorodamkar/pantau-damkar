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
    clock: '<circle cx="12" cy="12" r="10"/><path d="M12 6v6l4 2"/>'
  };
  function ic(n, cls) {
    return '<svg class="ico ' + (cls || '') + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (P[n] || '') + '</svg>';
  }
  window.PANTAU_ICON = ic;
  // urutan penting: aturan yang lebih khusus di atas
  var RULES = [
    [/respontime:\s*tidak/i, 'timerOff'], [/respontime/i, 'timer'], [/kerugian/i, 'wallet'], [/korban/i, 'heart'],
    [/kecamatan terbanyak/i, 'pin'], [/^kecamatan/i, 'map'], [/rata-rata per hari/i, 'calendar'], [/per bulan/i, 'chart'],
    [/sebaran/i, 'pie'], [/^daftar/i, 'list'], [/tidak sesuai/i, 'x'], [/^sesuai/i, 'check'], [/laki/i, 'male'], [/perempuan/i, 'female'],
    [/peserta|kelompok/i, 'users'], [/penyebab|objek|jenis|giat/i, 'tag'], [/inspeksi|bangunan/i, 'building'], [/total/i, 'activity']
  ];
  function pick(t) { for (var i = 0; i < RULES.length; i++) if (RULES[i][0].test(t)) return RULES[i][1]; return null; }
  function deco(root) {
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
    '.site-foot h3{display:flex;align-items:center;gap:7px}.site-foot h3 .ico{width:15px;height:15px;color:#fff}' +
    '.site-foot .sos a{display:inline-flex;align-items:center;gap:6px}.site-foot .sos .ico{width:14px;height:14px}' +
    '.site-foot .wa span{display:inline-flex;align-items:center;gap:6px}.site-foot .wa .ico{width:14px;height:14px;color:#25D366}' +
    '.site-foot ul a{display:inline-flex;align-items:center;gap:6px}.site-foot ul .ico{width:14px;height:14px;opacity:.8}';
  function init() {
    var s = document.createElement('style'); s.textContent = CSS; document.head.appendChild(s);
    var TAB = { pemadaman: 'flame', penyelamatan: 'buoy', inspeksi: 'building', pemberdayaan: 'users' };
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
      f.querySelectorAll('ul a[data-go]').forEach(function (a) {
        var n = { pemadaman: 'flame', penyelamatan: 'buoy', inspeksi: 'building', pemberdayaan: 'users' }[a.getAttribute('data-go')];
        if (n) a.insertAdjacentHTML('afterbegin', ic(n));
      });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
