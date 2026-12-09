/* 動くモデル（ページの中の <div data-widget="名前"> を動くしかけにする） */
(function () {
  const W = {};
  const head = t => `<span class="widget-t">動くモデル｜${t}</span>`;
  const toBin = (n, w) => (n >>> 0).toString(2).padStart(w, '0').slice(-w);
  const cells = (bits, cls) => bits.split('').map((b, i) => `<div class="cell ${b === '1' ? 'one' : ''} ${cls ? cls(i) : ''}">${b}</div>`).join('');
  const half = s => s.replace(/[０-９．－]/g, c => ({ '．': '.', '－': '-' }[c] || String.fromCharCode(c.charCodeAt(0) - 0xFEE0)));

  /* ---------- ビットを押して 10 進数を作る ---------- */
  W.bits = el => {
    const n = +(el.dataset.n || 8);
    let v = el.dataset.init ? parseInt(el.dataset.init, 2) : 0;
    el.innerHTML = head(el.dataset.title || 'ビットを押して 0 と 1 を切り替える') + `
      <div class="bits"></div><div class="bits-sum"></div>
      <div class="w-row" style="justify-content:center"><button class="w-btn" data-a="clr">全部 0</button><button class="w-btn" data-a="all">全部 1</button></div>`;
    const bitsEl = el.querySelector('.bits'), sum = el.querySelector('.bits-sum');
    function render() {
      let h = '';
      for (let i = n - 1; i >= 0; i--) {
        const on = (v >> i) & 1;
        h += `<button class="bit ${on ? 'on' : ''}" data-i="${i}"><span class="w">${2 ** i}</span><span class="v">${on}</span><span class="p">2<sup>${i}</sup></span></button>`;
      }
      bitsEl.innerHTML = h;
      const parts = [];
      for (let i = n - 1; i >= 0; i--) if ((v >> i) & 1) parts.push(2 ** i);
      sum.innerHTML = parts.length
        ? `${parts.join(' + ')} = <b>${v}</b>　<span class="muted">（16進 ${v.toString(16).toUpperCase()}）</span>`
        : '<span class="muted">どれかのビットを押してください（全部 0 なら 0）</span>';
    }
    el.addEventListener('click', e => {
      const b = e.target.closest('.bit');
      if (b) { v ^= 1 << +b.dataset.i; render(); return; }
      const a = e.target.closest('[data-a]');
      if (a) { v = a.dataset.a === 'all' ? 2 ** n - 1 : 0; render(); }
    });
    render();
  };

  /* ---------- ホーナー法（2 進 → 10 進を左から） ---------- */
  W.horner = el => {
    el.innerHTML = head('左から読んで「×2 して足す」') + `
      <div class="w-row"><label>2進数</label><input class="w-in" value="${el.dataset.init || '1011'}">
        <button class="w-btn pri" data-a="step">${icon('step', 14)} 1ステップ</button><button class="w-btn" data-a="all">最後まで</button><button class="w-btn" data-a="reset">${icon('reset', 14)}</button></div>
      <div class="w-scroll" style="height:220px"><table class="mul-t"><tbody></tbody></table></div><div class="w-note"></div>`;
    const inp = el.querySelector('input'), tb = el.querySelector('tbody'), note = el.querySelector('.w-note');
    let i = 0, x = 0;
    const bits = () => half(inp.value).replace(/[^01]/g, '');
    function reset() { i = 0; x = 0; tb.innerHTML = '<tr><td>はじめ</td><td></td><td>x = <b>0</b></td></tr>'; note.textContent = '1ステップずつ、左のビットから取り込みます。'; }
    function step() {
      const b = bits();
      if (!b) { note.textContent = '0 と 1 だけで入力してください。'; return false; }
      if (i >= b.length) return false;
      const bit = +b[i];
      const nx = x * 2 + bit;
      tb.insertAdjacentHTML('beforeend', `<tr><td>${i + 1}桁目 <b class="ip">${bit}</b></td><td>${x} × 2 + ${bit}</td><td>x = <b>${nx}</b></td></tr>`);
      x = nx; i++;
      note.innerHTML = i === b.length ? `完成：(${b})<sub>2</sub> = <b class="red">${x}</b>` : '';
      return i < b.length;
    }
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'step') step();
      if (a.dataset.a === 'all') { while (step()); }
      if (a.dataset.a === 'reset') reset();
    });
    inp.addEventListener('input', reset);
    reset();
  };

  /* ---------- 割り算（すだれ算）で 10 進 → 2 進 ---------- */
  W.div = el => {
    const base = +(el.dataset.base || 2);
    el.innerHTML = head(`${base} で割り続けて、あまりを下から読む`) + `
      <div class="w-row"><label>10進数</label><input class="w-in" value="${el.dataset.init || '13'}" inputmode="numeric">
        <button class="w-btn pri" data-a="step">${icon('step', 14)} 1回割る</button><button class="w-btn" data-a="all">最後まで</button><button class="w-btn" data-a="reset">${icon('reset', 14)}</button></div>
      <div class="w-scroll" style="height:300px"><div class="ladder-wrap"><table class="ladder"><tbody></tbody></table><div class="up-arrow"><span>下から読む</span><div class="shaft"></div></div></div></div>
      <div class="w-note"></div>`;
    const inp = el.querySelector('input'), tb = el.querySelector('tbody'), note = el.querySelector('.w-note'), arrow = el.querySelector('.up-arrow');
    let n = 0, rems = [], done = false;
    function reset() {
      n = parseInt(half(inp.value), 10);
      rems = []; done = false;
      arrow.classList.remove('show');
      if (!(n >= 1 && n <= 1e7)) { tb.innerHTML = ''; note.textContent = '1 〜 10000000 の整数を入れてください。'; return; }
      tb.innerHTML = `<tr><td class="dv">${base} )</td><td class="nm">${n}</td><td class="rm"></td></tr>`;
      note.textContent = '「1回割る」を押すと、商を下に、あまりを右に書きます。';
    }
    function step() {
      if (done || !(n >= 1)) return false;
      const q = Math.floor(n / base), r = n % base;
      rems.push(r);
      const last = q === 0;
      tb.insertAdjacentHTML('beforeend', `<tr class="${last ? 'last' : ''}"><td class="dv">${last ? '' : base + ' )'}</td><td class="nm">${q}</td><td class="rm">… ${r.toString(base).toUpperCase()}</td></tr>`);
      n = q;
      if (last) {
        done = true;
        arrow.classList.add('show');
        const res = rems.slice().reverse().map(d => d.toString(base).toUpperCase()).join('');
        note.innerHTML = `商が 0 になったら終わり。あまりを<b>下から上へ</b>読むと <b class="red">(${res})<sub>${base}</sub></b>`;
      } else note.textContent = `${q * base + r} ÷ ${base} = ${q} あまり ${r}`;
      return !last;
    }
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'step') step();
      if (a.dataset.a === 'all') { while (step()); }
      if (a.dataset.a === 'reset') reset();
    });
    inp.addEventListener('change', reset);
    reset();
  };

  /* ---------- ×2 で 10 進小数 → 2 進小数 ---------- */
  W.mul = el => {
    el.innerHTML = head('小数部分に 2 を掛け続けて、整数部分を上から読む') + `
      <div class="w-row"><label>10進小数</label><input class="w-in" value="${el.dataset.init || '0.625'}">
        <button class="w-btn pri" data-a="step">${icon('step', 14)} 1回掛ける</button><button class="w-btn" data-a="all">最後まで</button><button class="w-btn" data-a="reset">${icon('reset', 14)}</button></div>
      <div class="w-row"><span class="muted" style="font-size:13px">試す：</span>${['0.5', '0.375', '0.625', '0.1', '0.2', '0.3'].map(v => `<button class="w-btn" data-v="${v}">${v}</button>`).join('')}</div>
      <div class="w-scroll" style="height:260px"><table class="mul-t"><tbody></tbody></table></div><div class="w-note tall"></div>`;
    const inp = el.querySelector('input'), tb = el.querySelector('tbody'), note = el.querySelector('.w-note');
    let num, den, k, bits, seen, done;
    const fmt = (ip, f) => { let s = String(f).padStart(k, '0').replace(/0+$/, ''); return ip + (s ? '.' + s : ''); };
    function reset() {
      const m = half(inp.value).trim().match(/^0?\.(\d{1,8})$/);
      tb.innerHTML = ''; done = false; bits = []; seen = new Map();
      if (!m) { num = null; note.textContent = '0.〜 の形で入力してください（小数点以下8桁まで）。'; return; }
      k = m[1].length; den = 10 ** k; num = parseInt(m[1], 10);
      if (num === 0) { num = null; note.textContent = '0 より大きい小数を入れてください。'; return; }
      seen.set(num, 0);
      note.textContent = '「1回掛ける」を押すと、×2 した結果の整数部分（赤）が 1 ビットずつ出てきます。';
    }
    function step() {
      if (num == null || done) return false;
      const v = num * 2, ip = v >= den ? 1 : 0, f = v - ip * den;
      tb.insertAdjacentHTML('beforeend', `<tr data-i="${bits.length}"><td>${fmt(0, num)} × 2</td><td>=</td><td>${fmt(ip, f)}</td><td>→</td><td class="ip">${ip}</td></tr>`);
      bits.push(ip);
      num = f;
      if (f === 0) {
        done = true;
        note.innerHTML = `小数部分が 0 になったので終わり。上から読んで <b class="red">(0.${bits.join('')})<sub>2</sub></b>　<span class="green">→ 有限の2進小数で正確に表せる</span>`;
      } else if (seen.has(f)) {
        done = true;
        const s = seen.get(f);
        tb.querySelectorAll('tr').forEach(tr => { if (+tr.dataset.i >= s) tr.classList.add('loop'); });
        note.innerHTML = `小数部分 ${fmt(0, f)} が前にも出てきた → ここから先は<b>同じことのくり返し</b>（黄色の行）。<br><span class="mono">(0.${bits.slice(0, s).join('')}<span class="rep">${bits.slice(s).join('')}</span><span class="rep">${bits.slice(s).join('')}</span>…)<sub>2</sub></span>　<span class="red">→ 循環小数になり、有限桁では正確に表せない</span>`;
      } else if (bits.length >= 24) {
        done = true; note.textContent = '24 ビットで打ち切りました。';
      } else {
        seen.set(f, bits.length);
        note.textContent = '';
      }
      return !done;
    }
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]');
      const v = e.target.closest('[data-v]');
      if (v) { inp.value = v.dataset.v; reset(); return; }
      if (!a) return;
      if (a.dataset.a === 'step') step();
      if (a.dataset.a === 'all') { while (step()); }
      if (a.dataset.a === 'reset') reset();
    });
    inp.addEventListener('change', reset);
    reset();
  };

  /* ---------- 3 ビット / 4 ビットずつ区切って 8 進・16 進へ ---------- */
  W.group = el => {
    const COLORS = ['#2f6fd6', '#d2542b', '#1e8a3e', '#8a4fd6', '#c98a00', '#0f8b8d'];
    let size = 4;
    el.innerHTML = head('小数点から左右に区切る') + `
      <div class="w-row"><label>2進数</label><input class="w-in" style="width:200px" value="${el.dataset.init || '1101011.101'}">
        <button class="w-btn" data-s="3">3ビットずつ → 8進</button><button class="w-btn" data-s="4">4ビットずつ → 16進</button></div>
      <div class="grp"></div><div class="w-note"></div>`;
    const inp = el.querySelector('input'), out = el.querySelector('.grp'), note = el.querySelector('.w-note');
    function render() {
      el.querySelectorAll('[data-s]').forEach(b => b.classList.toggle('pri', +b.dataset.s === size));
      const s = half(inp.value).trim();
      if (!/^[01]+(\.[01]+)?$/.test(s)) { out.innerHTML = ''; note.textContent = '0 と 1（と小数点）で入力してください。'; return; }
      let [ip, fp = ''] = s.split('.');
      const padL = (size - ip.length % size) % size, padR = fp ? (size - fp.length % size) % size : 0;
      const I = '0'.repeat(padL) + ip, F = fp + '0'.repeat(padR);
      let h = '', res = '', c = 0, delay = 0;
      const group = (str, start, padFrom, padTo) => {
        const d = parseInt(str, 2).toString(16).toUpperCase();
        const bitsHtml = str.split('').map((b, j) => (start + j >= padFrom && start + j < padTo ? `<span class="pad">${b}</span>` : b)).join('');
        const col = COLORS[c++ % COLORS.length];
        h += `<div class="g" style="animation-delay:${delay}ms"><span class="gb" style="border-color:${col}">${bitsHtml}</span><span class="gv" style="color:${col}">${d}</span></div>`;
        delay += 120;
        return d;
      };
      for (let i = 0; i < I.length; i += size) res += group(I.slice(i, i + size), i, 0, padL);
      if (F) {
        h += '<span class="dot">.</span>'; res += '.';
        for (let i = 0; i < F.length; i += size) res += group(F.slice(i, i + size), i, fp.length, F.length);
      }
      out.innerHTML = h;
      note.innerHTML = `(${s})<sub>2</sub> = <b class="red">(${res})<sub>${size === 3 ? 8 : 16}</sub></b>` +
        (padL || padR ? '　<span class="muted">うすい 0 は、区切りをそろえるために足した 0（整数は左に、小数は右に足す）</span>' : '');
    }
    el.addEventListener('click', e => { const b = e.target.closest('[data-s]'); if (b) { size = +b.dataset.s; render(); } });
    inp.addEventListener('input', render);
    render();
  };

  /* ---------- 2 の補数を作る（反転して +1） ---------- */
  W.comp = el => {
    el.innerHTML = head('8ビットの2の補数を作る') + `
      <div class="w-row"><label>10進数（-128〜127）</label><input class="w-in" style="width:90px" value="${el.dataset.init || '-20'}">
        <button class="w-btn pri" data-a="step">${icon('step', 14)} 1ステップ</button><button class="w-btn" data-a="all">最後まで</button><button class="w-btn" data-a="reset">${icon('reset', 14)}</button></div>
      <div class="w-scroll" style="height:216px"><div class="comp-steps"></div></div><div class="w-note"></div>`;
    const inp = el.querySelector('input'), box = el.querySelector('.comp-steps'), note = el.querySelector('.w-note');
    let x, plan, i;
    const row = (lbl, bits, val, cls) => `<div class="lbl">${lbl}</div><div class="reg">${cells(bits, j => (j === 0 ? 'sign ' : '') + (cls || ''))}</div><div class="val">${val}</div>`;
    function reset() {
      x = parseInt(half(inp.value), 10);
      box.innerHTML = ''; i = 0;
      if (!(x >= -128 && x <= 127)) { plan = []; note.textContent = '-128 〜 127 の整数を入れてください。'; return; }
      if (x >= 0) {
        plan = [() => row('そのまま2進数', toBin(x, 8), `= ${x}`)];
        note.textContent = '正の数（と 0）は、ふつうの2進数のまま。先頭（赤枠）の符号ビットは 0。';
        return;
      }
      const a = -x;
      const b = toBin(a, 8), inv = toBin(~a & 255, 8), tc = toBin(x & 255, 8);
      plan = [
        () => row(`① 絶対値 ${a} を2進数`, b, `= ${a}`),
        () => row('② 0と1を反転', inv, '（1の補数）', 'flip'),
        () => row('③ 1を足す', tc, `= ${x}（2の補数）`),
        () => `<div class="lbl">確かめ</div><div class="val" style="grid-column:2/4">先頭の重みを −128 として足す：−128 + ${(x & 255) - 128 === 0 ? '0' : (x & 127)} = <b class="red">${x}</b></div>`,
      ];
      if (a === 128) plan.splice(0, 3, () => row('−128 は特別', '10000000', '絶対値 128 は8ビットの正の数で表せないが、2の補数では 10000000 が −128'));
      note.textContent = '負の数は「絶対値を2進数にする → 反転 → +1」。';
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
      if (a.dataset.a === 'reset') reset();
    });
    inp.addEventListener('change', reset);
    reset();
  };

  /* ---------- 4 ビットの数の輪 ---------- */
  W.wheel = el => {
    const cx = 230, cy = 210, R = 150;
    let svg = `<svg class="wheel" viewBox="0 0 460 450" width="460">
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="var(--border)" stroke-width="2"/>`;
    // あふれの境目（0111 と 1000 の間）
    const ang = i => (-90 + i * 22.5) * Math.PI / 180;
    const b = ang(7.5);
    svg += `<line x1="${cx + 95 * Math.cos(b)}" y1="${cy + 95 * Math.sin(b)}" x2="${cx + 205 * Math.cos(b)}" y2="${cy + 205 * Math.sin(b)}" stroke="var(--red)" stroke-width="3" stroke-dasharray="6 4"/>
      <text x="${cx}" y="440" fill="var(--red)" font-size="13" text-anchor="middle">赤い点線（+7 と −8 の間）をまたぐと、符号付きでは「あふれ」</text>`;
    for (let i = 0; i < 16; i++) {
      const a = ang(i), x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      const s = i < 8 ? i : i - 16;
      const col = i < 8 ? 'var(--blue)' : 'var(--red)';
      const ox = cx + (R + 38) * Math.cos(a), oy = cy + (R + 38) * Math.sin(a);
      const ix = cx + (R - 40) * Math.cos(a), iy = cy + (R - 40) * Math.sin(a);
      svg += `<g class="seg" data-i="${i}">
        <circle cx="${x}" cy="${y}" r="21" fill="var(--paper)" stroke="${col}" stroke-width="2"/>
        <text x="${x}" y="${y + 5}" font-size="13" text-anchor="middle" fill="var(--ink)">${toBin(i, 4)}</text>
        <text x="${ox}" y="${oy + 5}" font-size="14" text-anchor="middle" fill="var(--muted)">${i}</text>
        <text x="${ix}" y="${iy + 5}" font-size="16" font-weight="700" text-anchor="middle" fill="${col}">${s}</text></g>`;
    }
    svg += `<text x="${cx}" y="${cy - 8}" text-anchor="middle" font-size="13" fill="var(--muted)">外側の灰色：符号なし</text>
      <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="13" fill="var(--muted)">内側の色：2の補数</text></svg>`;
    el.innerHTML = head('4ビットの数の輪（時計回りに +1）') + `<div class="wheel-wrap">${svg}</div><div class="w-note" style="text-align:center">輪の上の数を押してみてください。</div>`;
    const note = el.querySelector('.w-note');
    el.addEventListener('click', e => {
      const g = e.target.closest('.seg');
      if (!g) return;
      const i = +g.dataset.i, s = i < 8 ? i : i - 16;
      note.innerHTML = `<b class="mono">${toBin(i, 4)}</b>：符号なしなら <b>${i}</b>、2の補数なら <b class="${s < 0 ? 'red' : 'blue'}">${s}</b>` +
        (s < 0 ? `　（${i} − 16 = ${s}。反対側の <span class="mono">${toBin(-s, 4)}</span> = ${-s} と足すと 16 = 1 0000 → 下位4ビットは 0000）` : '');
    });
  };

  /* ---------- シフト演算 ---------- */
  W.shift = el => {
    el.innerHTML = head('8ビットのシフト演算') + `
      <div class="w-row"><label>10進数（-128〜255）</label><input class="w-in" style="width:90px" value="${el.dataset.init || '20'}"><button class="w-btn" data-a="set">セット</button></div>
      <div class="w-row" style="justify-content:center">
        <button class="w-btn pri" data-a="ll">« 論理 左</button><button class="w-btn pri" data-a="lr">論理 右 »</button>
        <button class="w-btn" data-a="al" style="border-color:var(--red)">« 算術 左</button><button class="w-btn" data-a="ar" style="border-color:var(--red)">算術 右 »</button></div>
      <div class="reg"></div>
      <div class="reg-lbl">${[7, 6, 5, 4, 3, 2, 1, 0].map(i => `<span>${i === 7 ? '符号' : ''}</span>`).join('')}</div>
      <div class="w-row" style="justify-content:center;font-family:var(--mono)"><span class="vals"></span></div>
      <div class="w-note"></div>`;
    const inp = el.querySelector('input'), reg = el.querySelector('.reg'), vals = el.querySelector('.vals'), note = el.querySelector('.w-note');
    let v = 0, busy = false;
    function render(newIdx) {
      const b = toBin(v, 8);
      reg.innerHTML = cells(b, j => (j === 0 ? 'sign ' : '') + (j === newIdx ? 'new' : ''));
      const s = v >= 128 ? v - 256 : v;
      vals.innerHTML = `符号なし <b>${v}</b>　／　符号付き（2の補数） <b>${s}</b>`;
    }
    function set() {
      const x = parseInt(half(inp.value), 10);
      if (!(x >= -128 && x <= 255)) { note.textContent = '-128 〜 255 の整数を入れてください。'; return; }
      v = x & 255; note.textContent = '上のボタンで1ビットずつずらします。'; render();
    }
    function shift(kind) {
      if (busy) return;
      busy = true;
      const old = toBin(v, 8);
      const sign = old[0];
      const els = reg.querySelectorAll('.cell');
      const step = els[1].offsetLeft - els[0].offsetLeft;
      const left = kind[1] === 'l';
      const arith = kind[0] === 'a';
      let nv, lost, lostIdx, newIdx, msg;
      if (!arith) {
        lostIdx = left ? 0 : 7;
        lost = old[lostIdx];
        nv = left ? (old.slice(1) + '0') : ('0' + old.slice(0, 7));
        newIdx = left ? 7 : 0;
        msg = left ? '論理左シフト：全部を左へ。右端に 0 が入る（×2）。' : '論理右シフト：全部を右へ。左端に 0 が入る（÷2、符号なしとして）。';
        els.forEach(c => { c.style.transform = `translateX(${left ? -step : step}px)`; });
      } else {
        lostIdx = left ? 1 : 7;
        lost = old[lostIdx];
        nv = left ? (sign + old.slice(2) + '0') : (sign + sign + old.slice(1, 7));
        newIdx = left ? 7 : 1;
        msg = left ? '算術左シフト：符号ビットはそのまま、残り7ビットを左へ（×2）。' : '算術右シフト：符号ビットはそのまま、残りを右へ。空いた所に<b>符号ビットと同じ値</b>が入る（÷2、負の数も正しく）。';
        els.forEach((c, j) => { if (j > 0) c.style.transform = `translateX(${left ? -step : step}px)`; });
      }
      els[lostIdx].style.opacity = '0';
      const d = document.createElement('div');
      d.className = 'drop';
      d.textContent = lost;
      d.style.left = (els[lostIdx].offsetLeft + 15) + 'px';
      d.style.top = els[lostIdx].offsetTop + 'px';
      reg.appendChild(d);
      if (lost === '1') {
        if (!arith && left) msg += '<br><span class="red">左端の 1 がはみ出して失われた（符号なしで 256 以上になる＝あふれ）。</span>';
        if (!arith && !left) msg += '<br><span class="red">右端の 1 がはみ出した（あまりは捨てられる＝切り捨て）。</span>';
      }
      if (arith && left && lost !== sign) msg += '<br><span class="red">符号ビットと違う値がはみ出した → あふれ（オーバーフロー）。正しい2倍になっていない。</span>';
      if (arith && !left && lost === '1') msg += '<br><span class="muted">右端の 1 は捨てられる（−∞ 方向への切り捨て。例：−3 を1ビット算術右シフト → −2）。</span>';
      setTimeout(() => { v = parseInt(nv, 2); render(newIdx); note.innerHTML = msg; busy = false; }, 380);
    }
    el.addEventListener('click', e => {
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'set') set(); else shift(a.dataset.a);
    });
    inp.addEventListener('change', set);
    set();
  };

  window.Widgets = {
    init(root) {
      root.querySelectorAll('[data-widget]').forEach(el => {
        if (el.dataset.ready) return;
        el.dataset.ready = '1';
        el.classList.add('widget');
        const f = W[el.dataset.widget];
        if (f) f(el); else el.textContent = '（モデル準備中）';
        el.addEventListener('click', () => requestAnimationFrame(() => el.querySelectorAll('.w-scroll').forEach(b => { b.scrollTop = b.scrollHeight; })));
      });
    },
  };
})();
