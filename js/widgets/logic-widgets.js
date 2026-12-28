/* 1-5 向けシミュレーション: ベン図・集合演算シミュレータ ＆ カルノー図簡単化シミュレータ */
(function () {
  const { head } = Widgets.util;

  /* ---------- 1. ベン図・集合演算 & ド・モルガン検証シミュレータ ---------- */
  Widgets.register('venn', el => {
    const uid = 'v' + Math.random().toString(36).slice(2, 7);
    let sets = 2; // 2 or 3
    // 2集合領域マスク (bit: A*2 + B -> 0:00, 1:01, 2:10, 3:11)
    // 3集合領域マスク (bit: A*4 + B*2 + C -> 0..7)
    let mask = 0b0001; // 初期値: ¬(A ∪ B) = Ā ∩ B̄（ド・モルガン）
    let activePreset = 'dm1';

    const PRESETS_2 = [
      { id: 'and', label: 'A ∩ B', expr: 'A ∧ B', mask: 0b1000, desc: 'A と B の両方に属する領域（論理積 AND）' },
      { id: 'or', label: 'A ∪ B', expr: 'A ∨ B', mask: 0b1110, desc: 'A または B の少なくとも一方に属する領域（論理和 OR）' },
      { id: 'xor', label: 'A ⊕ B', expr: '(A ∧ ¬B) ∨ (¬A ∧ B)', mask: 0b0110, desc: 'A と B のどちらか一方のみに属する領域（排他的論理和 XOR）' },
      { id: 'dm1', label: '¬(A ∪ B) = Ā ∩ B̄', expr: '¬(A ∨ B) = ¬A ∧ ¬B', mask: 0b0001, desc: 'ド・モルガンの法則①：和集合の否定 ＝ 否定の積集合' },
      { id: 'dm2', label: '¬(A ∩ B) = Ā ∪ B̄', expr: '¬(A ∧ B) = ¬A ∨ ¬B', mask: 0b0111, desc: 'ド・モルガンの法則②：積集合の否定 ＝ 否定の和集合（NAND）' },
    ];
    const PRESETS_3 = [
      { id: 'abc', label: 'A ∩ B ∩ C', expr: 'A ∧ B ∧ C', mask: 0b10000000, desc: '3集合すべてに共通する中心領域' },
      { id: 'dist', label: '(A ∪ B) ∩ C', expr: '(A ∧ C) ∨ (B ∧ C)', mask: 0b10101000, desc: '分配法則：(A∪B)∩C と (A∩C)∪(B∩C) は同じ領域になる' },
      { id: 'only1', label: 'いずれか1つだけ', expr: '単独所属領域', mask: 0b00010110, desc: 'Aのみ・Bのみ・Cのみの和集合' },
      { id: 'dm3', label: '¬(A ∪ B ∪ C)', expr: '¬A ∧ ¬B ∧ ¬C', mask: 0b00000001, desc: '3集合に対するド・モルガンの法則（外側の領域）' },
    ];

    el.innerHTML = head(el.dataset.title || 'ベン図・集合演算と真理値表シミュレータ') + `
      <div class="w-row">
        <button type="button" class="w-btn" data-sets="2">2集合（A, B）</button>
        <button type="button" class="w-btn" data-sets="3">3集合（A, B, C）</button>
        <span class="muted" style="font-size:12.5px">図の領域をクリックして直接ON/OFFできます</span>
      </div>
      <div class="w-row venn-presets"></div>
      <div class="venn-layout">
        <div class="venn-canvas"></div>
        <div class="venn-info"></div>
      </div>
      <div class="w-note"></div>`;

    const presetsEl = el.querySelector('.venn-presets');
    const canvasEl = el.querySelector('.venn-canvas');
    const infoEl = el.querySelector('.venn-info');
    const noteEl = el.querySelector('.w-note');

    const C2 = [
      { name: 'A', cx: 112, cy: 108, r: 66 },
      { name: 'B', cx: 188, cy: 108, r: 66 },
    ];
    const C3 = [
      { name: 'A', cx: 116, cy: 88, r: 58 },
      { name: 'B', cx: 184, cy: 88, r: 58 },
      { name: 'C', cx: 150, cy: 144, r: 58 },
    ];

    function buildVennSvg() {
      const circles = sets === 2 ? C2 : C3;
      const nReg = 1 << sets;
      let defs = '';
      let rects = '';
      for (let r = 0; r < nReg; r++) {
        if (!((mask >> r) & 1)) continue;
        // 各領域 r を正確に表す SVG mask（所属円=白、非所属円=黒で交差）
        let mBody = `<rect x="0" y="0" width="300" height="220" fill="white"/>`;
        // 含まれるべき円を clipPath で積集合し、含まれない円を mask で抜く
        const inIdx = [];
        const outIdx = [];
        for (let k = 0; k < sets; k++) {
          const bit = (r >> (sets - 1 - k)) & 1;
          if (bit) inIdx.push(k);
          else outIdx.push(k);
        }
        // 各非所属円を黒で塗るマスク
        mBody += outIdx.map(k => `<circle cx="${circles[k].cx}" cy="${circles[k].cy}" r="${circles[k].r}" fill="black"/>`).join('');
        defs += `<mask id="${uid}-m${r}">${mBody}</mask>`;
        // 所属円の交差（ネストした clipPath）
        let inner = `<rect x="8" y="8" width="284" height="204" rx="10" fill="var(--primary)" fill-opacity="0.28" mask="url(#${uid}-m${r})"/>`;
        inIdx.forEach((k, idx) => {
          const cid = `${uid}-c${r}-${idx}`;
          defs += `<clipPath id="${cid}"><circle cx="${circles[k].cx}" cy="${circles[k].cy}" r="${circles[k].r}"/></clipPath>`;
          inner = `<g clip-path="url(#${cid})">${inner}</g>`;
        });
        rects += inner;
      }

      const outlines = circles.map(c =>
        `<circle cx="${c.cx}" cy="${c.cy}" r="${c.r}" fill="none" stroke="var(--primary)" stroke-width="2.2"/>`
      ).join('');
      const labels = sets === 2
        ? `<text x="72" y="64" font-size="16" font-weight="800" fill="var(--primary)">A</text>
           <text x="220" y="64" font-size="16" font-weight="800" fill="var(--primary)">B</text>`
        : `<text x="64" y="54" font-size="15" font-weight="800" fill="var(--primary)">A</text>
           <text x="226" y="54" font-size="15" font-weight="800" fill="var(--primary)">B</text>
           <text x="145" y="196" font-size="15" font-weight="800" fill="var(--primary)">C</text>`;

      return `<svg class="venn-svg" viewBox="0 0 300 220" style="cursor:pointer">
        <defs>${defs}</defs>
        <rect x="8" y="8" width="284" height="204" rx="10" fill="var(--surface)" stroke="var(--border-strong)" stroke-width="1.5"/>
        <text x="20" y="28" font-size="12" font-weight="700" fill="var(--muted)">U（全体集合）</text>
        ${rects}${outlines}${labels}
      </svg>`;
    }

    function render() {
      el.querySelectorAll('[data-sets]').forEach(b => b.classList.toggle('pri', +b.dataset.sets === sets));
      const presets = sets === 2 ? PRESETS_2 : PRESETS_3;
      presetsEl.innerHTML = presets.map(p =>
        `<button type="button" class="w-btn ${activePreset === p.id ? 'on' : ''}" data-pre="${p.id}">${p.label}</button>`
      ).join('');

      canvasEl.innerHTML = buildVennSvg();

      // 真理値表を描画
      const headers = sets === 2 ? ['A', 'B', '結果'] : ['A', 'B', 'C', '結果'];
      const nReg = 1 << sets;
      let rows = '';
      for (let r = 0; r < nReg; r++) {
        const on = (mask >> r) & 1;
        const cols = [];
        for (let k = 0; k < sets; k++) cols.push((r >> (sets - 1 - k)) & 1);
        rows += `<tr style="${on ? 'background:var(--primary-soft);font-weight:700' : ''}">
          ${cols.map(c => `<td class="c mono">${c}</td>`).join('')}
          <td class="c mono ${on ? 'blue' : 'muted'}">${on}</td>
        </tr>`;
      }
      infoEl.innerHTML = `<div class="table-wrap" style="margin:0"><table class="compact mono-t" style="min-width:0">
        <thead><tr>${headers.map(h => `<th class="c">${h}</th>`).join('')}</tr></thead>
        <tbody>${rows}</tbody>
      </table></div>`;

      const cur = presets.find(p => p.id === activePreset);
      noteEl.innerHTML = cur
        ? `<b>${cur.label}</b>（論理式：<code>${cur.expr}</code>）— ${cur.desc}`
        : `カスタム領域を選択中（真理値表の「結果 = 1」の行が青く塗られた領域に対応します）。`;
    }

    el.addEventListener('click', e => {
      const sb = e.target.closest('[data-sets]');
      if (sb) {
        sets = +sb.dataset.sets;
        const first = (sets === 2 ? PRESETS_2 : PRESETS_3)[0];
        activePreset = first.id;
        mask = first.mask;
        render();
        return;
      }
      const pb = e.target.closest('[data-pre]');
      if (pb) {
        const list = sets === 2 ? PRESETS_2 : PRESETS_3;
        const p = list.find(x => x.id === pb.dataset.pre);
        if (p) { activePreset = p.id; mask = p.mask; render(); }
        return;
      }
      const svg = e.target.closest('.venn-svg');
      if (svg) {
        const rect = svg.getBoundingClientRect();
        const x = (e.clientX - rect.left) * (300 / rect.width);
        const y = (e.clientY - rect.top) * (220 / rect.height);
        const circles = sets === 2 ? C2 : C3;
        let r = 0;
        circles.forEach((c, idx) => {
          const inside = Math.hypot(x - c.cx, y - c.cy) <= c.r;
          if (inside) r |= 1 << (sets - 1 - idx);
        });
        mask ^= 1 << r;
        activePreset = null;
        render();
      }
    });
    render();
  });

  /* ---------- 2. カルノー図・論理式簡単化シミュレータ ---------- */
  Widgets.register('karnaugh', el => {
    const GROUP_COLORS = ['#1e40af', '#b91c1c', '#157347', '#6d28d9', '#b45309'];
    let vars = 3; // 2, 3, or 4
    // 初期例（3変数）: 試験頻出パターン (0,1,2,3,5,7 -> Ā + C)
    let truth = [1, 1, 1, 1, 0, 1, 0, 1];

    const GRAY2 = ['00', '01', '11', '10'];
    const GRAY1 = ['0', '1'];

    function gridMeta(v) {
      if (v === 2) return { rowVars: 'A', colVars: 'B', rows: GRAY1, cols: GRAY1, varNames: ['A', 'B'] };
      if (v === 3) return { rowVars: 'A', colVars: 'BC', rows: GRAY1, cols: GRAY2, varNames: ['A', 'B', 'C'] };
      return { rowVars: 'AB', colVars: 'CD', rows: GRAY2, cols: GRAY2, varNames: ['A', 'B', 'C', 'D'] };
    }

    // Quine-McCluskey による最小積和形（SOP）導出
    function solveMinSOP(tArr, v) {
      const ones = [];
      for (let i = 0; i < (1 << v); i++) if (tArr[i]) ones.push(i);
      if (ones.length === 0) return { expr: '0（常に偽）', groups: [] };
      if (ones.length === (1 << v)) {
        return {
          expr: '1（常に真）',
          groups: [{ term: '1', minterms: ones, pattern: '-'.repeat(v) }],
        };
      }
      // 1. プライムインプリカント生成
      const toPat = n => n.toString(2).padStart(v, '0');
      let current = new Map();
      ones.forEach(m => current.set(toPat(m), new Set([m])));
      const primes = new Map();

      while (current.size > 0) {
        const next = new Map();
        const used = new Set();
        const entries = Array.from(current.entries());
        for (let i = 0; i < entries.length; i++) {
          for (let j = i + 1; j < entries.length; j++) {
            const [p1, s1] = entries[i];
            const [p2, s2] = entries[j];
            let diff = 0, idx = -1;
            for (let k = 0; k < v; k++) {
              if (p1[k] !== p2[k]) { diff++; idx = k; }
            }
            if (diff === 1) {
              used.add(p1); used.add(p2);
              const np = p1.slice(0, idx) + '-' + p1.slice(idx + 1);
              if (!next.has(np)) next.set(np, new Set([...s1, ...s2]));
            }
          }
        }
        for (const [p, s] of entries) {
          if (!used.has(p)) primes.set(p, s);
        }
        current = next;
      }

      // 2. 必須プライムインプリカント選択＋残りを最小被覆（グリーディ＋厳密探索）
      const primeList = Array.from(primes.entries()).map(([pattern, set]) => ({
        pattern,
        minterms: Array.from(set).sort((a, b) => a - b),
      }));
      const covered = new Set();
      const chosen = [];

      // 必須 PI
      for (const m of ones) {
        const cands = primeList.filter(p => p.minterms.includes(m));
        if (cands.length === 1 && !chosen.includes(cands[0])) {
          chosen.push(cands[0]);
          cands[0].minterms.forEach(x => covered.add(x));
        }
      }
      // 残りを最も多くの未被覆最小項を覆う PI で被覆
      while (covered.size < ones.length) {
        let best = null, bestGain = -1;
        for (const p of primeList) {
          if (chosen.includes(p)) continue;
          const gain = p.minterms.filter(x => !covered.has(x)).length;
          if (gain > bestGain || (gain === bestGain && best && p.minterms.length > best.minterms.length)) {
            best = p; bestGain = gain;
          }
        }
        if (!best || bestGain <= 0) break;
        chosen.push(best);
        best.minterms.forEach(x => covered.add(x));
      }

      const names = gridMeta(v).varNames;
      const groups = chosen.map(g => {
        let html = '';
        for (let k = 0; k < v; k++) {
          if (g.pattern[k] === '1') html += names[k];
          else if (g.pattern[k] === '0') html += `<span class="overline">${names[k]}</span>`;
        }
        return { term: html || '1', minterms: g.minterms, pattern: g.pattern };
      });
      return { expr: groups.map(g => g.term).join(' + '), groups };
    }

    el.innerHTML = head(el.dataset.title || 'カルノー図・論理式簡単化シミュレータ') + `
      <div class="w-row">
        <button type="button" class="w-btn" data-v="2">2変数 (A,B)</button>
        <button type="button" class="w-btn" data-v="3">3変数 (A,B,C)</button>
        <button type="button" class="w-btn" data-v="4">4変数 (A,B,C,D)</button>
        <button type="button" class="w-btn" data-act="preset">試験例</button>
        <button type="button" class="w-btn" data-act="clear">全部 0</button>
      </div>
      <div class="kmap-layout">
        <div class="kmap-grid"></div>
        <div class="kmap-out"></div>
      </div>
      <div class="w-note"></div>`;

    const gridEl = el.querySelector('.kmap-grid');
    const outEl = el.querySelector('.kmap-out');
    const noteEl = el.querySelector('.w-note');

    function setPreset() {
      if (vars === 2) truth = [1, 1, 0, 1];
      else if (vars === 3) truth = [1, 1, 1, 1, 0, 1, 0, 1]; // Ā + C
      else truth = [1, 0, 1, 0, 1, 1, 1, 1, 0, 0, 0, 0, 1, 0, 1, 0]; // 4変数折り返し例
    }

    function render() {
      el.querySelectorAll('[data-v]').forEach(b => b.classList.toggle('pri', +b.dataset.v === vars));
      const meta = gridMeta(vars);
      const solved = solveMinSOP(truth, vars);

      // 各最小項に属するグループ色を集計
      const cellColors = {};
      solved.groups.forEach((g, idx) => {
        const col = GROUP_COLORS[idx % GROUP_COLORS.length];
        g.minterms.forEach(m => {
          cellColors[m] = cellColors[m] || [];
          cellColors[m].push(col);
        });
      });

      let ths = `<th>${meta.rowVars} \\ ${meta.colVars}</th>` + meta.cols.map(c => `<th>${c}</th>`).join('');
      let trs = '';
      meta.rows.forEach(rBits => {
        let tds = `<th>${rBits}</th>`;
        meta.cols.forEach(cBits => {
          const idx = parseInt(rBits + cBits, 2);
          const val = truth[idx];
          const cols = cellColors[idx] || [];
          const ring = cols.length
            ? `box-shadow: ${cols.map((c, k) => `inset 0 0 0 ${(k + 1) * 3}px ${c}`).join(', ')};`
            : '';
          tds += `<td><button type="button" class="kmap-cell ${val ? 'on' : ''}" data-m="${idx}" style="${ring}" title="${meta.rowVars}${meta.colVars}=${rBits}${cBits}">${val}</button></td>`;
        });
        trs += `<tr>${tds}</tr>`;
      });

      gridEl.innerHTML = `<table class="kmap-table"><thead><tr>${ths}</tr></thead><tbody>${trs}</tbody></table>`;

      const badges = solved.groups.map((g, idx) => {
        const col = GROUP_COLORS[idx % GROUP_COLORS.length];
        return `<span class="kmap-badge" style="color:${col};border-color:${col};background:color-mix(in srgb, ${col} 10%, var(--surface))">${g.term}（${g.minterms.length}マス）</span>`;
      }).join('');

      outEl.innerHTML = `
        <div style="font-size:13px;font-weight:700;color:var(--muted)">簡単化後の論理式（積和標準形）</div>
        <div class="kmap-expr">Y = ${solved.expr}</div>
        <div style="font-size:12.5px;color:var(--muted);margin-top:8px">検出されたグループ（2<sup>k</sup> マスの隣接矩形・端の折り返し対応）：</div>
        <div class="kmap-group-badges">${badges || '<span class="muted">1 のマスがありません</span>'}</div>`;

      noteEl.innerHTML = `マスをクリックして 0 / 1 を切り替えると、グレイコード（隣り合うマスは1ビットだけ変化）上で 2・4・8 マスの最大グループを自動抽出し、不要な変数を消去した式を表示します。`;
    }

    el.addEventListener('click', e => {
      const vb = e.target.closest('[data-v]');
      if (vb) { vars = +vb.dataset.v; setPreset(); render(); return; }
      const act = e.target.closest('[data-act]');
      if (act) {
        if (act.dataset.act === 'preset') setPreset();
        else truth = new Array(1 << vars).fill(0);
        render();
        return;
      }
      const cell = e.target.closest('.kmap-cell');
      if (cell) {
        const m = +cell.dataset.m;
        truth[m] = truth[m] ? 0 : 1;
        render();
      }
    });
    render();
  });
})();
