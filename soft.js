// Tema uji soft gradient: animasi angka dan grafik. Dipakai hanya di tema-soft.html.
(function () {
  document.documentElement.classList.add('soft');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce) return;
  // grafik tumbuh lebih halus
  if (window.Chart) {
    var C = window.Chart;
    window.Chart = class extends C {
      constructor(el, cfg) {
        if (cfg && cfg.options) cfg.options.animation = { duration: 650, easing: 'easeOutQuart' };
        super(el, cfg);
      }
    };
  }
  // angka di kartu menghitung naik
  var RE = /\d{1,3}(?:\.\d{3})+(?:,\d+)?|\d+(?:,\d+)?/;
  function countUp(el) {
    if (el.dataset.cu || el.childElementCount) return;
    var txt = el.textContent, m = txt.match(RE);
    if (!m) return;
    el.dataset.cu = '1';
    var tok = m[0], dec = (tok.split(',')[1] || '').length, val = parseFloat(tok.replace(/\./g, '').replace(',', '.'));
    if (!isFinite(val) || val === 0) return;
    var pre = txt.slice(0, m.index), post = txt.slice(m.index + tok.length), t0 = performance.now(), D = 650;
    var fmt = function (v) { return v.toLocaleString('id-ID', { minimumFractionDigits: dec, maximumFractionDigits: dec }); };
    (function step(now) {
      var p = Math.min(1, (now - t0) / D), e = 1 - Math.pow(1 - p, 3);
      el.textContent = pre + (p < 1 ? fmt(val * e) : tok) + post;
      if (p < 1) requestAnimationFrame(step);
    })(t0);
  }
  function scan(root) { root.querySelectorAll('.kv:not(.t)').forEach(countUp); }
  function init() {
    var mod = document.getElementById('mod'); if (!mod) return;
    scan(mod); new MutationObserver(function () { scan(mod); }).observe(mod, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
