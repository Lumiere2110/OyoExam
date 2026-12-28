/* 第2章（応用数学）向けインタラクティブシミュレーション4種:
   1. log-growth : 対数・平方根・多項式・指数・階乗の増加スピード比較
   2. markov     : マルコフ過程の状態遷移と定常分布への収束
   3. normal-dist: 正規分布・標準偏差（σ）・標準化（z値／偏差値）
   4. dijkstra   : 重み付きグラフの隣接行列/隣接リストとダイクストラ法最短経路
*/
(function () {
  const { head } = Widgets.util;

  /* ---------- 1. 対数・多項式・指数・階乗の増加スピード比較 ---------- */
  Widgets.register('log-growth', el => {
    let n = 8;
    const fact = k => { let r = 1; for (let i = 2; i <= k; i++) r *= i; return r; };
    const fmt = v => (v >= 1e7 ? v.toExponential(2) : Number.isInteger(v) ? v.toLocaleString() : v.toFixed(2));

    el.innerHTML = head(el.dataset.title || '対数・平方根・多項式・指数・階乗の増加比較') + `
      <div class="w-row">
        <label>入力サイズ n = <b class="n-val">8</b></label>
        <input type="range" class="w-range" min="1" max="16" value="8">
        ${[4, 8, 12, 16].map(k => `<button type="button" class="w-btn" data-n="${k}">n=${k}</button>`).join('')}
      </div>
      <div class="bar-list"></div>
      <div class="w-note"></div>`;

    const range = el.querySelector('.w-range');
    const nVal = el.querySelector('.n-val');
    const bars = el.querySelector('.bar-list');
    const note = el.querySelector('.w-note');

    function render() {
      nVal.textContent = n;
      range.value = n;
      el.querySelectorAll('[data-n]').forEach(b => b.classList.toggle('on', +b.dataset.n === n));
      const items = [
        { lbl: 'log₂ n', val: Math.log2(n), col: '#157347' },
        { lbl: '√n', val: Math.sqrt(n), col: '#0f766e' },
        { lbl: 'n', val: n, col: '#1e40af' },
        { lbl: 'n log₂ n', val: n * Math.log2(n), col: '#2563eb' },
        { lbl: 'n²', val: n * n, col: '#b45309' },
        { lbl: '2ⁿ', val: Math.pow(2, n), col: '#c2410c' },
        { lbl: 'n!', val: fact(n), col: '#b91c1c' },
      ];
      // 対数スケール幅で全系列を比較可能にする
      const maxLog = Math.log10(Math.max(10, items[items.length - 1].val) + 1);
      bars.innerHTML = items.map(it => {
        const pct = Math.max(3, Math.min(100, (Math.log10(it.val + 1) / maxLog) * 100));
        return `<div class="bar-row">
          <span class="bar-lbl">${it.lbl}</span>
          <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${it.col}"></div></div>
          <span class="bar-val">${fmt(it.val)}</span>
        </div>`;
      }).join('');
      note.innerHTML = `n = <b>${n}</b> のとき、<code>log₂(${n}) = ${Math.log2(n).toFixed(2)}</code> に対し、指数 <code>2<sup>${n}</sup> = ${Math.pow(2, n).toLocaleString()}</code>、階乗 <code>${n}! = ${fmt(fact(n))}</code> まで急増します（バーは対数スケール表示）。`;
    }

    range.addEventListener('input', () => { n = +range.value; render(); });
    el.addEventListener('click', e => {
      const b = e.target.closest('[data-n]');
      if (b) { n = +b.dataset.n; render(); }
    });
    render();
  });

  /* ---------- 2. マルコフ過程・状態遷移と定常分布シミュレータ ---------- */
  Widgets.register('markov', el => {
    const MODELS = {
      weather: {
        title: '天気モデル（晴／雨）',
        names: ['晴れ (A)', '雨 (B)'],
        pAA: 0.7, pAB: 0.3,
        pBA: 0.4, pBB: 0.6,
        statText: '晴れ 4/7 (57.1%) ／ 雨 3/7 (42.9%)',
      },
      system: {
        title: 'システム稼働モデル（稼働／障害）',
        names: ['稼働 (A)', '障害 (B)'],
        pAA: 0.9, pAB: 0.1,
        pBA: 0.5, pBB: 0.5,
        statText: '稼働 5/6 (83.3%) ／ 障害 1/6 (16.7%)',
      },
    };
    let modelKey = 'weather';
    let initA = 1.0; // 1.0 (100% A) or 0.0 (100% B)
    let stepNum = 0;
    let pA = 1.0;

    el.innerHTML = head(el.dataset.title || 'マルコフ過程：状態遷移と定常分布への収束') + `
      <div class="w-row">
        <button type="button" class="w-btn pri" data-m="weather">天気モデル</button>
        <button type="button" class="w-btn" data-m="system">システム稼働モデル</button>
        <button type="button" class="w-btn" data-init="1">初期: A=100%</button>
        <button type="button" class="w-btn" data-init="0">初期: B=100%</button>
      </div>
      <div class="w-row">
        <button type="button" class="w-btn pri" data-a="step">${icon('step', 14)} 1ステップ (t+1)</button>
        <button type="button" class="w-btn" data-a="step5">+5ステップ</button>
        <button type="button" class="w-btn" data-a="reset">${icon('reset', 14)} リセット</button>
        <span class="muted" style="font-size:13px">現在時刻：<b class="mk-tnum">t = 0</b></span>
      </div>
      <div class="mk-svg"></div>
      <div class="markov-bars"></div>
      <div class="w-note"></div>`;

    const svgWrap = el.querySelector('.mk-svg');
    const barsWrap = el.querySelector('.markov-bars');
    const tNum = el.querySelector('.mk-tnum');
    const note = el.querySelector('.w-note');

    function advance(times) {
      const m = MODELS[modelKey];
      for (let i = 0; i < times; i++) {
        const pB = 1 - pA;
        pA = pA * m.pAA + pB * m.pBA;
        stepNum++;
      }
      render();
    }

    function reset() {
      stepNum = 0;
      pA = initA;
      render();
    }

    function render() {
      const m = MODELS[modelKey];
      const pB = 1 - pA;
      el.querySelectorAll('[data-m]').forEach(b => b.classList.toggle('pri', b.dataset.m === modelKey));
      el.querySelectorAll('[data-init]').forEach(b => b.classList.toggle('on', +b.dataset.init === initA));
      tNum.textContent = `t = ${stepNum}`;

      svgWrap.innerHTML = `<svg class="sim-svg" viewBox="0 0 520 138">
        <defs><marker id="mk-ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--primary)"/></marker></defs>
        <path d="M98 48 C62 12, 18 32, 40 68 C54 88, 86 92, 98 84" fill="none" stroke="var(--primary)" stroke-width="1.8" marker-end="url(#mk-ar)"/>
        <text x="26" y="26" font-family="var(--mono)" font-size="12.5" font-weight="700" fill="var(--primary)">${m.pAA}</text>

        <path d="M422 48 C458 12, 502 32, 480 68 C466 88, 434 92, 422 84" fill="none" stroke="var(--red)" stroke-width="1.8" marker-end="url(#mk-ar)"/>
        <text x="466" y="26" font-family="var(--mono)" font-size="12.5" font-weight="700" fill="var(--red)">${m.pBB}</text>

        <path d="M180 54 Q260 22 338 54" fill="none" stroke="var(--primary)" stroke-width="2" marker-end="url(#mk-ar)"/>
        <text x="260" y="34" text-anchor="middle" font-family="var(--mono)" font-size="13" font-weight="700" fill="var(--primary)">${m.pAB}</text>

        <path d="M340 84 Q260 116 182 84" fill="none" stroke="var(--green)" stroke-width="2" marker-end="url(#mk-ar)"/>
        <text x="260" y="116" text-anchor="middle" font-family="var(--mono)" font-size="13" font-weight="700" fill="var(--green)">${m.pBA}</text>

        <rect x="96" y="42" width="84" height="54" rx="12" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2"/>
        <text x="138" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${m.names[0]}</text>
        <text x="138" y="84" text-anchor="middle" font-family="var(--mono)" font-size="13" font-weight="800" fill="var(--primary)">${(pA * 100).toFixed(1)}%</text>

        <rect x="340" y="42" width="84" height="54" rx="12" fill="var(--red-bg)" stroke="var(--red)" stroke-width="2"/>
        <text x="382" y="65" text-anchor="middle" font-size="13" font-weight="700" fill="var(--ink)">${m.names[1]}</text>
        <text x="382" y="84" text-anchor="middle" font-family="var(--mono)" font-size="13" font-weight="800" fill="var(--red)">${(pB * 100).toFixed(1)}%</text>
      </svg>`;

      const statA = m.pBA / (m.pAB + m.pBA);
      barsWrap.innerHTML = `
        <div class="markov-card">
          <div class="mk-t"><span>${m.names[0]} の確率</span><span>定常値 ${(statA * 100).toFixed(1)}%</span></div>
          <div class="mk-v">${(pA * 100).toFixed(2)}%</div>
          <div class="bar-track"><div class="bar-fill" style="width:${(pA * 100).toFixed(1)}%;background:var(--primary)"></div></div>
        </div>
        <div class="markov-card">
          <div class="mk-t"><span>${m.names[1]} の確率</span><span>定常値 ${((1 - statA) * 100).toFixed(1)}%</span></div>
          <div class="mk-v" style="color:var(--red)">${(pB * 100).toFixed(2)}%</div>
          <div class="bar-track"><div class="bar-fill" style="width:${(pB * 100).toFixed(1)}%;background:var(--red)"></div></div>
        </div>`;

      note.innerHTML = `理論上の定常状態確率：<b>${m.statText}</b>。初期状態を A=100%・B=100% のどちらから始めても、「+5ステップ」を繰り返すと同じ定常値に収束します。`;
    }

    el.addEventListener('click', e => {
      const mb = e.target.closest('[data-m]');
      if (mb) { modelKey = mb.dataset.m; reset(); return; }
      const ib = e.target.closest('[data-init]');
      if (ib) { initA = +ib.dataset.init; reset(); return; }
      const ab = e.target.closest('[data-a]');
      if (!ab) return;
      if (ab.dataset.a === 'step') advance(1);
      if (ab.dataset.a === 'step5') advance(5);
      if (ab.dataset.a === 'reset') reset();
    });
    // 初期状態で t=1 まで進めた分かりやすい遷移を表示
    advance(1);
  });

  /* ---------- 3. 正規分布・標準偏差（σ）＆標準化シミュレータ ---------- */
  Widgets.register('normal-dist', el => {
    // Abramowitz & Stegun 7.1.26 誤差関数近似（最大誤差 < 1.5e-7）
    function erf(x) {
      const sign = x < 0 ? -1 : 1;
      const ax = Math.abs(x);
      const t = 1 / (1 + 0.3275911 * ax);
      const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
      return sign * y;
    }
    const cdf = z => 0.5 * (1 + erf(z / Math.SQRT2));
    const pdf = z => Math.exp(-0.5 * z * z) / Math.sqrt(2 * Math.PI);

    let mode = 'band'; // 'band' (±kσ) | 'score' (標準化 z・偏差値)
    let kSigma = 1;
    let mu = 60;
    let sigma = 10;
    let xScore = 70;

    el.innerHTML = head(el.dataset.title || '正規分布・標準偏差（σ）と標準化シミュレータ') + `
      <div class="w-tabs">
        <button type="button" class="w-btn pri" data-mode="band">① ±kσ の範囲確率（68-95-99.7%）</button>
        <button type="button" class="w-btn" data-mode="score">② 得点 x の標準化（z値・偏差値・上位%）</button>
      </div>
      <div class="nd-ctrl"></div>
      <div class="nd-svg"></div>
      <div class="ieee-readout nd-metrics"></div>
      <div class="w-note"></div>`;

    const ctrl = el.querySelector('.nd-ctrl');
    const svgWrap = el.querySelector('.nd-svg');
    const metrics = el.querySelector('.nd-metrics');
    const note = el.querySelector('.w-note');

    function render() {
      el.querySelectorAll('[data-mode]').forEach(b => b.classList.toggle('pri', b.dataset.mode === mode));
      if (mode === 'band') {
        ctrl.innerHTML = `<div class="w-row">
          <label>範囲を選択：</label>
          ${[1, 2, 3].map(k => `<button type="button" class="w-btn ${kSigma === k ? 'on' : ''}" data-k="${k}">μ ± ${k}σ</button>`).join('')}
        </div>`;
      } else {
        ctrl.innerHTML = `<div class="w-row">
          <label>平均 μ = <b>${mu}</b>、標準偏差 σ = <b>${sigma}</b>、観測値 x = <b class="blue">${xScore}</b></label>
          <input type="range" class="w-range" min="${mu - 3 * sigma}" max="${mu + 3 * sigma}" step="1" value="${xScore}">
        </div>`;
      }

      // SVG ベルカーブ描画（z ∈ [-3.6, 3.6]）
      const W = 540, H = 180, padL = 24, padR = 24, baseY = 148, topY = 24;
      const toX = z => padL + ((z + 3.6) / 7.2) * (W - padL - padR);
      const toY = z => baseY - (pdf(z) / 0.4) * (baseY - topY);

      const curvePts = [];
      for (let i = 0; i <= 144; i++) {
        const z = -3.6 + (7.2 * i) / 144;
        curvePts.push(`${toX(z).toFixed(1)},${toY(z).toFixed(1)}`);
      }

      const zLo = mode === 'band' ? -kSigma : (xScore - mu) / sigma;
      const zHi = mode === 'band' ? kSigma : 3.6;
      const shadePts = [`${toX(zLo).toFixed(1)},${baseY}`];
      for (let i = 0; i <= 80; i++) {
        const z = zLo + ((zHi - zLo) * i) / 80;
        shadePts.push(`${toX(z).toFixed(1)},${toY(z).toFixed(1)}`);
      }
      shadePts.push(`${toX(zHi).toFixed(1)},${baseY}`);

      const ticks = [-3, -2, -1, 0, 1, 2, 3].map(t => {
        const tx = toX(t);
        const lbl = mode === 'band'
          ? (t === 0 ? 'μ' : `μ${t > 0 ? '+' : ''}${t}σ`)
          : String(mu + t * sigma);
        return `<line x1="${tx.toFixed(1)}" y1="${baseY}" x2="${tx.toFixed(1)}" y2="${toY(t).toFixed(1)}" stroke="var(--border-strong)" stroke-dasharray="${t === 0 ? '' : '3 3'}"/>
          <text x="${tx.toFixed(1)}" y="${baseY + 18}" text-anchor="middle" font-family="var(--mono)" font-size="11.5" fill="var(--muted)">${lbl}</text>`;
      }).join('');

      svgWrap.innerHTML = `<svg class="sim-svg" viewBox="0 0 ${W} ${H}">
        <polygon points="${shadePts.join(' ')}" fill="var(--primary)" fill-opacity="0.24"/>
        ${ticks}
        <line x1="${padL}" y1="${baseY}" x2="${W - padR}" y2="${baseY}" stroke="var(--ink)" stroke-width="1.5"/>
        <polyline points="${curvePts.join(' ')}" fill="none" stroke="var(--primary)" stroke-width="2.6"/>
        ${mode === 'score' ? `<line x1="${toX(zLo).toFixed(1)}" y1="${topY}" x2="${toX(zLo).toFixed(1)}" y2="${baseY}" stroke="var(--red)" stroke-width="2"/>
          <text x="${toX(zLo).toFixed(1)}" y="${topY - 6}" text-anchor="middle" font-family="var(--mono)" font-size="12" font-weight="700" fill="var(--red)">x=${xScore}</text>` : ''}
      </svg>`;

      if (mode === 'band') {
        const prob = (cdf(kSigma) - cdf(-kSigma)) * 100;
        const outside = 100 - prob;
        metrics.innerHTML = `
          <div class="ieee-metric"><span class="mk">指定区間</span><span class="mv">μ − ${kSigma}σ 〜 μ + ${kSigma}σ</span></div>
          <div class="ieee-metric"><span class="mk">区間内に収まる確率</span><span class="mv blue">${prob.toFixed(2)}%</span></div>
          <div class="ieee-metric"><span class="mk">両側（外側）の確率</span><span class="mv">${outside.toFixed(2)}%（片側 ${(outside / 2).toFixed(2)}%）</span></div>`;
        note.innerHTML = `正規分布では平均 μ から <b>±1σ に約 68.3%、±2σ に約 95.4%、±3σ に約 99.7%</b> のデータが収まります。品質管理（3σ法）や統計検定の基準として頻出です。`;
      } else {
        const z = (xScore - mu) / sigma;
        const upper = (1 - cdf(z)) * 100;
        const dev = 50 + 10 * z;
        metrics.innerHTML = `
          <div class="ieee-metric"><span class="mk">標準化得点 z = (x−μ)/σ</span><span class="mv blue">${z >= 0 ? '+' : ''}${z.toFixed(2)}</span></div>
          <div class="ieee-metric"><span class="mk">上位確率 P(X ≥ ${xScore})</span><span class="mv">${upper.toFixed(2)}%</span></div>
          <div class="ieee-metric"><span class="mk">偏差値（50 + 10z）</span><span class="mv">${dev.toFixed(1)}</span></div>`;
        note.innerHTML = `得点 ${xScore} を平均 ${mu}・標準偏差 ${sigma} で標準化すると <code>z = (${xScore} − ${mu}) / ${sigma} = ${z.toFixed(2)}</code>。標準正規分布 N(0, 1) に変換することで異なるテスト同士を比較できます。`;
      }
    }

    el.addEventListener('click', e => {
      const mb = e.target.closest('[data-mode]');
      if (mb) { mode = mb.dataset.mode; render(); return; }
      const kb = e.target.closest('[data-k]');
      if (kb) { kSigma = +kb.dataset.k; render(); }
    });
    el.addEventListener('input', e => {
      if (e.target.classList.contains('w-range')) {
        xScore = +e.target.value;
        render();
      }
    });
    render();
  });

  /* ---------- 4. 重み付きグラフ・隣接行列＆ダイクストラ法シミュレータ ---------- */
  Widgets.register('dijkstra', el => {
    const NODES = [
      { id: 'S', x: 52, y: 110 },
      { id: 'A', x: 164, y: 44 },
      { id: 'B', x: 164, y: 176 },
      { id: 'C', x: 300, y: 44 },
      { id: 'D', x: 300, y: 176 },
      { id: 'G', x: 416, y: 110 },
    ];
    const EDGES = [
      ['S', 'A', 2], ['S', 'B', 5], ['A', 'B', 2], ['A', 'C', 6],
      ['B', 'C', 3], ['B', 'D', 4], ['C', 'D', 1], ['C', 'G', 2], ['D', 'G', 5],
    ];
    const adj = {};
    NODES.forEach(n => { adj[n.id] = []; });
    EDGES.forEach(([u, v, w]) => { adj[u].push({ to: v, w }); adj[v].push({ to: u, w }); });

    let view = 'step'; // 'step' | 'matrix' | 'list'
    let dist, prev, fixed, active, logMsg, done;

    function reset() {
      dist = {}; prev = {}; fixed = new Set(); active = null; done = false;
      NODES.forEach(n => { dist[n.id] = n.id === 'S' ? 0 : Infinity; prev[n.id] = null; });
      logMsg = '初期状態：始点 S の暫定距離を 0、その他の頂点を ∞ に設定しました。「1ステップ」で未確定かつ最小距離の頂点を選びます。';
      render();
    }

    function step() {
      if (done) return false;
      let u = null, best = Infinity;
      for (const n of NODES) {
        if (!fixed.has(n.id) && dist[n.id] < best) { best = dist[n.id]; u = n.id; }
      }
      if (!u) { done = true; active = null; render(); return false; }
      active = u;
      fixed.add(u);
      const updates = [];
      for (const { to, w } of adj[u]) {
        if (fixed.has(to)) continue;
        const cand = dist[u] + w;
        if (cand < dist[to]) {
          const oldStr = dist[to] === Infinity ? '∞' : dist[to];
          dist[to] = cand;
          prev[to] = u;
          updates.push(`${to}: ${oldStr}→${cand}`);
        }
      }
      if (fixed.size === NODES.length) {
        done = true;
        const path = [];
        for (let cur = 'G'; cur; cur = prev[cur]) path.push(cur);
        path.reverse();
        logMsg = `全頂点が確定しました！ 最短経路：<b>${path.join(' → ')}</b>（総コスト <b class="blue">${dist.G}</b>）。`;
      } else {
        logMsg = `最小距離の未確定頂点 <b>${u}</b>（距離 ${dist[u]}）を確定。隣接頂点を緩和：${updates.length ? updates.join('、') : '更新なし'}。`;
      }
      render();
      return !done;
    }

    el.innerHTML = head(el.dataset.title || '重み付きグラフ：ダイクストラ法＆データ構造シミュレータ') + `
      <div class="w-row">
        <button type="button" class="w-btn pri" data-a="step">${icon('step', 14)} 1ステップ</button>
        <button type="button" class="w-btn" data-a="all">最後まで</button>
        <button type="button" class="w-btn" data-a="reset">${icon('reset', 14)} リセット</button>
        <button type="button" class="w-btn on" data-vw="step">距離表</button>
        <button type="button" class="w-btn" data-vw="matrix">隣接行列</button>
        <button type="button" class="w-btn" data-vw="list">隣接リスト</button>
      </div>
      <div class="dijk-grid">
        <div class="dijk-svg"></div>
        <div class="dijk-side"></div>
      </div>
      <div class="w-note"></div>`;

    const svgWrap = el.querySelector('.dijk-svg');
    const sideWrap = el.querySelector('.dijk-side');
    const note = el.querySelector('.w-note');

    function shortestEdgeSet() {
      const set = new Set();
      if (!fixed.has('G')) return set;
      for (let cur = 'G'; prev[cur]; cur = prev[cur]) {
        set.add([prev[cur], cur].sort().join('-'));
      }
      return set;
    }

    function render() {
      el.querySelectorAll('[data-vw]').forEach(b => b.classList.toggle('on', b.dataset.vw === view));
      const pos = Object.fromEntries(NODES.map(n => [n.id, n]));
      const pathEdges = shortestEdgeSet();

      const edgeSvg = EDGES.map(([u, v, w]) => {
        const key = [u, v].sort().join('-');
        const isPath = pathEdges.has(key);
        const mx = (pos[u].x + pos[v].x) / 2;
        const my = (pos[u].y + pos[v].y) / 2;
        return `<line x1="${pos[u].x}" y1="${pos[u].y}" x2="${pos[v].x}" y2="${pos[v].y}" stroke="${isPath ? 'var(--primary)' : 'var(--border-strong)'}" stroke-width="${isPath ? 4 : 2}"/>
          <circle cx="${mx}" cy="${my}" r="11" fill="var(--surface)" stroke="${isPath ? 'var(--primary)' : 'var(--border)'}" stroke-width="1.2"/>
          <text x="${mx}" y="${my + 4}" text-anchor="middle" font-family="var(--mono)" font-size="11.5" font-weight="700" fill="${isPath ? 'var(--primary)' : 'var(--ink)'}">${w}</text>`;
      }).join('');

      const nodeSvg = NODES.map(n => {
        const isFixed = fixed.has(n.id);
        const isAct = active === n.id;
        const dStr = dist[n.id] === Infinity ? '∞' : dist[n.id];
        return `<g>
          <circle cx="${n.x}" cy="${n.y}" r="22" fill="${isFixed ? 'var(--primary)' : 'var(--surface)'}" stroke="${isAct ? '#d97706' : 'var(--primary)'}" stroke-width="${isAct ? 4 : 2}"/>
          <text x="${n.x}" y="${n.y - 1}" text-anchor="middle" font-size="13.5" font-weight="800" fill="${isFixed ? '#fff' : 'var(--ink)'}">${n.id}</text>
          <text x="${n.x}" y="${n.y + 14}" text-anchor="middle" font-family="var(--mono)" font-size="11" font-weight="700" fill="${isFixed ? '#dbeafe' : 'var(--primary)'}">${dStr}</text>
        </g>`;
      }).join('');

      svgWrap.innerHTML = `<svg class="sim-svg" viewBox="0 0 468 220">${edgeSvg}${nodeSvg}</svg>`;

      if (view === 'step') {
        sideWrap.innerHTML = `<div class="table-wrap" style="margin:0"><table class="compact mono-t" style="min-width:0">
          <thead><tr><th>頂点</th><th>距離</th><th>直前</th><th>状態</th></tr></thead>
          <tbody>${NODES.map(n => `<tr>
            <td><b>${n.id}</b></td>
            <td>${dist[n.id] === Infinity ? '∞' : dist[n.id]}</td>
            <td>${prev[n.id] || '−'}</td>
            <td class="${fixed.has(n.id) ? 'blue' : 'muted'}">${fixed.has(n.id) ? '確定' : '未確定'}</td>
          </tr>`).join('')}</tbody></table></div>`;
      } else if (view === 'matrix') {
        const mat = {};
        EDGES.forEach(([u, v, w]) => { mat[u + v] = w; mat[v + u] = w; });
        sideWrap.innerHTML = `<div class="table-wrap" style="margin:0"><table class="compact mono-t" style="min-width:0">
          <thead><tr><th></th>${NODES.map(n => `<th>${n.id}</th>`).join('')}</tr></thead>
          <tbody>${NODES.map(r => `<tr><th>${r.id}</th>${NODES.map(c => `<td>${r.id === c.id ? '0' : (mat[r.id + c.id] ?? '−')}</td>`).join('')}</tr>`).join('')}</tbody>
        </table></div>`;
      } else {
        sideWrap.innerHTML = `<div class="code" style="margin:0;font-size:12.5px">${NODES.map(n =>
          `${n.id}: ` + adj[n.id].map(e => `${e.to}(${e.w})`).join(', ')
        ).join('\n')}</div>`;
      }
      note.innerHTML = logMsg;
    }

    el.addEventListener('click', e => {
      const vw = e.target.closest('[data-vw]');
      if (vw) { view = vw.dataset.vw; render(); return; }
      const a = e.target.closest('[data-a]');
      if (!a) return;
      if (a.dataset.a === 'step') step();
      if (a.dataset.a === 'all') { while (step()); }
      if (a.dataset.a === 'reset') reset();
    });
    reset();
    // 初期表示で最初の1ステップ（Sの確定とA,Bの更新）を見せて意味が即伝わる状態にする
    step();
  });
})();
