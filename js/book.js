/* 本の仕組み: 表紙・目次・ページ送り（横開き / 縦開き）・ページ番号で移動・栞 */
(function () {
  const PAGE_W = 800; // ページの論理幅（書き込みの座標はこの幅が基準）
  const $ = s => document.querySelector(s);
  const viewport = $('#viewport');
  const bookEl = $('#book');

  /* ---------- ページ一覧を作る ---------- */
  const pages = [];       // {id, kind, title, html, num, chapter, section}
  const byId = {};
  pages.push({ id: 'cover', kind: 'cover', title: '表紙' });
  pages.push({ id: 'toc', kind: 'toc', title: '目次' });
  let num = 0;
  for (const part of BOOK.parts) for (const ch of part.chapters) {
    ch.part = part;
    if (ch.intro) pages.push(Object.assign({ kind: 'content', chapter: ch, section: null, num: ++num }, ch.intro));
    for (const sec of ch.sections) for (const pg of (sec.pages || [])) {
      pages.push(Object.assign({ kind: 'content', chapter: ch, section: sec, num: ++num }, pg));
    }
  }
  pages.forEach((p, i) => { p.index = i; byId[p.id] = p; });
  const TOTAL = num;
  const firstContent = 2;

  const pageNo = id => (byId[id] && byId[id].num) || '';
  const sectionFirst = sec => (sec.pages && sec.pages.length ? byId[sec.pages[0].id] : null);
  const chapterFirst = ch => {
    if (ch.intro) return byId[ch.intro.id];
    for (const s of ch.sections) { const f = sectionFirst(s); if (f) return f; }
    return null;
  };

  /* ---------- 状態 ---------- */
  let mode = Prefs.get('mode', 'h');   // h: 横開き / v: 縦開き
  let theme = Prefs.get('theme', 'auto');
  let current = 0;
  let bookmarks = [];
  const BM_COLORS = ['#e5534b', '#e8a317', '#3fa34d', '#2f6fd6', '#8a5cd6'];

  /* ---------- 描画 ---------- */
  function esc(s) { return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }

  function fill(html) {
    return html.replace(/\{\{p:([\w-]+)\}\}/g, (_, id) => {
      const n = pageNo(id);
      return n ? `<a href="#" class="pref" data-goto="${id}">p.${n}</a>` : '（準備中）';
    });
  }

  function renderCover() {
    return `
      <div class="cover">
        <div class="cover-band"></div>
        <p class="cover-sub">応用情報技術者試験</p>
        <h1 class="cover-title">応用情報</h1>
        <p class="cover-lead">図と動くモデルで「考え方」と「解き方」から身につける教科書</p>
        <div class="cover-actions">
          <button class="btn primary" data-open="h">${icon('horiz')} 横開きで読む</button>
          <button class="btn primary" data-open="v">${icon('vert')} 縦開きで読む</button>
        </div>
        <div class="cover-resume" id="coverResume"></div>
        <ul class="cover-howto">
          <li><b>ページ番号</b>を上の欄に入れて Enter で、そのページへ移動できます。</li>
          <li><b>栞</b>（${icon('bookmark', 14)}）をはさむと、右端のつまみからすぐ移動できます。</li>
          <li>左の道具で<b>ペン・マーカー・テキスト</b>を選ぶと、ページに書き込めます。図を動かすときは「操作」（${icon('hand', 14)}）に戻します。</li>
          <li>書き込みと栞はこのブラウザの中だけに保存されます。右上の ︙ からバックアップできます。</li>
        </ul>
      </div>`;
  }

  function renderToc() {
    let h = '<h1 class="toc-title">目次</h1><div class="toc">';
    for (const part of BOOK.parts) {
      h += `<h2 class="toc-part">${esc(part.title)}</h2>`;
      for (const ch of part.chapters) {
        const f = chapterFirst(ch);
        h += `<div class="toc-ch ${f ? '' : 'todo'}">
          <a href="#" class="toc-row toc-chrow" ${f ? `data-goto="${f.id}"` : ''}>
            <span class="toc-no">第${ch.no}章</span><span class="toc-name">${esc(ch.title)}</span>
            <span class="toc-dots"></span><span class="toc-pg">${f ? f.num : '準備中'}</span></a>`;
        if (ch.intro) {
          h += `<a href="#" class="toc-row toc-page" data-goto="${ch.intro.id}"><span class="toc-name">${esc(ch.intro.title)}</span><span class="toc-dots"></span><span class="toc-pg">${byId[ch.intro.id].num}</span></a>`;
        }
        for (const s of ch.sections) {
          const sf = sectionFirst(s);
          h += `<div class="toc-sec ${sf ? '' : 'todo'}">
            <a href="#" class="toc-row toc-secrow" ${sf ? `data-goto="${sf.id}"` : ''}>
              <span class="toc-no">${s.no}</span><span class="toc-name">${esc(s.title)}</span>
              <span class="toc-dots"></span><span class="toc-pg">${sf ? sf.num : '準備中'}</span></a>`;
          for (const pg of (s.pages || [])) {
            h += `<a href="#" class="toc-row toc-page" data-goto="${pg.id}">
              ${pg.tag ? `<span class="tag tag-${pg.tag}">${esc(tagLabel(pg.tag))}</span>` : ''}
              <span class="toc-name">${esc(pg.title)}</span><span class="toc-dots"></span><span class="toc-pg">${byId[pg.id].num}</span></a>`;
          }
          h += '</div>';
        }
        h += '</div>';
      }
    }
    return h + '</div>';
  }
  function tagLabel(t) { return { exam: '出題', learn: '解説', ex: '演習', ans: '解答' }[t] || t; }

  function runningHead(p) {
    const ch = p.chapter;
    return `<div class="run-head"><span>第${ch.no}章 ${esc(ch.title)}</span>${p.section ? `<span>${p.section.no} ${esc(p.section.title)}</span>` : ''}</div>`;
  }

  function buildPage(p) {
    // wrap: 画面上の大きさ（縮小後）を持つ箱 / page: 幅 800px の本体（transform で縮小）
    const el = document.createElement('div');
    el.className = 'page-wrap wrap-' + p.kind;
    el.dataset.id = p.id;
    let inner;
    if (p.kind === 'cover') inner = renderCover();
    else if (p.kind === 'toc') inner = renderToc();
    else inner = runningHead(p) + `<article class="content">${fill(typeof p.html === 'function' ? p.html() : p.html)}</article>`;
    el.innerHTML = `<section class="page page-${p.kind}">
      <div class="page-ribbon" title="栞"></div>
      <div class="page-inner">${inner}</div>
      ${p.num ? `<div class="page-foot">${p.num}</div>` : ''}</section>`;
    p.el = el;
    p.pageEl = el.firstElementChild;
    return el;
  }

  let scale = 1;
  const ro = new ResizeObserver(entries => {
    for (const e of entries) {
      const page = e.target;
      page.parentElement.style.height = (page.offsetHeight * scale) + 'px';
      Annot.resize(page.parentElement.dataset.id);
    }
  });

  function buildAll() {
    bookEl.innerHTML = '';
    for (const p of pages) bookEl.appendChild(buildPage(p));
    for (const p of pages) { Widgets.init(p.pageEl); ro.observe(p.pageEl); }
    $('#pageTotal').textContent = '/ ' + TOTAL;
  }

  /* ---------- 大きさ ---------- */
  function fitScale() {
    const avail = viewport.clientWidth - (window.innerWidth < 700 ? 12 : 48);
    scale = Math.max(0.35, Math.min(1.25, avail / PAGE_W));
    document.documentElement.style.setProperty('--scale', scale.toFixed(4));
    for (const p of pages) p.el.style.height = (p.pageEl.offsetHeight * scale) + 'px';
    Annot.rescale();
  }

  /* ---------- 移動 ---------- */
  function goTo(i, opts) {
    opts = opts || {};
    i = Math.max(0, Math.min(pages.length - 1, i));
    const prev = current;
    current = i;
    if (mode === 'h') {
      for (const p of pages) p.el.classList.toggle('current', p.index === i);
      const el = pages[i].el;
      if (!opts.instant && prev !== i) {
        el.classList.remove('turn-l', 'turn-r');
        void el.offsetWidth;
        el.classList.add(i > prev ? 'turn-r' : 'turn-l');
      }
      viewport.scrollTop = 0;
      Annot.attach(pages[i].el, pages[i].id);
    } else if (!opts.fromScroll) {
      pages[i].el.scrollIntoView({ behavior: opts.instant ? 'auto' : 'smooth', block: 'start' });
    }
    Annot.setCurrent(pages[i].id);
    Prefs.set('last', pages[i].id);
    updateChrome();
  }
  const goId = id => { if (byId[id]) goTo(byId[id].index); };
  const prevPage = () => goTo(current - 1);
  const nextPage = () => goTo(current + 1);

  function updateChrome() {
    const p = pages[current];
    const input = $('#pageInput');
    if (document.activeElement !== input) {
      input.value = p.num || '';
      input.placeholder = p.kind === 'cover' ? '表紙' : p.kind === 'toc' ? '目次' : '';
    }
    $('#prevBtn').disabled = current === 0;
    $('#nextBtn').disabled = current === pages.length - 1;
    const on = bookmarks.some(b => b.pageId === p.id);
    const t = $('#bmToggle');
    t.innerHTML = icon(on ? 'bookmarkFill' : 'bookmark');
    t.classList.toggle('on', on);
    t.title = on ? 'このページの栞を外す（B）' : 'このページに栞をはさむ（B）';
    document.querySelectorAll('.bm-tab').forEach(el => el.classList.toggle('here', el.dataset.goto === p.id));
  }

  /* 縦開き: スクロール位置から今のページを判定 */
  let scrollRaf = 0;
  viewport.addEventListener('scroll', () => {
    if (mode !== 'v' || scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      const mid = viewport.getBoundingClientRect().top + viewport.clientHeight * 0.35;
      let found = 0;
      for (const p of pages) { if (p.el.getBoundingClientRect().top <= mid) found = p.index; else break; }
      if (found !== current) goTo(found, { fromScroll: true });
    });
  });

  /* 縦開き: 見えたページから書き込み層を用意 */
  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) Annot.attach(e.target, e.target.dataset.id);
  }, { root: viewport, rootMargin: '400px 0px' });

  function setMode(m, keep) {
    mode = m;
    Prefs.set('mode', m);
    document.body.dataset.mode = m;
    const b = $('#modeBtn');
    b.innerHTML = icon(m === 'h' ? 'horiz' : 'vert');
    b.title = m === 'h' ? '今は横開き（押すと縦開き）' : '今は縦開き（押すと横開き）';
    io.disconnect();
    if (m === 'v') pages.forEach(p => io.observe(p.el));
    requestAnimationFrame(() => { fitScale(); goTo(current, { instant: true }); });
  }

  /* ---------- テーマ ---------- */
  function applyTheme() {
    if (theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = theme;
    const b = $('#themeBtn');
    b.innerHTML = icon(theme === 'light' ? 'sun' : theme === 'dark' ? 'moon' : 'auto');
    b.title = 'テーマ: ' + ({ auto: '自動', light: 'ライト', dark: 'ダーク' }[theme]);
    Annot.redrawAll();
  }

  /* ---------- 栞 ---------- */
  async function loadBookmarks() {
    bookmarks = ((await Store.get('bookmarks')) || []).filter(b => byId[b.pageId]);
  }
  function saveBookmarks() { Store.set('bookmarks', bookmarks); renderBookmarks(); }

  function toggleBookmark() {
    const p = pages[current];
    const i = bookmarks.findIndex(b => b.pageId === p.id);
    if (i >= 0) { bookmarks.splice(i, 1); toast('栞を外しました'); }
    else {
      const color = BM_COLORS[bookmarks.length % BM_COLORS.length];
      bookmarks.push({ pageId: p.id, color, note: '', at: Date.now() });
      toast(`${p.num ? 'p.' + p.num : p.title} に栞をはさみました`);
    }
    saveBookmarks();
  }

  function renderBookmarks() {
    const sorted = bookmarks.slice().sort((a, b) => byId[a.pageId].index - byId[b.pageId].index);
    $('#bmTabs').innerHTML = sorted.map(b => {
      const p = byId[b.pageId];
      return `<button class="bm-tab" data-goto="${p.id}" style="--bm:${b.color}" title="${esc((p.num ? 'p.' + p.num + ' ' : '') + p.title + (b.note ? '\n' + b.note : ''))}">${p.num || p.title.slice(0, 2)}</button>`;
    }).join('');
    for (const p of pages) {
      const b = bookmarks.find(x => x.pageId === p.id);
      p.pageEl.classList.toggle('marked', !!b);
      if (b) p.pageEl.style.setProperty('--bm', b.color);
    }
    updateChrome();
    if (popKind === 'bm') openBmList();
  }

  /* ---------- ポップオーバー ---------- */
  const pop = $('#popover');
  let popKind = null;
  function openPop(kind, anchor, html) {
    popKind = kind;
    pop.innerHTML = html;
    pop.hidden = false;
    const r = anchor.getBoundingClientRect();
    const w = pop.offsetWidth;
    pop.style.top = (r.bottom + 6) + 'px';
    pop.style.left = Math.max(8, Math.min(window.innerWidth - w - 8, r.right - w)) + 'px';
  }
  function closePop() { pop.hidden = true; popKind = null; }

  function openBmList() {
    const sorted = bookmarks.slice().sort((a, b) => byId[a.pageId].index - byId[b.pageId].index);
    const rows = sorted.length ? sorted.map(b => {
      const p = byId[b.pageId];
      return `<div class="bm-row" data-id="${p.id}">
        <button class="bm-color" style="--bm:${b.color}" title="色を変える" data-act="color"></button>
        <a href="#" class="bm-go" data-goto="${p.id}"><b>${p.num ? 'p.' + p.num : ''}</b> ${esc(p.title)}</a>
        <button class="icon-btn sm" title="栞を外す" data-act="del">${icon('close', 16)}</button>
        <input class="bm-note" data-act="note" placeholder="メモ（例: ここ苦手）" value="${esc(b.note || '')}">
      </div>`;
    }).join('') : '<p class="muted">栞はまだありません。上の 栞ボタン か B キーで、今のページにはさめます。</p>';
    openPop('bm', $('#bmListBtn'), `<div class="pop-title">栞の一覧</div><div class="bm-list">${rows}</div>`);
  }

  pop.addEventListener('click', e => {
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const row = act.closest('.bm-row');
    if (row) {
      const b = bookmarks.find(x => x.pageId === row.dataset.id);
      if (act.dataset.act === 'del') { bookmarks = bookmarks.filter(x => x !== b); saveBookmarks(); }
      if (act.dataset.act === 'color') { b.color = BM_COLORS[(BM_COLORS.indexOf(b.color) + 1) % BM_COLORS.length]; saveBookmarks(); }
    }
    if (act.dataset.act === 'export') { closePop(); exportData(); }
    if (act.dataset.act === 'import') { closePop(); $('#importFile').click(); }
    if (act.dataset.act === 'wipe') { closePop(); wipeAll(); }
  });
  pop.addEventListener('change', e => {
    if (e.target.dataset.act !== 'note') return;
    const b = bookmarks.find(x => x.pageId === e.target.closest('.bm-row').dataset.id);
    b.note = e.target.value;
    Store.set('bookmarks', bookmarks);
    $('#bmTabs').querySelectorAll('.bm-tab').forEach(t => { if (t.dataset.goto === b.pageId) t.title = byId[b.pageId].title + (b.note ? '\n' + b.note : ''); });
  });
  document.addEventListener('pointerdown', e => {
    if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('#bmListBtn,#moreBtn')) closePop();
  });

  /* ---------- バックアップ ---------- */
  async function exportData() {
    const all = await Store.all();
    const data = { app: 'OyoExam', version: 1, exportedAt: new Date().toISOString(), data: all };
    const blob = new Blob([JSON.stringify(data)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `oyoexam-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $('#importFile').addEventListener('change', async e => {
    const f = e.target.files[0];
    e.target.value = '';
    if (!f) return;
    try {
      const j = JSON.parse(await f.text());
      if (j.app !== 'OyoExam' || !j.data) throw new Error('形式が違います');
      if (!confirm('今の書き込みと栞を、このバックアップの内容で置き換えます。よろしいですか？')) return;
      await Store.clear();
      for (const [k, v] of Object.entries(j.data)) await Store.set(k, v);
      location.reload();
    } catch (err) { toast('読み込めませんでした: ' + err.message); }
  });
  async function wipeAll() {
    if (!confirm('すべてのページの書き込みと栞を消します。元に戻せません。よろしいですか？')) return;
    await Store.clear();
    location.reload();
  }

  /* ---------- トースト ---------- */
  function toast(msg) {
    const t = document.createElement('div');
    t.className = 'toast';
    t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(() => t.classList.add('out'), 2200);
    setTimeout(() => t.remove(), 2600);
  }
  window.toast = toast;

  /* ---------- イベント ---------- */
  document.addEventListener('click', e => {
    const g = e.target.closest('[data-goto]');
    if (g) { e.preventDefault(); goId(g.dataset.goto); if (g.closest('#popover')) closePop(); return; }
    const o = e.target.closest('[data-open]');
    if (o) { setMode(o.dataset.open); goTo(1); return; }
    const r = e.target.closest('[data-resume]');
    if (r) { goId(r.dataset.resume); }
  });
  $('#brand').addEventListener('click', e => { e.preventDefault(); goTo(0); });
  $('#tocBtn').addEventListener('click', () => goTo(1));
  $('#prevBtn').addEventListener('click', prevPage);
  $('#nextBtn').addEventListener('click', nextPage);
  $('#bmToggle').addEventListener('click', toggleBookmark);
  $('#bmListBtn').addEventListener('click', () => (popKind === 'bm' ? closePop() : openBmList()));
  $('#modeBtn').addEventListener('click', () => setMode(mode === 'h' ? 'v' : 'h'));
  $('#themeBtn').addEventListener('click', () => {
    theme = { auto: 'light', light: 'dark', dark: 'auto' }[theme];
    Prefs.set('theme', theme);
    applyTheme();
  });
  $('#moreBtn').addEventListener('click', () => {
    if (popKind === 'more') return closePop();
    openPop('more', $('#moreBtn'), `
      <button class="menu-item" data-act="export">${icon('download', 18)} バックアップを書き出す</button>
      <button class="menu-item" data-act="import">${icon('upload', 18)} バックアップを読み込む</button>
      <button class="menu-item danger" data-act="wipe">${icon('trash', 18)} 書き込みと栞をすべて消す</button>`);
  });
  $('#jumpForm').addEventListener('submit', e => {
    e.preventDefault();
    const input = $('#pageInput');
    const v = input.value.trim().replace(/[０-９]/g, c => String.fromCharCode(c.charCodeAt(0) - 0xFEE0));
    const n = parseInt(v, 10);
    if (v === '' || v === '0') { goTo(1); }
    else if (n >= 1 && n <= TOTAL) { goTo(firstContent + n - 1); }
    else { toast(`ページは 1〜${TOTAL} で入力してください`); }
    input.blur();
    updateChrome();
  });
  $('#pageInput').addEventListener('focus', e => e.target.select());

  document.addEventListener('keydown', e => {
    const t = e.target;
    const typing = t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName);
    if ((e.ctrlKey || e.metaKey) && !typing) {
      if (e.key === 'z' && !e.shiftKey) { e.preventDefault(); Annot.undo(); }
      else if (e.key === 'y' || (e.key === 'z' && e.shiftKey) || e.key === 'Z') { e.preventDefault(); Annot.redo(); }
      return;
    }
    if (typing || e.altKey || e.ctrlKey || e.metaKey) return;
    if (e.key === 'Escape') { closePop(); return; }
    if (mode === 'h' && (e.key === 'ArrowRight' || e.key === 'PageDown')) { e.preventDefault(); nextPage(); }
    else if (mode === 'h' && (e.key === 'ArrowLeft' || e.key === 'PageUp')) { e.preventDefault(); prevPage(); }
    else if (e.key === 'b' || e.key === 'B') toggleBookmark();
    else if (e.key === 'g') { e.preventDefault(); $('#pageInput').focus(); }
    else Annot.key(e);
  });

  /* 横開き: スワイプでページをめくる（操作ツールのとき） */
  let sx = null, sy = 0;
  viewport.addEventListener('touchstart', e => {
    if (mode !== 'h' || document.body.dataset.tool !== 'hand' || e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  viewport.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest('.widget')) (dx < 0 ? nextPage : prevPage)();
    sx = null;
  });

  let lastVW = 0;
  new ResizeObserver(() => {
    if (viewport.clientWidth === lastVW) return;
    lastVW = viewport.clientWidth;
    fitScale();
  }).observe(viewport);

  /* ---------- 起動 ---------- */
  ['tocBtn:toc', 'prevBtn:prev', 'nextBtn:next', 'bmListBtn:bmList', 'moreBtn:more'].forEach(s => {
    const [id, ic] = s.split(':');
    $('#' + id).innerHTML = icon(ic);
  });
  (async function start() {
    buildAll();
    Annot.initTools();
    applyTheme();
    fitScale();
    await loadBookmarks();
    await Annot.load();
    renderBookmarks();
    const last = Prefs.get('last');
    if (last && byId[last] && byId[last].num) {
      $('#coverResume').innerHTML = `<button class="btn" data-resume="${last}">続きから読む（p.${byId[last].num} ${esc(byId[last].title)}）</button>`;
    }
    current = 0;
    setMode(mode);
  })();

  window.Book = { goTo, goId, pages, byId, PAGE_W, current: () => pages[current] };
})();
