/* 1-1 / 1-2 / 1-3 向けシミュレーション: ビット・基数変換・補数・数の輪・IEEE 754・シフト演算 */
(function () {
  const { head, toBin, cells, half } = Widgets.util;

  /* ---------- 1. ビットを押して10進数・16進数を作る ---------- */
  Widgets.register('bits', el => {
    const n = +(el.dataset.n || 8);
    let v = el.dataset.init ? parseInt(el.dataset.init, 2) : 11;
    el.innerHTML = head(el.dataset.title || 'ビットを押して重みの合計を確かめる') + `
      <div class="bits"></div>
      <div class="bits-sum"></div>
      <div class="w-row" style="justify-content:center">
        <button type="button" class="w-btn" data-a="clr">全部 0</button>
        <button type="button" class="w-btn" data-a="sample">例: 53</button>
        <button type="button" class="w-btn" data-a="all">全部 1</button>
      </div>`;
    const bitsEl = el.querySelector('.bits');
    const sum = el.querySelector('.bits-sum');
    function render() {
      let h = '';
      for (let i = n - 1; i >= 0; i--) {
        const on = (v >> i) & 1;
        h += `<button type="button" class="bit ${on ? 'on' : ''}" data-i="${i}">
          <span class="w">${2 ** i}</span><span class="v">${on}</span><span class="p">2<sup>${i}</sup></span>
        </button>`;
      }
      bitsEl.innerHTML = h;
      const parts = [];
      for (let i = n - 1; i >= 0; i--) if ((v >> i) & 1) parts.push(2 ** i);
      sum.innerHTML = parts.length
        ? `<span>${parts.join(' + ')} =</span> <b>${v}</b> <span class="muted">（16進: ${v.toString(16).toUpperCase().padStart(2, '0')}<sub>16</sub> / 8進: ${v.toString(8)}<sub>8</sub>）</span>`
        : '<span class="muted">ビットを押して 1 にすると、その桁の重みが加算されます（現在 0）</span>';
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('.bit');
      if (b) { v ^= 1 << +b.dataset.i; render(); return; }
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'all') v = 2 ** n - 1;
      else if (a.dataset.a === 'sample') v = 53;
      else v = 0;
      render();
    });
    render();
  });

  /* ---------- 2. ホーナー法（左から読んで ×2 + ビット） ---------- */
  Widgets.register('horner', el => {
    el.innerHTML = head(el.dataset.title || 'ホーナー法：左から「×2 して足す」') + `
      <div class="w-row">
        <label>2進数</label>
        <input class="w-in" value="${el.dataset.init || '110101'}">
        <button type="button" class="w-btn pri" data-a="step">${icon('step', 14)} 1ステップ</button>
        <button type="button" class="w-btn" data-a="all">最後まで</button>
        <button type="button" class="w-btn" data-a="reset">${icon('reset', 14)}</button>
      </div>
      <div class="w-scroll" style="height:210px"><table class="mul-t"><tbody></tbody></table></div>
      <div class="w-note"></div>`;
    const inp = el.querySelector('input'), tb = el.querySelector('tbody'), note = el.querySelector('.w-note');
    let i = 0, x = 0;
    const bits = () => half(inp.value).replace(/[^01]/g, '');
    function reset(runAll) {
      i = 0; x = 0;
      tb.innerHTML = '<tr><td>初期値</td><td></td><td>x = <b>0</b></td></tr>';
      note.textContent = '1ステップずつ、左端のビットから「x ← x × 2 + bit」で取り込みます。';
      if (runAll) { while (step()); }
    }
    function step() {
      const b = bits();
      if (!b) { note.textContent = '0 と 1 だけで入力してください。'; return false; }
      if (i >= b.length) return false;
      const bit = +b[i];
      const nx = x * 2 + bit;
      tb.insertAdjacentHTML('beforeend', `<tr><td>${i + 1}桁目 <b class="ip">${bit}</b></td><td>${x} × 2 + ${bit}</td><td>→ x = <b>${nx}</b></td></tr>`);
      x = nx; i++;
      note.innerHTML = i === b.length
        ? `完了：(${b})<sub>2</sub> = <b class="blue">${x}</b><sub>10</sub>（ループ回数 ${b.length} 回）`
        : `${i}桁目まで反映済み（次へ進むには「1ステップ」）`;
      return i < b.length;
    }
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'step') step();
      if (a.dataset.a === 'all') { while (step()); }
      if (a.dataset.a === 'reset') reset(false);
    });
    inp.addEventListener('input', () => reset(false));
    reset(true);
  });

  /* ---------- 3. すだれ算（10進 → 2/8/16進） ---------- */
  Widgets.register('div', el => {
    let base = +(el.dataset.base || 2);
    el.innerHTML = head(el.dataset.title || 'すだれ算：基数で割り続け、あまりを下から読む') + `
      <div class="w-row">
        <label>10進整数</label>
        <input class="w-in" style="width:100px" value="${el.dataset.init || '53'}" inputmode="numeric">
        <button type="button" class="w-btn" data-b="2">2進</button>
        <button type="button" class="w-btn" data-b="8">8進</button>
        <button type="button" class="w-btn" data-b="16">16進</button>
        <button type="button" class="w-btn pri" data-a="step">${icon('step', 14)} 1回割る</button>
        <button type="button" class="w-btn" data-a="all">最後まで</button>
        <button type="button" class="w-btn" data-a="reset">${icon('reset', 14)}</button>
      </div>
      <div class="w-scroll" style="height:260px">
        <div class="ladder-wrap"><table class="ladder"><tbody></tbody></table><div class="up-arrow"><span>下から</span><div class="shaft"></div></div></div>
      </div>
      <div class="w-note"></div>`;
    const inp = el.querySelector('input'), tb = el.querySelector('tbody'), note = el.querySelector('.w-note'), arrow = el.querySelector('.up-arrow');
    let n = 0, rems = [], done = false;
    function syncBaseBtns() {
      el.querySelectorAll('[data-b]').forEach(b => b.classList.toggle('on', +b.dataset.b === base));
    }
    function reset(runAll) {
      syncBaseBtns();
      n = parseInt(half(inp.value), 10);
      rems = []; done = false;
      arrow.classList.remove('show');
      if (!(n >= 1 && n <= 1e7)) { tb.innerHTML = ''; note.textContent = '1 〜 10000000 の整数を入れてください。'; return; }
      tb.innerHTML = `<tr><td class="dv">${base} )</td><td class="nm">${n}</td><td class="rm"></td></tr>`;
      note.textContent = '「1回割る」を押すと、商を下に、あまりを右に記録します。';
      if (runAll) { while (step()); }
    }
    function step() {
      if (done || !(n >= 1)) return false;
      const q = Math.floor(n / base), r = n % base;
      rems.push(r);
      const last = q === 0;
      const rStr = r.toString(base).toUpperCase();
      tb.insertAdjacentHTML('beforeend', `<tr class="${last ? 'last' : ''}"><td class="dv">${last ? '' : base + ' )'}</td><td class="nm">${q}</td><td class="rm">… ${rStr}</td></tr>`);
      n = q;
      if (last) {
        done = true;
        arrow.classList.add('show');
        const res = rems.slice().reverse().map(d => d.toString(base).toUpperCase()).join('');
        note.innerHTML = `商が 0 で終了。あまりを下から読むと <b class="blue">(${res})<sub>${base}</sub></b>`;
      } else {
        note.textContent = `${q * base + r} ÷ ${base} = ${q} あまり ${rStr}`;
      }
      return !last;
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-b]');
      if (b) { base = +b.dataset.b; reset(true); return; }
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'step') step();
      if (a.dataset.a === 'all') { while (step()); }
      if (a.dataset.a === 'reset') reset(false);
    });
    inp.addEventListener('change', () => reset(true));
    reset(true);
  });

  /* ---------- 4. 小数の ×2 変換と循環検出 ---------- */
  Widgets.register('mul', el => {
    el.innerHTML = head(el.dataset.title || '10進小数 → 2進小数（×2 の整数部分を上から読む）') + `
      <div class="w-row">
        <label>10進小数</label>
        <input class="w-in" style="width:100px" value="${el.dataset.init || '0.625'}">
        <button type="button" class="w-btn pri" data-a="step">${icon('step', 14)} 1回掛ける</button>
        <button type="button" class="w-btn" data-a="all">最後まで</button>
        <button type="button" class="w-btn" data-a="reset">${icon('reset', 14)}</button>
      </div>
      <div class="w-row">
        <span class="muted" style="font-size:12.5px">例を試す：</span>
        ${['0.5', '0.375', '0.625', '0.1', '0.2', '0.3'].map(v => `<button type="button" class="w-btn" data-v="${v}">${v}</button>`).join('')}
      </div>
      <div class="w-scroll" style="height:230px"><table class="mul-t"><tbody></tbody></table></div>
      <div class="w-note tall"></div>`;
    const inp = el.querySelector('input'), tb = el.querySelector('tbody'), note = el.querySelector('.w-note');
    let num, den, k, bits, seen, done;
    const fmt = (ip, f) => { const s = String(f).padStart(k, '0').replace(/0+$/, ''); return ip + (s ? '.' + s : ''); };
    function reset(runAll) {
      const m = half(inp.value).trim().match(/^0?\.(\d{1,8})$/);
      tb.innerHTML = ''; done = false; bits = []; seen = new Map();
      if (!m) { num = null; note.textContent = '0.〜 の形で入力してください（小数点以下8桁まで）。'; return; }
      k = m[1].length; den = 10 ** k; num = parseInt(m[1], 10);
      if (num === 0) { num = null; note.textContent = '0 より大きい小数を入れてください。'; return; }
      seen.set(num, 0);
      note.textContent = '「1回掛ける」で ×2 した整数部分（赤）を取り出します。';
      if (runAll) { while (step()); }
    }
    function step() {
      if (num == null || done) return false;
      const v = num * 2, ip = v >= den ? 1 : 0, f = v - ip * den;
      tb.insertAdjacentHTML('beforeend', `<tr data-i="${bits.length}"><td>${fmt(0, num)} × 2</td><td>=</td><td>${fmt(ip, f)}</td><td>→</td><td class="ip">${ip}</td></tr>`);
      bits.push(ip);
      num = f;
      if (f === 0) {
        done = true;
        note.innerHTML = `小数部が 0 で終了。上から読んで <b class="blue">(0.${bits.join('')})<sub>2</sub></b> <span class="green">（有限桁で正確に表現可能）</span>`;
      } else if (seen.has(f)) {
        done = true;
        const s = seen.get(f);
        tb.querySelectorAll('tr').forEach(tr => { if (+tr.dataset.i >= s) tr.classList.add('loop'); });
        note.innerHTML = `小数部 ${fmt(0, f)} が再出現 → ここから無限に循環（黄色の行）。<br><span class="mono">(0.${bits.slice(0, s).join('')}<span class="rep">${bits.slice(s).join('')}</span>…)<sub>2</sub></span> <span class="red">（有限桁では丸め誤差が発生）</span>`;
      } else if (bits.length >= 24) {
        done = true; note.textContent = '24 ビットで打ち切りました。';
      } else {
        seen.set(f, bits.length);
        note.textContent = `現在まで：0.${bits.join('')}…`;
      }
      return !done;
    }
    el.addEventListener('click', e => {
      const v = e.target.closest('[data-v]');
      if (v) { inp.value = v.dataset.v; reset(true); return; }
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'step') step();
      if (a.dataset.a === 'all') { while (step()); }
      if (a.dataset.a === 'reset') reset(false);
    });
    inp.addEventListener('change', () => reset(true));
    reset(true);
  });

  /* ---------- 5. 3ビット/4ビット区切り（8進・16進） ---------- */
  Widgets.register('group', el => {
    const COLORS = ['#1e40af', '#b91c1c', '#157347', '#6d28d9', '#b45309', '#0f766e'];
    let size = 4;
    el.innerHTML = head(el.dataset.title || '小数点から左右に区切って 8進・16進へ変換') + `
      <div class="w-row">
        <label>2進数</label>
        <input class="w-in" style="width:180px" value="${el.dataset.init || '1101011.101'}">
        <button type="button" class="w-btn" data-s="3">3ビットずつ → 8進</button>
        <button type="button" class="w-btn" data-s="4">4ビットずつ → 16進</button>
      </div>
      <div class="grp"></div>
      <div class="w-note"></div>`;
    const inp = el.querySelector('input'), out = el.querySelector('.grp'), note = el.querySelector('.w-note');
    function render() {
      el.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('pri', +b.dataset.s === size));
      const s = half(inp.value).trim();
      if (!/^[01]+(\.[01]+)?$/.test(s)) { out.innerHTML = ''; note.textContent = '0 と 1（と小数点）で入力してください。'; return; }
      const [ip, fp = ''] = s.split('.');
      const padL = (size - ip.length % size) % size;
      const padR = fp ? (size - fp.length % size) % size : 0;
      const I = '0'.repeat(padL) + ip;
      const F = fp + '0'.repeat(padR);
      let h = '', res = '', c = 0;
      const group = (str, start, padFrom, padTo) => {
        const d = parseInt(str, 2).toString(16).toUpperCase();
        const bitsHtml = str.split('').map((b, j) => (start + j >= padFrom && start + j < padTo ? `<span class="pad">${b}</span>` : b)).join('');
        const col = COLORS[c++ % COLORS.length];
        h += `<div class="g"><span class="gb" style="border-color:${col}">${bitsHtml}</span><span class="gv" style="color:${col}">${d}</span></div>`;
        return d;
      };
      for (let i = 0; i < I.length; i += size) res += group(I.slice(i, i + size), i, 0, padL);
      if (F) {
        h += '<span class="dot">.</span>'; res += '.';
        for (let i = 0; i < F.length; i += size) res += group(F.slice(i, i + size), i, fp.length, F.length);
      }
      out.innerHTML = h;
      note.innerHTML = `(${s})<sub>2</sub> = <b class="blue">(${res})<sub>${size === 3 ? 8 : 16}</sub></b>` +
        (padL || padR ? ' <span class="muted">（薄い 0 は桁揃えの補完：整数部は左端、小数部は右端）</span>' : '');
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { size = +b.dataset.s; render(); } });
    inp.addEventListener('input', render);
    render();
  });

  /* ---------- 6. 2の補数を作る（反転して +1） ---------- */
  Widgets.register('comp', el => {
    el.innerHTML = head(el.dataset.title || '8ビット2の補数の生成手順') + `
      <div class="w-row">
        <label>10進整数（-128〜127）</label>
        <input class="w-in" style="width:90px" value="${el.dataset.init || '-20'}">
        <button type="button" class="w-btn pri" data-a="step">${icon('step', 14)} 1ステップ</button>
        <button type="button" class="w-btn" data-a="all">最後まで</button>
        <button type="button" class="w-btn" data-a="reset">${icon('reset', 14)}</button>
      </div>
      <div class="w-scroll" style="height:210px"><div class="comp-steps"></div></div>
      <div class="w-note"></div>`;
    const inp = el.querySelector('input'), box = el.querySelector('.comp-steps'), note = el.querySelector('.w-note');
    let x, plan, i;
    const row = (lbl, bits, val, cls) => `<div class="lbl">${lbl}</div><div class="reg">${cells(bits, j => (j === 0 ? 'sign ' : '') + (cls || ''))}</div><div class="val">${val}</div>`;
    function reset(runAll) {
      x = parseInt(half(inp.value), 10);
      box.innerHTML = ''; i = 0;
      if (!(x >= -128 && x <= 127)) { plan = []; note.textContent = '-128 〜 127 の整数を入れてください。'; return; }
      if (x >= 0) {
        plan = [() => row('そのまま2進数', toBin(x, 8), `= +${x}`)];
        note.textContent = '0 以上は通常の2進表現のまま（先頭符号ビットは 0）。';
      } else {
        const a = -x;
        const b = toBin(a, 8), inv = toBin(~a & 255, 8), tc = toBin(x & 255, 8);
        plan = a === 128
          ? [() => row('−128（最小値）', '10000000', '先頭ビットの重み −128 のみが立つ特別な値')]
          : [
              () => row(`① 絶対値 ${a}`, b, `= ${a}`),
              () => row('② 全ビット反転', inv, '1の補数', 'flip'),
              () => row('③ +1 する', tc, `= ${x}（2の補数）`),
              () => `<div class="lbl">検算</div><div class="val" style="grid-column:2/4">−128 + ${(x & 127)} = <b class="blue">${x}</b></div>`,
            ];
        note.textContent = '負数は「絶対値の2進数 → ビット反転（1の補数）→ +1」で求めます。';
      }
      if (runAll) { while (step()); }
    }
    function step() {
      if (i >= plan.length) return false;
      box.insertAdjacentHTML('beforeend', plan[i++]());
      return i < plan.length;
    }
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'step') step();
      if (a.dataset.a === 'all') { while (step()); }
      if (a.dataset.a === 'reset') reset(false);
    });
    inp.addEventListener('change', () => reset(true));
    reset(true);
  });

  /* ---------- 7. 4ビット数の輪（オーバーフローの仕組み） ---------- */
  Widgets.register('wheel', el => {
    const cx = 230, cy = 205, R = 144;
    const ang = i => (-90 + i * 22.5) * Math.PI / 180;
    const b = ang(7.5);
    let svg = `<svg class="wheel" viewBox="0 0 460 440">
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--border-strong)" stroke-width="2"/>
      <line x1="${cx + 90 * Math.cos(b)}" y1="${cy + 90 * Math.sin(b)}" x2="${cx + 195 * Math.cos(b)}" y2="${cy + 195 * Math.sin(b)}" stroke="var(--red)" stroke-width="2.5" stroke-dasharray="6 4"/>
      <text x="${cx}" y="428" fill="var(--red)" font-size="12.5" text-anchor="middle">赤点線（+7 と −8 の境目）をまたぐと符号付きではあふれ（オーバーフロー）</text>`;
    for (let i = 0; i < 16; i++) {
      const a = ang(i), x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const s = i < 8 ? i : i - 16;
      const col = i < 8 ? 'var(--primary)' : 'var(--red)';
      const ox = cx + (R + 36) * Math.cos(a), oy = cy + (R + 36) * Math.sin(a);
      const ix = cx + (R - 38) * Math.cos(a), iy = cy + (R - 38) * Math.sin(a);
      svg += `<g class="seg" data-i="${i}">
        <circle cx="${x}" cy="${y}" r="20" fill="var(--surface)" stroke="${col}" stroke-width="2"/>
        <text x="${x}" y="${y + 4}" font-size="12" text-anchor="middle" fill="var(--ink)">${toBin(i, 4)}</text>
        <text x="${ox}" y="${oy + 4}" font-size="13" text-anchor="middle" fill="var(--muted)">${i}</text>
        <text x="${ix}" y="${iy + 5}" font-size="14.5" font-weight="700" text-anchor="middle" fill="${col}">${s}</text>
      </g>`;
    }
    svg += `<text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="12.5" fill="var(--muted)">外側：符号なし (0〜15)</text>
      <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="12.5" fill="var(--muted)">内側：2の補数 (−8〜+7)</text></svg>`;
    el.innerHTML = head(el.dataset.title || '4ビット数の輪（時計回りに +1）') +
      `<div class="wheel-wrap">${svg}</div><div class="w-note" style="text-align:center">例：<b>1100</b> は符号なし 12、2の補数では <b class="red">−4</b>（+4 の 0100 と足すと 1 0000 → 下位4bitは 0）。任意の数をクリックして確認できます。</div>`;
    const note = el.querySelector('.w-note');
    el.addEventListener('click', e => {
      const g = e.target.closest('.seg');
      if (!g) return;
      const i = +g.dataset.i, s = i < 8 ? i : i - 16;
      note.innerHTML = `<b class="mono">${toBin(i, 4)}</b>：符号なしなら <b>${i}</b>、2の補数なら <b class="${s < 0 ? 'red' : 'blue'}">${s}</b>` +
        (s < 0 ? `（${i} − 16 = ${s}。${-s} の <span class="mono">${toBin(-s, 4)}</span> と足すと桁あふれして 0000）` : '');
    });
  });

  /* ---------- 8. IEEE 754 単精度（32ビット）浮動小数点ビジュアライザ（新規） ---------- */
  Widgets.register('ieee754', el => {
    const dv = new DataView(new ArrayBuffer(4));
    let bitsUint = 0;

    function floatToUint(val) {
      dv.setFloat32(0, val, false);
      return dv.getUint32(0, false);
    }
    function uintToFloat(u) {
      dv.setUint32(0, u >>> 0, false);
      return dv.getFloat32(0, false);
    }

    let initVal = -6.75;
    if (el.dataset.init) {
      try {
        const parsed = JSON.parse(el.dataset.init);
        if (typeof parsed === 'number') initVal = parsed;
        else if (parsed && typeof parsed.value === 'number') initVal = parsed.value;
      } catch (e) {
        const f = parseFloat(el.dataset.init);
        if (!Number.isNaN(f)) initVal = f;
      }
    }
    bitsUint = floatToUint(initVal);

    el.innerHTML = head(el.dataset.title || 'IEEE 754 単精度（32ビット）浮動小数点シミュレータ') + `
      <div class="w-row">
        <label>10進数入力</label>
        <input class="w-in" style="width:120px" value="${initVal}">
        <button type="button" class="w-btn pri" data-a="apply">変換</button>
        <span class="muted" style="font-size:12.5px">例：</span>
        ${['-6.75', '0.1', '1.5', '0.0', '255'].map(v => `<button type="button" class="w-btn" data-p="${v}">${v}</button>`).join('')}
      </div>
      <div class="ieee-groups">
        <div class="ieee-part s"><div class="ieee-part-t"><span>符号 S (1bit)</span><span class="st-s"></span></div><div class="ieee-bits" data-g="s"></div></div>
        <div class="ieee-part e"><div class="ieee-part-t"><span>指数部 E (8bit / バイアス127)</span><span class="st-e"></span></div><div class="ieee-bits" data-g="e"></div></div>
        <div class="ieee-part m"><div class="ieee-part-t"><span>仮数部 M (23bit / ケチ表現)</span><span class="st-m"></span></div><div class="ieee-bits" data-g="m"></div></div>
      </div>
      <div class="ieee-readout"></div>
      <div class="w-note"></div>`;

    const inp = el.querySelector('input');
    const gS = el.querySelector('[data-g="s"]');
    const gE = el.querySelector('[data-g="e"]');
    const gM = el.querySelector('[data-g="m"]');
    const stS = el.querySelector('.st-s');
    const stE = el.querySelector('.st-e');
    const stM = el.querySelector('.st-m');
    const readout = el.querySelector('.ieee-readout');
    const note = el.querySelector('.w-note');
    let sourceInput = initVal;

    function render() {
      const bin = (bitsUint >>> 0).toString(2).padStart(32, '0');
      const S = (bitsUint >>> 31) & 1;
      const E = (bitsUint >>> 23) & 0xff;
      const M = bitsUint & 0x7fffff;

      const makeBtns = (start, len) => {
        let out = '';
        for (let i = start; i < start + len; i++) {
          const b = bin[i];
          const bitPos = 31 - i;
          out += `<button type="button" class="ibit ${b === '1' ? 'on' : ''}" data-pos="${bitPos}" title="bit ${bitPos}">${b}</button>`;
        }
        return out;
      };
      gS.innerHTML = makeBtns(0, 1);
      gE.innerHTML = makeBtns(1, 8);
      gM.innerHTML = makeBtns(9, 23);

      stS.textContent = S ? '− (負)' : '+ (正)';
      stE.textContent = `E = ${E} (実指数 ${E - 127})`;
      stM.textContent = `M = ${M}`;

      const fVal = uintToFloat(bitsUint);
      const hex = (bitsUint >>> 0).toString(16).toUpperCase().padStart(8, '0');
      let kind = '正規化数';
      let formulaStr = '';
      if (E === 0 && M === 0) {
        kind = S ? '−0（ゼロ）' : '+0（ゼロ）';
        formulaStr = S ? '−0.0' : '+0.0';
      } else if (E === 0) {
        kind = '非正規化数（アンダーフロー領域）';
        formulaStr = `(${S ? '−1' : '+1'}) × 0.${bin.slice(9, 17)}…₂ × 2⁻¹²⁶`;
      } else if (E === 255 && M === 0) {
        kind = S ? '−∞（負の無限大）' : '+∞（正の無限大）';
        formulaStr = kind;
      } else if (E === 255) {
        kind = 'NaN（非数）';
        formulaStr = 'NaN';
      } else {
        const mTrim = bin.slice(9).replace(/0+$/, '') || '0';
        formulaStr = `(${S ? '−1' : '+1'}) × (1.${mTrim})₂ × 2^(${E}−127 = ${E - 127})`;
      }

      const exactDec = Number.isFinite(fVal) ? fVal.toPrecision(9).replace(/\.?0+$/, '') : String(fVal);
      let errText = '各ビットをクリックして直接反転できます。';
      if (sourceInput !== null && Number.isFinite(sourceInput) && Number.isFinite(fVal)) {
        const diff = Math.abs(fVal - sourceInput);
        if (diff === 0) {
          errText = `入力値 ${sourceInput} は単精度浮動小数点数で<b class="green">誤差なく正確に表現</b>されています。`;
        } else {
          errText = `入力値 ${sourceInput} に対し、32ビット格納値は <b>${fVal.toPrecision(10)}</b> → <span class="red">丸め誤差 ≈ ${diff.toExponential(2)}</span> が生じています。`;
        }
      }

      readout.innerHTML = `
        <div class="ieee-metric"><span class="mk">分類 / 16進表現</span><span class="mv">${kind}（0x${hex}）</span></div>
        <div class="ieee-metric"><span class="mk">正規化表現</span><span class="mv">${formulaStr}</span></div>
        <div class="ieee-metric"><span class="mk">10進実数値</span><span class="mv">${exactDec}</span></div>`;
      note.innerHTML = errText;
    }

    function applyInput() {
      const v = parseFloat(half(inp.value).trim());
      if (Number.isNaN(v)) { note.textContent = '有効な実数を入力してください（例: -6.75, 0.1）。'; return; }
      sourceInput = v;
      bitsUint = floatToUint(v);
      render();
    }

    el.addEventListener('click', e => {
      const ib = e.target.closest('.ibit');
      if (ib) {
        const pos = +ib.dataset.pos;
        bitsUint = (bitsUint ^ (1 << pos)) >>> 0;
        sourceInput = null;
        const fv = uintToFloat(bitsUint);
        inp.value = Number.isFinite(fv) ? Number(fv.toPrecision(7)) : String(fv);
        render();
        return;
      }
      const p = e.target.closest('[data-p]');
      if (p) { inp.value = p.dataset.p; applyInput(); return; }
      const a = e.target.closest('[data-a="apply"]');
      if (a) applyInput();
    });
    inp.addEventListener('change', applyInput);
    render();
  });

  /* ---------- 9. シフト演算＆定数倍シミュレータ ---------- */
  Widgets.register('shift', el => {
    el.innerHTML = head(el.dataset.title || '8ビット論理シフト／算術シフト') + `
      <div class="w-row">
        <label>10進数（-128〜255）</label>
        <input class="w-in" style="width:90px" value="${el.dataset.init || '-16'}">
        <button type="button" class="w-btn" data-a="set">セット</button>
        <button type="button" class="w-btn" data-v="20">例: 20</button>
        <button type="button" class="w-btn" data-v="-16">例: −16</button>
        <button type="button" class="w-btn" data-v="100">例: 100(あふれ確認)</button>
      </div>
      <div class="w-row" style="justify-content:center">
        <button type="button" class="w-btn pri" data-a="ll">« 論理 左</button>
        <button type="button" class="w-btn pri" data-a="lr">論理 右 »</button>
        <button type="button" class="w-btn" data-a="al" style="border-color:var(--red);color:var(--red)">« 算術 左</button>
        <button type="button" class="w-btn" data-a="ar" style="border-color:var(--red);color:var(--red)">算術 右 »</button>
      </div>
      <div class="reg"></div>
      <div class="reg-lbl">${[7, 6, 5, 4, 3, 2, 1, 0].map(i => `<span>${i === 7 ? '符号' : 'b' + i}</span>`).join('')}</div>
      <div class="w-row" style="justify-content:center;font-family:var(--mono);font-size:14.5px"><span class="vals"></span></div>
      <div class="w-note"></div>`;
    const inp = el.querySelector('input'), reg = el.querySelector('.reg'), vals = el.querySelector('.vals'), note = el.querySelector('.w-note');
    let v = 0, busy = false;
    function render(newIdx) {
      const b = toBin(v, 8);
      reg.innerHTML = cells(b, j => (j === 0 ? 'sign ' : '') + (j === newIdx ? 'new' : ''));
      const s = v >= 128 ? v - 256 : v;
      vals.innerHTML = `符号なし：<b>${v}</b>　／　2の補数（符号付き）：<b class="${s < 0 ? 'red' : 'blue'}">${s}</b>`;
    }
    function set() {
      const x = parseInt(half(inp.value), 10);
      if (!(x >= -128 && x <= 255)) { note.textContent = '-128 〜 255 の整数を入れてください。'; return; }
      v = x & 255;
      note.textContent = '負数（例: −16）で「論理 右」と「算術 右」を押して、左端に入るビットの違いを比べてみてください。';
      render();
    }
    function shift(kind) {
      if (busy) return;
      busy = true;
      const old = toBin(v, 8);
      const sign = old[0];
      const els = reg.querySelectorAll('.cell');
      const step = els.length > 1 ? els[1].offsetLeft - els[0].offsetLeft : 46;
      const left = kind[1] === 'l';
      const arith = kind[0] === 'a';
      let nv, lost, lostIdx, newIdx, msg;
      if (!arith) {
        lostIdx = left ? 0 : 7;
        lost = old[lostIdx];
        nv = left ? (old.slice(1) + '0') : ('0' + old.slice(0, 7));
        newIdx = left ? 7 : 0;
        msg = left ? '論理左シフト：全ビットを左へ移動し、右端に 0 を補う（符号なし ×2）。' : '論理右シフト：全ビットを右へ移動し、左端に 0 を補う（符号なし ÷2）。';
        els.forEach(c => { c.style.transform = `translateX(${left ? -step : step}px)`; });
      } else {
        lostIdx = left ? 1 : 7;
        lost = old[lostIdx];
        nv = left ? (sign + old.slice(2) + '0') : (sign + sign + old.slice(1, 7));
        newIdx = left ? 7 : 1;
        msg = left ? '算術左シフト：符号ビットを保ったまま左へ移動（符号付き ×2）。' : '算術右シフト：符号ビットを保ち、空いた上位に<b>符号ビットと同じ値</b>を補う（符号付き ÷2）。';
        els.forEach((c, j) => { if (j > 0) c.style.transform = `translateX(${left ? -step : step}px)`; });
      }
      els[lostIdx].style.opacity = '0';
      const d = document.createElement('div');
      d.className = 'drop';
      d.textContent = lost;
      d.style.left = (els[lostIdx].offsetLeft + 14) + 'px';
      d.style.top = els[lostIdx].offsetTop + 'px';
      reg.appendChild(d);
      if (!arith && left && lost === '1') msg += '<br><span class="red">最上位の 1 があふれ、符号なし表現範囲（0〜255）を超えました。</span>';
      if (!arith && !left && lost === '1') msg += '<br><span class="muted">最下位の 1 は切り捨てられます（あまり破棄）。</span>';
      if (arith && left && lost !== sign) msg += '<br><span class="red">符号ビットと異なる値がはみ出したためオーバーフロー（正しい2倍になりません）。</span>';
      if (arith && !left && lost === '1') msg += '<br><span class="muted">最下位の 1 が捨てられ、−∞ 方向へ切り捨てられます（例: −3 → −2）。</span>';
      setTimeout(() => { v = parseInt(nv, 2); render(newIdx); note.innerHTML = msg; busy = false; }, 360);
    }
    el.addEventListener('click', e => {
      const vb = e.target.closest('[data-v]');
      if (vb) { inp.value = vb.dataset.v; set(); return; }
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'set') set(); else shift(a.dataset.a);
    });
    inp.addEventListener('change', set);
    set();
  });
})();
