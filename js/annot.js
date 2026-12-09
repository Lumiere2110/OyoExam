/* 書き込み: ペン・マーカー・消しゴム・テキストボックス（ページごとに保存） */
(function () {
  const TOOLS = [
    { id: 'hand', label: '操作（図を動かす・スクロール）', key: 'h' },
    { id: 'pen', label: 'ペン', key: 'p' },
    { id: 'marker', label: 'マーカー', key: 'm' },
    { id: 'eraser', label: '消しゴム（線をなぞって消す）', key: 'e' },
    { id: 'text', label: 'テキスト（押した場所に文字を書く）', key: 't' },
  ];
  const COLORS = {
    pen: [['ink', '黒'], ['#d93b30', '赤'], ['#2563c9', '青'], ['#1e8a3e', '緑'], ['#d97a00', 'オレンジ'], ['#8a4fd6', '紫']],
    marker: [['#ffe14d', '黄'], ['#ff8fb8', 'ピンク'], ['#7ee08a', '緑'], ['#7cc4ff', '青'], ['#ffb066', 'オレンジ']],
    text: [['ink', '黒'], ['#d93b30', '赤'], ['#2563c9', '青'], ['#1e8a3e', '緑']],
  };
  const SIZES = { pen: [2, 4, 7], marker: [12, 20, 30], eraser: [10, 20, 36], text: [14, 18, 24] };

  const state = {
    tool: 'hand',
    color: Prefs.get('colors', { pen: 'ink', marker: '#ffe14d', text: 'ink' }),
    size: Prefs.get('sizes', { pen: 1, marker: 1, eraser: 1, text: 1 }),
  };
  const data = {};      // pageId -> {strokes:[], texts:[]}
  const layers = {};    // pageId -> {page, canvas, ctx, tl, k}
  const hist = {};      // pageId -> {undo:[], redo:[]}
  let currentId = null;

  const get = id => (data[id] = data[id] || { strokes: [], texts: [] });
  const H = id => (hist[id] = hist[id] || { undo: [], redo: [] });
  function snapshot(id) {
    const h = H(id);
    h.undo.push(JSON.stringify(get(id)));
    if (h.undo.length > 100) h.undo.shift();
    h.redo.length = 0;
  }
  const saveTimers = {};
  function save(id) {
    clearTimeout(saveTimers[id]);
    saveTimers[id] = setTimeout(() => {
      const d = get(id);
      if (!d.strokes.length && !d.texts.length) Store.del('annot:' + id);
      else Store.set('annot:' + id, d);
    }, 300);
  }

  function inkColor() { return getComputedStyle(document.documentElement).getPropertyValue('--ink').trim() || '#222'; }
  const resolve = c => (c === 'ink' ? inkColor() : c);

  /* ---------- 層の用意 ---------- */
  function attach(wrap, id) {
    if (layers[id]) return;
    const page = wrap.querySelector('.page');
    const annot = document.createElement('div');
    annot.className = 'annot';
    annot.innerHTML = '<canvas></canvas><div class="tlayer"></div>';
    page.appendChild(annot);
    const L = { page, annot, canvas: annot.firstChild, tl: annot.lastChild, k: 1 };
    L.ctx = L.canvas.getContext('2d');
    layers[id] = L;
    bindPointer(L, id);
    resize(id);
    renderTexts(id);
  }

  function scaleNow() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--scale')) || 1; }

  function resize(id) {
    const L = layers[id];
    if (!L) return;
    const w = L.page.offsetWidth, h = L.page.offsetHeight;
    let k = (window.devicePixelRatio || 1) * scaleNow();
    k = Math.min(k, Math.sqrt(16e6 / (w * h)));  // 大きすぎるキャンバスを避ける
    L.k = k;
    L.canvas.width = Math.round(w * k);
    L.canvas.height = Math.round(h * k);
    L.canvas.style.width = w + 'px';
    L.canvas.style.height = h + 'px';
    draw(id);
  }

  /* ---------- 線を描く ---------- */
  function strokePath(ctx, pts) {
    ctx.beginPath();
    if (pts.length === 1) { ctx.moveTo(pts[0][0], pts[0][1]); ctx.lineTo(pts[0][0] + 0.01, pts[0][1]); return; }
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length - 1; i++) {
      const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
      ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
    }
    const last = pts[pts.length - 1];
    ctx.lineTo(last[0], last[1]);
  }
  function draw(id) {
    const L = layers[id];
    if (!L) return;
    const ctx = L.ctx;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, L.canvas.width, L.canvas.height);
    ctx.setTransform(L.k, 0, 0, L.k, 0, 0);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    const list = get(id).strokes.concat(live && live.id === id ? [live.s] : []);
    for (const s of list) {
      ctx.globalAlpha = s.tool === 'marker' ? 0.38 : 1;
      ctx.globalCompositeOperation = s.tool === 'marker' ? 'multiply' : 'source-over';
      ctx.strokeStyle = resolve(s.color);
      ctx.lineWidth = s.w;
      strokePath(ctx, s.pts);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';
  }

  let live = null;
  let raf = 0;
  function redrawSoon(id) { if (!raf) raf = requestAnimationFrame(() => { raf = 0; draw(id); }); }

  function localPoint(L, e) {
    const r = L.page.getBoundingClientRect();
    const s = r.width / L.page.offsetWidth;
    return [Math.round((e.clientX - r.left) / s * 10) / 10, Math.round((e.clientY - r.top) / s * 10) / 10];
  }

  function distSeg(p, a, b) {
    const dx = b[0] - a[0], dy = b[1] - a[1];
    const l2 = dx * dx + dy * dy;
    let t = l2 ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / l2 : 0;
    t = Math.max(0, Math.min(1, t));
    return Math.hypot(p[0] - a[0] - t * dx, p[1] - a[1] - t * dy);
  }
  function eraseAt(id, p, r, snapped) {
    const d = get(id);
    const keep = d.strokes.filter(s => {
      const rr = r + s.w / 2;
      if (s.pts.length === 1) return Math.hypot(p[0] - s.pts[0][0], p[1] - s.pts[0][1]) > rr;
      for (let i = 1; i < s.pts.length; i++) if (distSeg(p, s.pts[i - 1], s.pts[i]) <= rr) return false;
      return true;
    });
    if (keep.length !== d.strokes.length) {
      if (!snapped.done) { snapshot(id); snapped.done = true; }
      d.strokes = keep;
      draw(id);
      save(id);
    }
  }

  function bindPointer(L, id) {
    const cv = L.canvas;
    let erasing = null;
    cv.addEventListener('pointerdown', e => {
      const tool = state.tool;
      if (tool === 'hand') return;
      if (e.button && e.button !== 0) return;
      e.preventDefault();
      setCurrent(id);
      const p = localPoint(L, e);
      if (tool === 'text') { addText(id, p); return; }
      cv.setPointerCapture(e.pointerId);
      if (tool === 'eraser') {
        erasing = { done: false };
        eraseAt(id, p, SIZES.eraser[state.size.eraser], erasing);
        return;
      }
      live = { id, s: { tool, color: state.color[tool], w: SIZES[tool][state.size[tool]], pts: [p] } };
      redrawSoon(id);
    });
    cv.addEventListener('pointermove', e => {
      if (erasing) { eraseAt(id, localPoint(L, e), SIZES.eraser[state.size.eraser], erasing); return; }
      if (!live || live.id !== id) return;
      const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
      for (const ev of evs) {
        const p = localPoint(L, ev);
        const last = live.s.pts[live.s.pts.length - 1];
        if (Math.hypot(p[0] - last[0], p[1] - last[1]) >= 1.2) live.s.pts.push(p);
      }
      redrawSoon(id);
    });
    const end = () => {
      if (erasing) { erasing = null; return; }
      if (!live || live.id !== id) return;
      snapshot(id);
      get(id).strokes.push(live.s);
      live = null;
      draw(id);
      save(id);
      updateUndoButtons();
    };
    cv.addEventListener('pointerup', end);
    cv.addEventListener('pointercancel', end);
  }

  /* ---------- テキストボックス ---------- */
  function addText(id, p) {
    snapshot(id);
    const t = { id: 't' + Date.now().toString(36), x: p[0], y: p[1] - 12, text: '', color: state.color.text, size: SIZES.text[state.size.text] };
    get(id).texts.push(t);
    renderTexts(id);
    const el = layers[id].tl.querySelector(`[data-tid="${t.id}"] .tbox-body`);
    el.focus();
  }

  function renderTexts(id) {
    const L = layers[id];
    if (!L) return;
    L.tl.innerHTML = '';
    for (const t of get(id).texts) {
      const box = document.createElement('div');
      box.className = 'tbox';
      box.dataset.tid = t.id;
      box.style.left = t.x + 'px';
      box.style.top = t.y + 'px';
      box.style.setProperty('--tc', resolve(t.color));
      box.style.fontSize = t.size + 'px';
      if (t.w) box.style.width = t.w + 'px';
      box.innerHTML = `<div class="tbox-bar"><span class="tbox-grip" title="ドラッグで移動">⋮⋮</span><button class="tbox-del" title="このテキストを消す">${icon('close', 12)}</button></div><div class="tbox-body"></div>`;
      const body = box.querySelector('.tbox-body');
      body.textContent = t.text;
      body.contentEditable = state.tool === 'text' ? 'plaintext-only' : 'false';
      if (body.contentEditable !== 'plaintext-only' && state.tool === 'text') body.contentEditable = 'true';
      let snapped = false;
      body.addEventListener('focus', () => { snapped = false; setCurrent(id); });
      body.addEventListener('input', () => {
        if (!snapped) { snapshot(id); snapped = true; }
        t.text = body.innerText.replace(/\n$/, '');
        save(id);
      });
      body.addEventListener('blur', () => {
        if (!t.text.trim()) { const d = get(id); d.texts = d.texts.filter(x => x !== t); box.remove(); save(id); }
      });
      box.querySelector('.tbox-del').addEventListener('click', () => {
        snapshot(id);
        const d = get(id); d.texts = d.texts.filter(x => x !== t);
        box.remove(); save(id); updateUndoButtons();
      });
      const grip = box.querySelector('.tbox-grip');
      grip.addEventListener('pointerdown', e => {
        e.preventDefault();
        grip.setPointerCapture(e.pointerId);
        const start = localPoint(L, e), ox = t.x, oy = t.y;
        let moved = false;
        const mv = ev => {
          const p = localPoint(L, ev);
          if (!moved) { snapshot(id); moved = true; }
          t.x = Math.max(0, ox + p[0] - start[0]);
          t.y = Math.max(0, oy + p[1] - start[1]);
          box.style.left = t.x + 'px';
          box.style.top = t.y + 'px';
        };
        const up = () => { grip.removeEventListener('pointermove', mv); grip.removeEventListener('pointerup', up); if (moved) save(id); };
        grip.addEventListener('pointermove', mv);
        grip.addEventListener('pointerup', up);
      });
      L.tl.appendChild(box);
    }
  }

  /* ---------- 元に戻す / やり直す ---------- */
  function restore(id, json) {
    data[id] = JSON.parse(json);
    draw(id);
    renderTexts(id);
    save(id);
  }
  function undo() {
    if (!currentId) return;
    const h = H(currentId);
    if (!h.undo.length) return;
    h.redo.push(JSON.stringify(get(currentId)));
    restore(currentId, h.undo.pop());
    updateUndoButtons();
  }
  function redo() {
    if (!currentId) return;
    const h = H(currentId);
    if (!h.redo.length) return;
    h.undo.push(JSON.stringify(get(currentId)));
    restore(currentId, h.redo.pop());
    updateUndoButtons();
  }
  function clearPage() {
    if (!currentId) return;
    const d = get(currentId);
    if (!d.strokes.length && !d.texts.length) { toast('このページには書き込みがありません'); return; }
    if (!confirm('このページの書き込みをすべて消しますか？（元に戻す で戻せます）')) return;
    snapshot(currentId);
    data[currentId] = { strokes: [], texts: [] };
    draw(currentId); renderTexts(currentId); save(currentId); updateUndoButtons();
  }

  /* ---------- 道具パネル ---------- */
  const toolsEl = document.getElementById('tools');
  function renderTools() {
    const t = state.tool;
    let h = '<div class="tool-group">';
    for (const tl of TOOLS) {
      h += `<button class="tool-btn ${t === tl.id ? 'on' : ''}" data-tool="${tl.id}" title="${tl.label}（${tl.key.toUpperCase()}）" aria-label="${tl.label}">${icon(tl.id)}</button>`;
    }
    h += '</div>';
    if (COLORS[t]) {
      h += '<div class="tool-group colors">';
      for (const [c, name] of COLORS[t]) {
        h += `<button class="swatch ${state.color[t] === c ? 'on' : ''} ${t === 'marker' ? 'mk' : ''}" data-color="${c}" title="${name}" aria-label="${name}" style="--sw:${c === 'ink' ? 'var(--ink)' : c}"></button>`;
      }
      h += '</div>';
    }
    if (SIZES[t]) {
      h += '<div class="tool-group sizes">';
      SIZES[t].forEach((s, i) => {
        const d = t === 'text' ? [8, 11, 15][i] : t === 'pen' ? [4, 7, 11][i] : [7, 11, 16][i];
        h += `<button class="size-btn ${state.size[t] === i ? 'on' : ''}" data-size="${i}" title="${['細い', 'ふつう', '太い'][i]}"><span style="width:${d}px;height:${d}px"></span></button>`;
      });
      h += '</div>';
    }
    h += `<div class="tool-group">
      <button class="tool-btn" data-act="undo" title="元に戻す（Ctrl+Z）" aria-label="元に戻す">${icon('undo')}</button>
      <button class="tool-btn" data-act="redo" title="やり直す（Ctrl+Y）" aria-label="やり直す">${icon('redo')}</button>
      <button class="tool-btn" data-act="clear" title="このページの書き込みを消す" aria-label="このページの書き込みを消す">${icon('trash')}</button>
    </div>`;
    toolsEl.innerHTML = h;
    updateUndoButtons();
  }
  function updateUndoButtons() {
    const h = currentId ? H(currentId) : { undo: [], redo: [] };
    const u = toolsEl.querySelector('[data-act="undo"]'), r = toolsEl.querySelector('[data-act="redo"]');
    if (u) u.disabled = !h.undo.length;
    if (r) r.disabled = !h.redo.length;
  }
  function setTool(t) {
    state.tool = t;
    document.body.dataset.tool = t;
    renderTools();
    for (const id in layers) {
      layers[id].tl.querySelectorAll('.tbox-body').forEach(b => { b.contentEditable = t === 'text' ? 'true' : 'false'; });
    }
    if (document.activeElement && document.activeElement.classList.contains('tbox-body') && t !== 'text') document.activeElement.blur();
  }
  toolsEl.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.tool) setTool(b.dataset.tool);
    else if (b.dataset.color) { state.color[state.tool] = b.dataset.color; Prefs.set('colors', state.color); renderTools(); }
    else if (b.dataset.size) { state.size[state.tool] = +b.dataset.size; Prefs.set('sizes', state.size); renderTools(); }
    else if (b.dataset.act === 'undo') undo();
    else if (b.dataset.act === 'redo') redo();
    else if (b.dataset.act === 'clear') clearPage();
  });

  function setCurrent(id) { currentId = id; updateUndoButtons(); }

  window.Annot = {
    initTools() { setTool('hand'); },
    async load() {
      const all = await Store.all();
      for (const k in all) if (k.startsWith('annot:')) data[k.slice(6)] = all[k];
      for (const id in layers) { draw(id); renderTexts(id); }
    },
    attach, setCurrent, undo, redo,
    resize,
    rescale() { for (const id in layers) resize(id); },
    redrawAll() { for (const id in layers) { draw(id); renderTexts(id); } },
    key(e) {
      const t = TOOLS.find(x => x.key === e.key.toLowerCase());
      if (t) setTool(t.id);
    },
  };
})();
