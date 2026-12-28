/* 本のUI: 表紙・階層目次・サイドバーナビ・ページ送り・用語集/重要事項モーダル・確認問題採点・学習進捗・栞 */
(function () {
  const PAGE_W = 800;
  const $ = s => document.querySelector(s);
  const esc = Renderer.esc;
  const viewport = $('#viewport');
  const bookEl = $('#book');
  const drawerEl = $('#navDrawer');

  const subject = Textbook.getActiveSubject();
  const contentPages = Textbook.collectPages(subject.id);

  const pages = [
    { id: 'cover', kind: 'cover', title: '表紙' },
    { id: 'toc', kind: 'toc', title: '目次' },
  ].concat(contentPages);

  const byId = {};
  pages.forEach((p, i) => { p.index = i; byId[p.id] = p; });
  const TOTAL = contentPages.length;
  const firstContent = 2;

  /* 確認問題（即時採点対象）ID一覧と用語出現ページ索引を自動生成 */
  const gradedQuizIds = [];
  const termPageMap = {};
  for (const pg of contentPages) {
    const rawStr = JSON.stringify(pg.blocks || []);
    for (const m of rawStr.matchAll(/\{\{term:([\w-]+)(?:\|[^}]+)?\}\}/g)) {
      const tid = m[1];
      termPageMap[tid] = termPageMap[tid] || [];
      if (!termPageMap[tid].includes(pg.id)) termPageMap[tid].push(pg.id);
    }
    for (const b of (pg.blocks || [])) {
      if (b.type === 'quiz' && b.id && b.choices && b.choices.length && b.answer) {
        gradedQuizIds.push(b.id);
      }
    }
  }

  const pageNo = id => (byId[id] && byId[id].num) || '';
  const sectionFirst = sec => (sec.pages && sec.pages.length ? byId[sec.pages[0].id] : null);
  const chapterPages = ch => {
    const out = [];
    if (ch.intro) out.push(byId[ch.intro.id]);
    for (const s of (ch.sections || [])) for (const pg of (s.pages || [])) out.push(byId[pg.id]);
    return out.filter(Boolean);
  };
  const chapterFirst = ch => {
    const list = chapterPages(ch);
    return list.length ? list[0] : null;
  };

  /* ---------- 状態 ---------- */
  let mode = Prefs.get('mode', 'h');
  let theme = Prefs.get('theme', 'auto');
  let navOpen = Prefs.get('navOpen', window.innerWidth >= 1180);
  let current = 0;
  let bookmarks = [];
  const BM_COLORS = ['#1e40af', '#b91c1c', '#157347', '#b45309', '#6d28d9'];

  function tagLabel(t) {
    return { exam: '出題', learn: '解説', ex: '演習', ans: '解答' }[t] || t;
  }

  /* ---------- 表紙 ---------- */
  function renderCover() {
    const chCount = subject.parts.reduce((acc, p) => acc + p.chapters.length, 0);
    const termCount = Object.keys(subject.glossary || {}).length;
    const kpCount = Textbook.collectKeyPoints(subject.id).length;
    return `
      <div class="cover">
        <div class="cover-band"></div>
        <div class="cover-kicker">DIGITAL TEXTBOOK ｜ 大学レベル・専門試験対応</div>
        <h1 class="cover-title">${esc(subject.title)}</h1>
        <p class="cover-lead">${esc(subject.subtitle)}</p>
        <div class="cover-actions">
          <button class="btn primary" data-open="h">${icon('horiz', 18)} 横開きで読む</button>
          <button class="btn" data-open="v">${icon('vert', 18)} 縦スクロールで読む</button>
        </div>
        <div class="cover-ref-links">
          <button type="button" class="btn sm" data-modal="glossary">${icon('glossary', 15)} 用語集（${termCount}語）</button>
          <button type="button" class="btn sm" data-modal="keypoints">${icon('keyPoints', 15)} 重要事項・公式一覧（${kpCount}件）</button>
        </div>
        <div class="cover-resume" id="coverResume"></div>
        <div class="progress-panel" id="coverProgress"></div>
        <div class="cover-stats">
          <div class="stat-card"><b>全${chCount}章</b><span>体系シラバス</span></div>
          <div class="stat-card"><b>${TOTAL}p</b><span>公開ページ数</span></div>
          <div class="stat-card"><b>${termCount}語</b><span>登録専門用語</span></div>
        </div>
        <ul class="cover-howto">
          <li>左上の<b>目次ドロワー</b>（${icon('sidebar', 14)}）から章・節へ移動でき、読了ページには緑のチェックが付きます。</li>
          <li>本文中の<span class="term-ref" style="pointer-events:none">点線付きの専門用語</span>を押すと定義を確認でき、上の<b>用語集／重要事項一覧</b>から横断検索できます。</li>
          <li>各節の<b>確認問題</b>は選択肢をクリックすると即時採点され、学習進捗が自動保存されます。</li>
          <li><b>ペン・マーカー・テキスト</b>による書き込み・栞・学習進捗は右上の ︙ から JSON バックアップできます。</li>
        </ul>
      </div>`;
  }

  function renderCoverProgress() {
    const box = $('#coverProgress');
    if (!box) return;
    const s = Progress.summary(contentPages, gradedQuizIds);
    box.innerHTML = `
      <div class="progress-row">
        <span>学習進捗（読了ページ）</span>
        <span>${s.readCount} / ${s.totalPages} ページ（${s.readPct}%）</span>
      </div>
      <div class="progress-track"><div class="progress-fill" style="width:${s.readPct}%"></div></div>
      <div class="progress-sub">
        <span>確認問題 正答：<b>${s.correctCount} / ${s.totalQuizzes} 問</b>（解答済み ${s.answeredCount} 問）</span>
        <span>ブラウザに自動保存</span>
      </div>`;
  }

  /* ---------- 目次ページ ---------- */
  function renderToc() {
    let h = `<div class="toc-header"><h1 class="toc-title">目次</h1><p class="toc-sub">${esc(subject.title)} 全19章シラバス（クリックで該当ページへ移動）</p></div><div class="toc">`;
    for (const part of subject.parts) {
      h += `<h2 class="toc-part">${esc(part.title)}</h2>`;
      for (const ch of part.chapters) {
        const f = chapterFirst(ch);
        const chPgs = chapterPages(ch);
        const doneN = chPgs.filter(p => Progress.isRead(p.id)).length;
        h += `<div class="toc-ch ${f ? '' : 'todo'}">
          <a href="#" class="toc-row toc-chrow" ${f ? `data-goto="${f.id}"` : ''}>
            <span class="toc-no">第${ch.no}章</span><span class="toc-name">${esc(ch.title)}</span>
            ${chPgs.length && doneN ? `<span class="ch-prog">${doneN}/${chPgs.length}</span>` : ''}
            <span class="toc-dots"></span><span class="toc-pg">${f ? 'p.' + f.num : '準備中'}</span></a>`;
        if (ch.intro) {
          const isDone = Progress.isRead(ch.intro.id);
          h += `<a href="#" class="toc-row toc-page" data-goto="${ch.intro.id}">
            ${isDone ? '<span class="done-dot" title="読了">✓</span>' : ''}
            <span class="tag tag-exam">導入</span><span class="toc-name">${esc(ch.intro.title)}</span>
            <span class="toc-dots"></span><span class="toc-pg">p.${byId[ch.intro.id].num}</span></a>`;
        }
        for (const s of (ch.sections || [])) {
          const sf = sectionFirst(s);
          h += `<div class="toc-sec ${sf ? '' : 'todo'}">
            <a href="#" class="toc-row toc-secrow" ${sf ? `data-goto="${sf.id}"` : ''}>
              <span class="toc-no">${esc(s.no)}</span><span class="toc-name">${esc(s.title)}</span>
              <span class="toc-dots"></span><span class="toc-pg">${sf ? 'p.' + sf.num : '準備中'}</span></a>`;
          for (const pg of (s.pages || [])) {
            const isDone = Progress.isRead(pg.id);
            h += `<a href="#" class="toc-row toc-page" data-goto="${pg.id}">
              ${isDone ? '<span class="done-dot" title="読了">✓</span>' : ''}
              ${pg.tag ? `<span class="tag tag-${pg.tag}">${esc(tagLabel(pg.tag))}</span>` : ''}
              <span class="toc-name">${esc(pg.title)}</span><span class="toc-dots"></span><span class="toc-pg">p.${byId[pg.id].num}</span></a>`;
          }
          h += '</div>';
        }
        h += '</div>';
      }
    }
    return h + '</div>';
  }

  /* ---------- サイドバー階層目次 ---------- */
  function renderDrawer() {
    let h = '';
    for (const part of subject.parts) {
      h += `<div class="nav-part">${esc(part.title)}</div>`;
      for (const ch of part.chapters) {
        const f = chapterFirst(ch);
        const chPgs = chapterPages(ch);
        const doneN = chPgs.filter(p => Progress.isRead(p.id)).length;
        h += `<div class="nav-ch ${f ? '' : 'todo'}">
          <button type="button" class="nav-ch-btn" ${f ? `data-goto="${f.id}"` : 'disabled'}>
            <span class="nav-ch-no">Ch.${ch.no}</span><span>${esc(ch.title)}</span>
            ${chPgs.length && doneN ? `<span class="ch-prog">${doneN}/${chPgs.length}</span>` : ''}
          </button>`;
        if (f) {
          h += '<div class="nav-sec-list">';
          if (ch.intro) {
            const done = Progress.isRead(ch.intro.id);
            h += `<a href="#" class="nav-link" data-goto="${ch.intro.id}">${done ? '<span class="done-dot">✓</span>' : ''}<span>章の全体像</span><span class="nav-pg">p.${byId[ch.intro.id].num}</span></a>`;
          }
          for (const s of (ch.sections || [])) {
            const sf = sectionFirst(s);
            h += `<a href="#" class="nav-link sec-head ${sf ? '' : 'todo'}" ${sf ? `data-goto="${sf.id}"` : ''}><span>${esc(s.no)} ${esc(s.title)}</span></a>`;
            for (const pg of (s.pages || [])) {
              const done = Progress.isRead(pg.id);
              h += `<a href="#" class="nav-link" data-goto="${pg.id}">${done ? '<span class="done-dot">✓</span>' : ''}<span>${esc(pg.title)}</span><span class="nav-pg">p.${byId[pg.id].num}</span></a>`;
            }
          }
          h += '</div>';
        }
        h += '</div>';
      }
    }
    $('#navBody').innerHTML = h;
    updateChrome();
  }

  function refreshProgressUI() {
    renderCoverProgress();
    renderDrawer();
    const tocPage = byId.toc;
    if (tocPage && tocPage.pageEl) {
      const inner = tocPage.pageEl.querySelector('.page-inner');
      if (inner) inner.innerHTML = renderToc();
    }
    for (const p of contentPages) {
      if (!p.pageEl) continue;
      const btn = p.pageEl.querySelector('[data-read-toggle]');
      if (btn) {
        const done = Progress.isRead(p.id);
        btn.classList.toggle('done', done);
        btn.innerHTML = done ? `${icon('check', 13)} 読了済み` : '読了にする';
      }
    }
  }

  function applyDrawer() {
    drawerEl.hidden = !navOpen;
    $('#navBtn').classList.toggle('on', navOpen);
    requestAnimationFrame(() => fitScale());
  }

  /* ---------- 確認問題の即時採点＆復元 ---------- */
  function syncQuizCard(container, quizId) {
    const saved = Progress.getQuiz(quizId);
    const correct = container.dataset.correct;
    const fb = document.querySelector(`[data-quiz-fb="${quizId}"]`);
    const st = document.querySelector(`[data-qstatus="${quizId}"]`);
    container.querySelectorAll('.choice-btn').forEach(btn => {
      btn.classList.remove('is-correct', 'is-wrong');
      if (!saved) return;
      if (btn.dataset.k === correct) btn.classList.add('is-correct');
      else if (btn.dataset.k === saved.selected && saved.status === 'wrong') btn.classList.add('is-wrong');
    });
    if (fb) {
      if (!saved) {
        fb.className = 'quiz-feedback';
        fb.innerHTML = '';
      } else if (saved.status === 'correct') {
        fb.className = 'quiz-feedback ok';
        fb.innerHTML = `<span>✓ 正解です！（選択：${esc(saved.selected)}）</span><button type="button" class="quiz-retry" data-quiz-reset="${esc(quizId)}">解き直す</button>`;
      } else {
        fb.className = 'quiz-feedback ng';
        fb.innerHTML = `<span>✗ 不正解（選択：${esc(saved.selected)} ／ 正解：${esc(correct)}）解説を確認しましょう</span><button type="button" class="quiz-retry" data-quiz-reset="${esc(quizId)}">解き直す</button>`;
      }
    }
    if (st) {
      if (!saved) { st.className = 'q-status'; st.textContent = ''; }
      else if (saved.status === 'correct') { st.className = 'q-status ok'; st.textContent = '✓ 正解済み'; }
      else { st.className = 'q-status ng'; st.textContent = '要復習'; }
    }
  }

  function restoreAllQuizzes() {
    document.querySelectorAll('.choices-interactive[data-quiz-id]').forEach(el => {
      syncQuizCard(el, el.dataset.quizId);
    });
  }

  /* ---------- 用語集・重要事項モーダル（Phase 2） ---------- */
  const modalBackdrop = $('#modalBackdrop');
  const modalEl = $('#refModal');
  let modalState = { kind: null, query: '', chapter: 'all', kpKind: 'all' };

  function openRefModal(kind) {
    modalState = { kind, query: '', chapter: 'all', kpKind: 'all' };
    renderRefModal();
    modalBackdrop.hidden = false;
    const inp = modalEl.querySelector('.ref-search');
    if (inp) setTimeout(() => inp.focus(), 20);
  }

  function closeRefModal() {
    modalBackdrop.hidden = true;
    modalState.kind = null;
  }

  function activeChapters() {
    const list = [];
    for (const part of subject.parts) {
      for (const ch of part.chapters) {
        if (chapterFirst(ch)) list.push(ch);
      }
    }
    return list;
  }

  function renderRefModal() {
    const chs = activeChapters();
    const isGlossary = modalState.kind === 'glossary';
    const title = isGlossary ? '専門用語集（検索・章フィルタ）' : '重要事項・公式・定理一覧';

    let filters = `<button type="button" class="ref-chip ${modalState.chapter === 'all' ? 'on' : ''}" data-mch="all">すべての章</button>` +
      chs.map(c => `<button type="button" class="ref-chip ${modalState.chapter === c.id ? 'on' : ''}" data-mch="${c.id}">第${c.no}章 ${esc(c.title)}</button>`).join('');

    if (!isGlossary) {
      const kinds = [['all', '全種別'], ['formula', '公式'], ['theorem', '定理・法則'], ['definition', '定義・ルール']];
      filters += '<span style="width:100%;height:0"></span>' +
        kinds.map(([k, lbl]) => `<button type="button" class="ref-chip ${modalState.kpKind === k ? 'on' : ''}" data-mkind="${k}">${lbl}</button>`).join('');
    }

    const q = modalState.query.trim().toLowerCase();
    let bodyHtml = '';

    if (isGlossary) {
      const terms = Object.values(subject.glossary || {}).filter(t => {
        if (modalState.chapter !== 'all' && t.chapter !== modalState.chapter) return false;
        if (!q) return true;
        return [t.term, t.reading, t.short, t.detail].some(v => String(v || '').toLowerCase().includes(q));
      });
      bodyHtml = terms.length ? terms.map(t => {
        const refPages = (termPageMap[t.id] || []).filter(pid => byId[pid]);
        const links = refPages.map(pid => `<a href="#" class="ref-jump" data-goto="${pid}">p.${byId[pid].num} ${esc(byId[pid].title)}</a>`).join('');
        return `<div class="ref-item">
          <div class="ref-item-head">
            <span class="ref-item-title">${esc(t.term)}</span>
            ${t.reading ? `<span class="ref-item-sub">（${esc(t.reading)}）</span>` : ''}
          </div>
          <div class="ref-item-desc"><b>要点：</b>${esc(t.short)}</div>
          ${t.detail ? `<div class="ref-item-detail">${esc(t.detail)}</div>` : ''}
          ${links ? `<div class="ref-item-links"><span class="muted" style="font-size:12px">出現ページ：</span>${links}</div>` : ''}
        </div>`;
      }).join('') : '<p class="muted">該当する用語が見つかりませんでした。</p>';
    } else {
      const kps = Textbook.collectKeyPoints(subject.id).filter(k => {
        if (modalState.chapter !== 'all' && k.chapter.id !== modalState.chapter) return false;
        if (modalState.kpKind !== 'all' && k.kind !== modalState.kpKind) return false;
        if (!q) return true;
        return [k.label, k.summary, k.chapter.title].some(v => String(v || '').toLowerCase().includes(q));
      });
      const kindMeta = { formula: ['公式', 'lv-basic'], theorem: ['定理・法則', 'lv-lo'], definition: ['定義', 'lv-pm'] };
      bodyHtml = kps.length ? kps.map(k => {
        const [klbl, kcls] = kindMeta[k.kind] || ['重要', 'lv-basic'];
        return `<div class="ref-item">
          <div class="ref-item-head">
            <span class="lv ${kcls}">${klbl}</span>
            <span class="ref-item-title">${esc(k.label)}</span>
            <span class="ref-item-sub">第${k.chapter.no}章${k.section ? ' ' + k.section.no : ''}</span>
          </div>
          <div class="ref-item-desc">${esc(k.summary)}</div>
          <div class="ref-item-links">
            <a href="#" class="ref-jump" data-goto="${k.pageId}">p.${k.pageNum} 解説ページへ移動 →</a>
          </div>
        </div>`;
      }).join('') : '<p class="muted">該当する重要事項が見つかりませんでした。</p>';
    }

    modalEl.innerHTML = `
      <div class="ref-modal-head">
        <h2 class="ref-modal-title">${title}</h2>
        <button type="button" class="icon-btn sm" data-mclose title="閉じる" aria-label="閉じる">${icon('close', 18)}</button>
      </div>
      <div class="ref-modal-bar">
        <input type="search" class="ref-search" placeholder="${isGlossary ? '用語名・読み・キーワードで検索（例: 補数, 正規分布, ダイクストラ）' : '公式名・キーワードで検索（例: IEEE 754, ド・モルガン, ベイズ）'}" value="${esc(modalState.query)}">
        <div class="ref-filters">${filters}</div>
      </div>
      <div class="ref-modal-body">${bodyHtml}</div>`;
  }

  modalBackdrop.addEventListener('click', e => {
    if (e.target === modalBackdrop || e.target.closest('[data-mclose]')) { closeRefModal(); return; }
    const chBtn = e.target.closest('[data-mch]');
    if (chBtn) { modalState.chapter = chBtn.dataset.mch; renderRefModal(); return; }
    const kBtn = e.target.closest('[data-mkind]');
    if (kBtn) { modalState.kpKind = kBtn.dataset.mkind; renderRefModal(); return; }
    const go = e.target.closest('[data-goto]');
    if (go) { e.preventDefault(); closeRefModal(); goId(go.dataset.goto); }
  });
  modalBackdrop.addEventListener('input', e => {
    if (!e.target.classList.contains('ref-search')) return;
    modalState.query = e.target.value;
    const pos = e.target.selectionStart;
    renderRefModal();
    const inp = modalEl.querySelector('.ref-search');
    if (inp) { inp.focus(); inp.setSelectionRange(pos, pos); }
  });

  /* ---------- ページ構築 ---------- */
  function runningHead(p) {
    const ch = p.chapter;
    const done = Progress.isRead(p.id);
    return `<div class="run-head">
      <span class="crumb-ch">第${ch.no}章 ${esc(ch.title)}</span>
      <span>${p.section ? `${esc(p.section.no)} ${esc(p.section.title)}` : '章のガイダンス'}</span>
      <button type="button" class="read-toggle ${done ? 'done' : ''}" data-read-toggle="${esc(p.id)}">${done ? `${icon('check', 13)} 読了済み` : '読了にする'}</button>
    </div>`;
  }

  function buildPage(p) {
    const el = document.createElement('div');
    el.className = 'page-wrap wrap-' + p.kind;
    el.dataset.id = p.id;
    let inner;
    if (p.kind === 'cover') inner = renderCover();
    else if (p.kind === 'toc') inner = renderToc();
    else {
      const ctx = { pageNo, getTerm: id => Textbook.getTerm(id, subject.id) };
      inner = runningHead(p) + `<article class="content">${Renderer.renderPageContent(p, ctx)}</article>`;
    }
    const prevTarget = p.index > 0 ? pages[p.index - 1] : null;
    const nextTarget = p.index < pages.length - 1 ? pages[p.index + 1] : null;
    const footer = p.num
      ? `<div class="page-foot">
          <button type="button" class="page-nav-btn" ${prevTarget ? `data-goto="${prevTarget.id}"` : 'disabled'}>← 前へ</button>
          <span>${p.num} / ${TOTAL}</span>
          <button type="button" class="page-nav-btn" ${nextTarget ? `data-goto="${nextTarget.id}"` : 'disabled'}>次へ →</button>
        </div>`
      : '';
    el.innerHTML = `<section class="page page-${p.kind}">
      <div class="page-ribbon" title="栞"></div>
      <div class="page-inner">${inner}</div>
      ${footer}</section>`;
    p.el = el;
    p.pageEl = el.firstElementChild;
    return el;
  }

  let scale = 1;
  const ro = new ResizeObserver(entries => {
    for (const e of entries) {
      const page = e.target;
      if (window.innerWidth >= 768) {
        page.parentElement.style.height = (page.offsetHeight * scale) + 'px';
      } else {
        page.parentElement.style.height = '';
      }
      Annot.resize(page.parentElement.dataset.id);
    }
  });

  function buildAll() {
    bookEl.innerHTML = '';
    for (const p of pages) bookEl.appendChild(buildPage(p));
    for (const p of pages) { Widgets.init(p.pageEl); ro.observe(p.pageEl); }
    $('#pageTotal').textContent = '/ ' + TOTAL;
    renderCoverProgress();
    renderDrawer();
    restoreAllQuizzes();
  }

  function fitScale() {
    if (window.innerWidth < 768) {
      scale = 1;
      document.documentElement.style.setProperty('--scale', '1');
      for (const p of pages) p.el.style.height = '';
      Annot.rescale();
      return;
    }
    const avail = viewport.clientWidth - 40;
    scale = Math.max(0.68, Math.min(1.12, avail / PAGE_W));
    document.documentElement.style.setProperty('--scale', scale.toFixed(4));
    for (const p of pages) p.el.style.height = (p.pageEl.offsetHeight * scale) + 'px';
    Annot.rescale();
  }

  /* ---------- ページ移動 ---------- */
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
    if (window.innerWidth < 768 && navOpen && !opts.fromScroll) {
      navOpen = false;
      applyDrawer();
    }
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
    document.querySelectorAll('#navBody .nav-link').forEach(el => el.classList.toggle('active', el.dataset.goto === p.id));
  }

  let scrollRaf = 0;
  viewport.addEventListener('scroll', () => {
    if (mode !== 'v' || scrollRaf) return;
    scrollRaf = requestAnimationFrame(() => {
      scrollRaf = 0;
      const mid = viewport.getBoundingClientRect().top + viewport.clientHeight * 0.3;
      let found = 0;
      for (const p of pages) { if (p.el.getBoundingClientRect().top <= mid) found = p.index; else break; }
      if (found !== current) goTo(found, { fromScroll: true });
    });
  });

  const io = new IntersectionObserver(entries => {
    for (const e of entries) if (e.isIntersecting) Annot.attach(e.target, e.target.dataset.id);
  }, { root: viewport, rootMargin: '400px 0px' });

  function setMode(m) {
    mode = m;
    Prefs.set('mode', m);
    document.body.dataset.mode = m;
    const b = $('#modeBtn');
    b.innerHTML = icon(m === 'h' ? 'horiz' : 'vert');
    b.title = m === 'h' ? '横開き表示（押すと縦スクロールへ切替）' : '縦スクロール表示（押すと横開きへ切替）';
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

  /* ---------- ポップオーバー（栞・用語解説・その他） ---------- */
  const pop = $('#popover');
  let popKind = null;
  function openPop(kind, anchor, html) {
    popKind = kind;
    pop.innerHTML = html;
    pop.hidden = false;
    const r = anchor.getBoundingClientRect();
    const w = pop.offsetWidth;
    const h = pop.offsetHeight;
    let top = r.bottom + 8;
    if (top + h > window.innerHeight - 12) top = Math.max(8, r.top - h - 8);
    const left = Math.max(8, Math.min(window.innerWidth - w - 8, r.left));
    pop.style.top = top + 'px';
    pop.style.left = left + 'px';
  }
  function closePop() { pop.hidden = true; popKind = null; }

  function openTermPop(termId, anchor) {
    const t = Textbook.getTerm(termId, subject.id);
    if (!t) return;
    openPop('term', anchor, `
      <div class="pop-title">${esc(t.term)}${t.reading ? ` <span class="muted" style="font-weight:500;font-size:12px">（${esc(t.reading)}）</span>` : ''}</div>
      <div style="padding:4px 8px;font-size:13.5px;line-height:1.7">
        <p style="margin:0 0 6px"><b>要点：</b>${esc(t.short)}</p>
        ${t.detail ? `<p style="margin:0 0 8px;color:var(--muted)">${esc(t.detail)}</p>` : ''}
        <button type="button" class="btn sm" data-open-glossary="${esc(t.term)}">用語集で詳しく見る</button>
      </div>`);
  }

  function openBmList() {
    const sorted = bookmarks.slice().sort((a, b) => byId[a.pageId].index - byId[b.pageId].index);
    const rows = sorted.length ? sorted.map(b => {
      const p = byId[b.pageId];
      return `<div class="bm-row" data-id="${p.id}">
        <button class="bm-color" style="--bm:${b.color}" title="色を変える" data-act="color"></button>
        <a href="#" class="bm-go" data-goto="${p.id}"><b>${p.num ? 'p.' + p.num : ''}</b> ${esc(p.title)}</a>
        <button class="icon-btn sm" title="栞を外す" data-act="del">${icon('close', 16)}</button>
        <input class="bm-note" data-act="note" placeholder="メモ（例: ここ復習）" value="${esc(b.note || '')}">
      </div>`;
    }).join('') : '<p class="muted">栞はまだありません。上の栞ボタンまたは B キーで登録できます。</p>';
    openPop('bm', $('#bmListBtn'), `<div class="pop-title">栞の一覧</div><div class="bm-list">${rows}</div>`);
  }

  pop.addEventListener('click', e => {
    const og = e.target.closest('[data-open-glossary]');
    if (og) {
      closePop();
      modalState = { kind: 'glossary', query: og.dataset.openGlossary, chapter: 'all', kpKind: 'all' };
      renderRefModal();
      modalBackdrop.hidden = false;
      return;
    }
    const act = e.target.closest('[data-act]');
    if (!act) return;
    const row = act.closest('.bm-row');
    if (row) {
      const b = bookmarks.find(x => x.pageId === row.dataset.id);
      if (act.dataset.act === 'del') { bookmarks = bookmarks.filter(x => x !== b); saveBookmarks(); }
      if (act.dataset.act === 'color') { b.color = BM_COLORS[(BM_COLORS.indexOf(b.color) + 1) % BM_COLORS.length]; saveBookmarks(); }
    }
    if (act.dataset.act === 'glossary') { closePop(); openRefModal('glossary'); }
    if (act.dataset.act === 'keypoints') { closePop(); openRefModal('keypoints'); }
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
    if (!pop.hidden && !pop.contains(e.target) && !e.target.closest('#bmListBtn,#moreBtn,.term-ref')) closePop();
  });

  /* ---------- バックアップ（書き込み・栞・学習進捗） ---------- */
  async function exportData() {
    const all = await Store.all();
    const data = {
      app: 'OyoExam',
      version: 3,
      exportedAt: new Date().toISOString(),
      data: all,
      progress: Progress.exportData(),
    };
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
      if (!confirm('今の書き込み・栞・学習進捗を、このバックアップの内容で置き換えます。よろしいですか？')) return;
      await Store.clear();
      for (const [k, v] of Object.entries(j.data)) await Store.set(k, v);
      if (j.progress) Progress.importData(j.progress);
      location.reload();
    } catch (err) { toast('読み込めませんでした: ' + err.message); }
  });
  async function wipeAll() {
    if (!confirm('すべてのページの書き込み・栞・学習進捗を消します。元に戻せません。よろしいですか？')) return;
    await Store.clear();
    Progress.clearAll();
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

  /* ---------- グローバルクリック＆ショートカット ---------- */
  document.addEventListener('click', e => {
    const termBtn = e.target.closest('.term-ref[data-term]');
    if (termBtn) { e.preventDefault(); openTermPop(termBtn.dataset.term, termBtn); return; }

    const modalTrigger = e.target.closest('[data-modal]');
    if (modalTrigger) { e.preventDefault(); openRefModal(modalTrigger.dataset.modal); return; }

    const readBtn = e.target.closest('[data-read-toggle]');
    if (readBtn) {
      e.preventDefault();
      const pid = readBtn.dataset.readToggle;
      const done = Progress.toggleRead(pid);
      refreshProgressUI();
      toast(done ? '読了として記録しました' : '読了マークを外しました');
      return;
    }

    const choiceBtn = e.target.closest('.choice-btn');
    if (choiceBtn) {
      const box = choiceBtn.closest('.choices-interactive');
      if (!box) return;
      const qid = box.dataset.quizId;
      const correct = box.dataset.correct;
      const selected = choiceBtn.dataset.k;
      const status = selected === correct ? 'correct' : 'wrong';
      Progress.setQuiz(qid, { status, selected });
      syncQuizCard(box, qid);
      const card = box.closest('.q');
      const det = card && card.querySelector('.quiz-toggle');
      if (det) det.open = true;
      renderCoverProgress();
      return;
    }

    const retryBtn = e.target.closest('[data-quiz-reset]');
    if (retryBtn) {
      const qid = retryBtn.dataset.quizReset;
      Progress.clearQuiz(qid);
      const box = document.querySelector(`.choices-interactive[data-quiz-id="${qid}"]`);
      if (box) syncQuizCard(box, qid);
      renderCoverProgress();
      return;
    }

    const g = e.target.closest('[data-goto]');
    if (g && !g.closest('#modalBackdrop')) { e.preventDefault(); goId(g.dataset.goto); if (g.closest('#popover')) closePop(); return; }
    const o = e.target.closest('[data-open]');
    if (o) { setMode(o.dataset.open); goTo(1); return; }
    const r = e.target.closest('[data-resume]');
    if (r) { goId(r.dataset.resume); }
  });

  $('#brand').addEventListener('click', e => { e.preventDefault(); goTo(0); });
  $('#navBtn').addEventListener('click', () => { navOpen = !navOpen; Prefs.set('navOpen', navOpen); applyDrawer(); });
  $('#navCloseBtn').addEventListener('click', () => { navOpen = false; Prefs.set('navOpen', false); applyDrawer(); });
  $('#tocBtn').addEventListener('click', () => goTo(1));
  $('#glossaryBtn').addEventListener('click', () => openRefModal('glossary'));
  $('#keypointsBtn').addEventListener('click', () => openRefModal('keypoints'));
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
      <button class="menu-item" data-act="glossary">${icon('glossary', 18)} 専門用語集を開く</button>
      <button class="menu-item" data-act="keypoints">${icon('keyPoints', 18)} 重要事項・公式一覧</button>
      <button class="menu-item" data-act="export">${icon('download', 18)} バックアップを書き出す</button>
      <button class="menu-item" data-act="import">${icon('upload', 18)} バックアップを読み込む</button>
      <button class="menu-item danger" data-act="wipe">${icon('trash', 18)} 書き込み・栞・進捗をすべて消す</button>`);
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
    if (e.key === 'Escape') {
      if (!modalBackdrop.hidden) { closeRefModal(); return; }
      closePop();
      return;
    }
    if (!modalBackdrop.hidden) return;
    if ((e.ctrlKey || e.metaKey) && !typing) {
      if (e.key === 'z' && !e.shiftKey) { e.preventDefault(); Annot.undo(); }
      else if (e.key === 'y' || (e.key === 'z' && e.shiftKey) || e.key === 'Z') { e.preventDefault(); Annot.redo(); }
      return;
    }
    if (typing || e.altKey || e.ctrlKey || e.metaKey) return;
    if (mode === 'h' && (e.key === 'ArrowRight' || e.key === 'PageDown')) { e.preventDefault(); nextPage(); }
    else if (mode === 'h' && (e.key === 'ArrowLeft' || e.key === 'PageUp')) { e.preventDefault(); prevPage(); }
    else if (e.key === 'b' || e.key === 'B') toggleBookmark();
    else if (e.key === 'g') { e.preventDefault(); $('#pageInput').focus(); }
    else Annot.key(e);
  });

  /* 横開きスワイプ */
  let sx = null, sy = 0;
  viewport.addEventListener('touchstart', e => {
    if (mode !== 'h' || document.body.dataset.tool !== 'hand' || e.touches.length !== 1) { sx = null; return; }
    sx = e.touches[0].clientX; sy = e.touches[0].clientY;
  }, { passive: true });
  viewport.addEventListener('touchend', e => {
    if (sx === null) return;
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5 && !e.target.closest('.widget,.table-wrap')) {
      (dx < 0 ? nextPage : prevPage)();
    }
    sx = null;
  });

  let lastVW = 0;
  new ResizeObserver(() => {
    if (viewport.clientWidth === lastVW) return;
    lastVW = viewport.clientWidth;
    fitScale();
  }).observe(viewport);

  /* ---------- 起動 ---------- */
  [
    'navBtn:sidebar', 'navCloseBtn:close', 'tocBtn:toc',
    'glossaryBtn:glossary', 'keypointsBtn:keyPoints',
    'prevBtn:prev', 'nextBtn:next', 'bmListBtn:bmList', 'moreBtn:more',
  ].forEach(s => {
    const [id, ic] = s.split(':');
    const el = $('#' + id);
    if (el) el.innerHTML = icon(ic);
  });

  (async function start() {
    buildAll();
    Annot.initTools();
    applyTheme();
    applyDrawer();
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

  window.Book = { goTo, goId, pages, byId, PAGE_W, current: () => pages[current], openRefModal };
})();
