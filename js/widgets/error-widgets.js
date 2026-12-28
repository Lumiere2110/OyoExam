/* 1-4 向けシミュレーション: 桁落ち（Cancellation）と情報落ち（Loss of trailing digits） */
(function () {
  const { head } = Widgets.util;

  function roundSig(val, digits) {
    if (val === 0) return 0;
    return Number(val.toPrecision(digits));
  }

  function fmtSig(val, digits) {
    if (val === 0) return '0';
    return val.toPrecision(digits);
  }

  Widgets.register('error-sim', el => {
    let tab = 'cancel'; // 'cancel' | 'loss'
    let digits = 5;
    let aVal = 10000;
    let epsVal = 0.001;

    el.innerHTML = head(el.dataset.title || '数値計算の誤差シミュレータ（桁落ち・情報落ち）') + `
      <div class="w-tabs">
        <button type="button" class="w-btn pri" data-tab="cancel">① 桁落ち（近い数の引き算）</button>
        <button type="button" class="w-btn" data-tab="loss">② 情報落ち（大小差の大きい足し算）</button>
      </div>
      <div class="err-controls"></div>
      <div class="err-body"></div>
      <div class="w-note"></div>`;

    const ctrl = el.querySelector('.err-controls');
    const body = el.querySelector('.err-body');
    const note = el.querySelector('.w-note');

    function renderCancel() {
      ctrl.innerHTML = `
        <div class="w-row">
          <label>有効桁数（仮数部の桁数）</label>
          ${[4, 5, 6, 7].map(d => `<button type="button" class="w-btn ${digits === d ? 'on' : ''}" data-d="${d}">${d}桁</button>`).join('')}
        </div>
        <div class="w-row">
          <label>計算対象 √(a+1) − √a の a</label>
          ${[100, 1000, 10000].map(a => `<button type="button" class="w-btn ${aVal === a ? 'on' : ''}" data-a="${a}">a = ${a}</button>`).join('')}
        </div>`;

      const trueVal = 1 / (Math.sqrt(aVal + 1) + Math.sqrt(aVal));
      const s1 = roundSig(Math.sqrt(aVal + 1), digits);
      const s2 = roundSig(Math.sqrt(aVal), digits);
      const naive = roundSig(s1 - s2, digits);
      const naiveRelErr = Math.abs(naive - trueVal) / trueVal * 100;

      const denom = roundSig(s1 + s2, digits);
      const improved = roundSig(1 / denom, digits);
      const impRelErr = Math.abs(improved - trueVal) / trueVal * 100;

      const s1Str = fmtSig(s1, digits);
      const s2Str = fmtSig(s2, digits);
      let sameLen = 0;
      while (sameLen < s1Str.length && sameLen < s2Str.length && s1Str[sameLen] === s2Str[sameLen]) sameLen++;

      const highlightCancel = str =>
        `<span class="err-lost">${str.slice(0, sameLen)}</span><span class="err-keep">${str.slice(sameLen)}</span>`;

      body.innerHTML = `
        <div class="err-grid">
          <div class="err-card bad">
            <h4 class="red">そのまま計算：√(${aVal}+1) − √${aVal}</h4>
            <div class="err-digits">${highlightCancel(s1Str)}</div>
            <div class="err-digits">− ${highlightCancel(s2Str)}</div>
            <div style="margin-top:6px;font-family:var(--mono)">結果：<b>${naive}</b></div>
            <div style="font-size:12.5px;margin-top:4px">真の値との相対誤差：<b class="red">${naiveRelErr.toFixed(2)}%</b></div>
          </div>
          <div class="err-card good">
            <h4 class="green">回避策（有理化）：1 / (√(${aVal}+1) + √${aVal})</h4>
            <div class="err-digits" style="font-size:14.5px">1 ÷ (${s1Str} + ${s2Str})</div>
            <div class="err-digits" style="font-size:14.5px">= 1 ÷ ${fmtSig(denom, digits)}</div>
            <div style="margin-top:6px;font-family:var(--mono)">結果：<b>${improved}</b></div>
            <div style="font-size:12.5px;margin-top:4px">真の値との相対誤差：<b class="green">${impRelErr.toFixed(4)}%</b></div>
          </div>
        </div>
        <div class="muted" style="font-size:12.5px;font-family:var(--mono)">参考（高精度値）：${trueVal.toPrecision(9)}</div>`;

      note.innerHTML = naive === 0
        ? `有効桁数 ${digits} 桁では上位桁がすべて打ち消し合い、結果が <b class="red">0</b> になってしまいました（完全な桁落ち）。式を有理化して引き算をなくすと高精度を保てます。`
        : `上位の同じ桁（赤の取消線）が引き算で消滅し、有効桁数が大幅に減っています。引き算を足し算に変形（有理化）するだけで誤差を劇的に抑えられます。`;
    }

    function renderLoss() {
      const N = 1000;
      const big = 100;
      ctrl.innerHTML = `
        <div class="w-row">
          <label>有効桁数（仮数部の桁数）</label>
          ${[4, 5, 6].map(d => `<button type="button" class="w-btn ${digits === d ? 'on' : ''}" data-d="${d}">${d}桁</button>`).join('')}
        </div>
        <div class="w-row">
          <label>微小値 ε（${big} に ε を ${N} 回加算）</label>
          ${[0.0001, 0.001, 0.01].map(ep => `<button type="button" class="w-btn ${epsVal === ep ? 'on' : ''}" data-e="${ep}">ε = ${ep}</button>`).join('')}
        </div>`;

      const trueSum = big + epsVal * N;
      // 大きい数から順に加算（情報落ちが発生）
      let accNaive = roundSig(big, digits);
      for (let i = 0; i < N; i++) accNaive = roundSig(accNaive + epsVal, digits);

      // 小さい数どうしを先に加算してから大きい数へ加算（回避策）
      let smallSum = 0;
      for (let i = 0; i < N; i++) smallSum = roundSig(smallSum + epsVal, digits);
      const accAsc = roundSig(smallSum + big, digits);

      const errNaive = Math.abs(accNaive - trueSum);
      const errAsc = Math.abs(accAsc - trueSum);

      const shiftCols = Math.round(Math.log10(big / epsVal));
      body.innerHTML = `
        <div class="err-grid">
          <div class="err-card bad">
            <h4 class="red">大きい数から加算：100 + ε + ε + …（${N}回）</h4>
            <div style="font-family:var(--mono);font-size:13px">桁合わせで ε は右へ <b>${shiftCols} 桁</b>シフト → 有効桁 ${digits} 桁から外れる</div>
            <div style="margin-top:8px;font-family:var(--mono);font-size:15px">結果：<b>${accNaive}</b>（真値 ${trueSum}）</div>
            <div style="font-size:12.5px;margin-top:4px">絶対誤差：<b class="red">${errNaive.toFixed(4)}</b></div>
          </div>
          <div class="err-card good">
            <h4 class="green">回避策（小さい順に加算）：(ε×${N}回) + 100</h4>
            <div style="font-family:var(--mono);font-size:13px">先に微小値合計 = <b>${smallSum}</b> を作ってから +100</div>
            <div style="margin-top:8px;font-family:var(--mono);font-size:15px">結果：<b>${accAsc}</b>（真値 ${trueSum}）</div>
            <div style="font-size:12.5px;margin-top:4px">絶対誤差：<b class="green">${errAsc.toFixed(4)}</b></div>
          </div>
        </div>`;

      note.innerHTML = errNaive > 0
        ? `1回ごとの <code>${big} + ${epsVal}</code> で小数部の下位桁が仮数部に収まらず捨てられたため、${N}回足しても <b>${accNaive}</b> のままになりました（情報落ち）。<b>絶対値の小さい順に足す</b>と回避できます。`
        : `この桁数（${digits}桁）と ε = ${epsVal} の組合せでは情報落ちせずに収まっています。桁数を減らすか ε をさらに小さくして違いを確認してください。`;
    }

    function render() {
      el.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('pri', b.dataset.tab === tab));
      if (tab === 'cancel') renderCancel();
      else renderLoss();
    }

    el.addEventListener('click', e => {
      const tb = e.target.closest('[data-tab]');
      if (tb) { tab = tb.dataset.tab; render(); return; }
      const db = e.target.closest('[data-d]');
      if (db) { digits = +db.dataset.d; render(); return; }
      const ab = e.target.closest('[data-a]');
      if (ab) { aVal = +ab.dataset.a; render(); return; }
      const eb = e.target.closest('[data-e]');
      if (eb) { epsVal = +eb.dataset.e; render(); return; }
    });
    render();
  });
})();
