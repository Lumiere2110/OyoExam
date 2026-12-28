/* インタラクティブシミュレーション共通レジストリ */
(function () {
  const registry = {};

  function head(title) {
    return `<span class="widget-t">シミュレーション｜${title}</span>`;
  }
  function toBin(n, w) {
    return (n >>> 0).toString(2).padStart(w, '0').slice(-w);
  }
  function cells(bits, clsFn) {
    return bits.split('').map((b, i) =>
      `<div class="cell ${b === '1' ? 'one' : ''} ${clsFn ? clsFn(i) : ''}">${b}</div>`
    ).join('');
  }
  function half(s) {
    return String(s || '').replace(/[０-９．－]/g, c => ({ '．': '.', '－': '-' }[c] || String.fromCharCode(c.charCodeAt(0) - 0xFEE0)));
  }

  window.Widgets = {
    util: { head, toBin, cells, half },
    register(name, factory) {
      registry[name] = factory;
    },
    has(name) {
      return Boolean(registry[name]);
    },
    list() {
      return Object.keys(registry);
    },
    init(root) {
      root.querySelectorAll('[data-widget]').forEach(el => {
        if (el.dataset.ready) return;
        el.dataset.ready = '1';
        el.classList.add('widget');
        const fn = registry[el.dataset.widget];
        if (fn) {
          fn(el);
        } else {
          el.textContent = `（シミュレーション準備中: ${el.dataset.widget}）`;
        }
        el.addEventListener('click', () => requestAnimationFrame(() => {
          el.querySelectorAll('.w-scroll').forEach(b => { b.scrollTop = b.scrollHeight; });
        }));
      });
    },
  };
})();
