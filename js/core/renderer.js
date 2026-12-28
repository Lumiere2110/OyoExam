/*
  構造化教材ブロック → HTML レンダラ
  - コールアウト / 数式（記号定義・適用条件・単位・意味補足） / 図解 / 具体例 / 確認問題 / 用語初出補足
*/
(function () {
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    }[c]));
  }

  function formatInline(raw, ctx) {
    if (raw == null) return '';
    let s = String(raw);
    // ページ参照: {{p:pageId}}
    s = s.replace(/\{\{p:([\w-]+)\}\}/g, (_, id) => {
      const n = ctx.pageNo(id);
      return n ? `<a href="#" class="pref" data-goto="${esc(id)}">p.${n}</a>` : '<span class="muted">（準備中）</span>';
    });
    // 専門用語参照: {{term:id}} または {{term:id|表示名}}
    s = s.replace(/\{\{term:([\w-]+)(?:\|([^}]+))?\}\}/g, (_, id, label) => {
      const term = ctx.getTerm(id);
      if (!term) return esc(label || id);
      const text = label || term.term;
      const first = !ctx.seenTerms.has(id);
      ctx.seenTerms.add(id);
      const btn = `<button type="button" class="term-ref" data-term="${esc(id)}" title="${esc(term.short)}">${esc(text)}</button>`;
      return first && term.short ? `${btn}<span class="term-gloss">（${esc(term.short)}）</span>` : btn;
    });
    return s;
  }

  function renderFormula(b, ctx) {
    const condHtml = b.condition ? `<span class="formula-cond">適用条件：${formatInline(b.condition, ctx)}</span>` : '';
    const symsHtml = (b.symbols && b.symbols.length)
      ? `<div class="formula-syms">${b.symbols.map(s =>
        `<span class="fsym">${s.sym}</span><span class="fdesc">${formatInline(s.desc, ctx)}</span><span class="funit">${esc(s.unit || '')}</span>`
      ).join('')}</div>`
      : '';
    const noteHtml = b.note ? `<p class="formula-note">${formatInline(b.note, ctx)}</p>` : '';
    return `<div class="formula-card">
      <div class="formula-head"><span>${esc(b.label || '公式')}</span>${condHtml}</div>
      <div class="formula-expr">${b.expr}</div>
      ${(symsHtml || noteHtml) ? `<div class="formula-meta">${symsHtml}${noteHtml}</div>` : ''}
    </div>`;
  }

  function renderCallout(b, ctx) {
    const kind = b.kind || 'think';
    let inner = '';
    if (b.body) inner += `<p>${formatInline(b.body, ctx)}</p>`;
    if (b.paragraphs) inner += b.paragraphs.map(p => `<p>${formatInline(p, ctx)}</p>`).join('');
    if (b.items && b.items.length) {
      const tag = b.steps ? 'ol class="steps"' : (b.ordered ? 'ol' : 'ul');
      const end = (b.steps || b.ordered) ? 'ol' : 'ul';
      inner += `<${tag}>${b.items.map(it => `<li>${formatInline(it, ctx)}</li>`).join('')}</${end}>`;
    }
    if (b.code) inner += `<div class="code">${esc(b.code)}</div>`;
    if (b.after) inner += `<p>${formatInline(b.after, ctx)}</p>`;
    return `<div class="box ${esc(kind)}"><div class="box-t">${esc(b.title || '')}</div>${inner}</div>`;
  }

  function renderTable(b, ctx) {
    const cls = [b.mono ? 'mono-t' : '', b.compact ? 'compact' : ''].filter(Boolean).join(' ');
    const align = b.colAlign || [];
    const ths = (b.headers || []).map((h, i) => `<th class="${align[i] || ''}">${formatInline(h, ctx)}</th>`).join('');
    const trs = (b.rows || []).map(row =>
      `<tr>${row.map((cell, i) => {
        if (cell && typeof cell === 'object') {
          const tag = cell.th ? 'th' : 'td';
          return `<${tag} class="${cell.cls || align[i] || ''}">${formatInline(cell.text, ctx)}</${tag}>`;
        }
        return `<td class="${align[i] || ''}">${formatInline(cell, ctx)}</td>`;
      }).join('')}</tr>`
    ).join('');
    return `<div class="table-wrap"><table${cls ? ` class="${cls}"` : ''}>${ths ? `<thead><tr>${ths}</tr></thead>` : ''}<tbody>${trs}</tbody></table></div>`;
  }

  function renderExample(b, ctx) {
    const prob = b.problem ? `<p><b>問題：</b>${formatInline(b.problem, ctx)}</p>` : '';
    const steps = (b.steps && b.steps.length)
      ? `<ol class="steps">${b.steps.map(st => `<li>${formatInline(st, ctx)}</li>`).join('')}</ol>`
      : '';
    const code = b.code ? `<div class="code">${esc(b.code)}</div>` : '';
    const res = b.result ? `<div class="example-result">答え：${formatInline(b.result, ctx)}</div>` : '';
    const note = b.note ? `<p class="muted" style="font-size:13.5px;margin-top:8px">${formatInline(b.note, ctx)}</p>` : '';
    return `<div class="example-card">
      <div class="example-head"><span class="example-badge">具体例</span><span>${esc(b.title)}</span></div>
      <div class="example-body">${prob}${steps}${code}${res}${note}</div>
    </div>`;
  }

  function renderFigure(b, ctx) {
    const legend = (b.legend && b.legend.length)
      ? `<div class="fig-legend">${b.legend.map(l => `<span>${formatInline(l, ctx)}</span>`).join('')}</div>`
      : '';
    const cap = b.caption ? `<figcaption>${formatInline(b.caption, ctx)}</figcaption>` : '';
    return `<figure class="fig">${b.svg}${legend}${cap}</figure>`;
  }

  function renderWidget(b, ctx) {
    const attrs = [`data-widget="${esc(b.widget)}"`];
    if (b.title) attrs.push(`data-title="${esc(b.title)}"`);
    if (b.init != null) {
      attrs.push(`data-init="${esc(typeof b.init === 'string' ? b.init : JSON.stringify(b.init))}"`);
    }
    if (b.base) attrs.push(`data-base="${esc(b.base)}"`);
    if (b.n) attrs.push(`data-n="${esc(b.n)}"`);
    const cap = b.caption ? `<p class="w-caption">${formatInline(b.caption, ctx)}</p>` : '';
    return `<div ${attrs.join(' ')}></div>${cap}`;
  }

  function levelBadge(lv) {
    const map = {
      basic: ['lv-basic', '基本'],
      hi: ['lv-hi', '頻出'],
      mid: ['lv-mid', '標準'],
      lo: ['lv-lo', '発展'],
      pm: ['lv-pm', '午後・記述'],
    };
    const [cls, txt] = map[lv] || ['lv-basic', lv || '確認'];
    return `<span class="lv ${cls}">${txt}</span>`;
  }

  function extractAnswerKey(answer) {
    if (!answer) return '';
    const m = String(answer).trim().match(/^([アイウエオA-E])/);
    return m ? m[1] : '';
  }

  function renderQuiz(b, ctx) {
    const ansKey = b.correctKey || extractAnswerKey(b.answer);
    const interactive = Boolean(b.choices && b.choices.length && ansKey && b.id);
    const choices = (b.choices && b.choices.length)
      ? (interactive
        ? `<div class="choices-interactive ${b.oneCol ? 'one' : ''}" data-quiz-id="${esc(b.id)}" data-correct="${esc(ansKey)}">
            ${b.choices.map(c => `<button type="button" class="choice-btn" data-k="${esc(c.k)}"><span class="ck">${esc(c.k)}</span><span class="ct">${formatInline(c.text, ctx)}</span></button>`).join('')}
          </div>
          <div class="quiz-feedback" data-quiz-fb="${esc(b.id)}"></div>`
        : `<ul class="choices ${b.oneCol ? 'one' : ''}">${b.choices.map(c => `<li data-k="${esc(c.k)}">${formatInline(c.text, ctx)}</li>`).join('')}</ul>`)
      : '';
    const code = b.code ? `<div class="code">${b.code}</div>` : '';
    const writeArea = b.writeLines
      ? `<div class="ans-line ${b.writeLines === 'tall' ? 'tall' : ''}">${b.writePrompt || '計算・メモ欄'}</div>`
      : '';
    const toggle = b.answer
      ? `<details class="quiz-toggle"><summary>解答と解説を表示</summary><div class="quiz-ans-body">
          <div class="a-head"><span class="a-ans">解答：${formatInline(b.answer, ctx)}</span></div>
          <p>${formatInline(b.explanation || '', ctx)}</p>
          ${b.refPage ? `<p class="muted" style="font-size:13px;margin:6px 0 0">復習ページ：${formatInline(`{{p:${b.refPage}}}`, ctx)}</p>` : ''}
        </div></details>`
      : '';
    return `<div class="q" id="${esc(b.id || '')}" ${b.id ? `data-qcard="${esc(b.id)}"` : ''}>
      <div class="q-h">${b.no ? `<span class="q-no">${esc(b.no)}</span>` : ''}${b.level ? levelBadge(b.level) : ''}<span>${esc(b.title || '')}</span><span class="q-status" data-qstatus="${esc(b.id || '')}"></span></div>
      <p>${formatInline(b.prompt, ctx)}</p>
      ${code}${choices}${writeArea}${toggle}
    </div>`;
  }

  function renderBlock(b, ctx) {
    switch (b.type) {
      case 'heading': {
        const tag = b.level === 3 ? 'h3' : 'h2';
        return `<${tag}>${formatInline(b.text, ctx)}</${tag}>`;
      }
      case 'lead':
        return `<p class="lead">${formatInline(b.text, ctx)}</p>`;
      case 'p':
        return `<p>${formatInline(b.text, ctx)}</p>`;
      case 'list': {
        const tag = b.steps ? 'ol class="steps"' : (b.ordered ? 'ol' : 'ul');
        const end = (b.steps || b.ordered) ? 'ol' : 'ul';
        return `<${tag}>${(b.items || []).map(it => `<li>${formatInline(it, ctx)}</li>`).join('')}</${end}>`;
      }
      case 'callout':
        return renderCallout(b, ctx);
      case 'formula':
        return renderFormula(b, ctx);
      case 'formulaInline':
        return `<div class="formula">${formatInline(b.expr, ctx)}</div>`;
      case 'figure':
        return renderFigure(b, ctx);
      case 'table':
        return renderTable(b, ctx);
      case 'example':
        return renderExample(b, ctx);
      case 'code':
        return `<div class="code">${esc(b.text)}</div>`;
      case 'widget':
        return renderWidget(b, ctx);
      case 'quiz':
        return renderQuiz(b, ctx);
      case 'raw':
        return formatInline(b.html, ctx);
      default:
        console.warn('未対応ブロック種別:', b.type);
        return '';
    }
  }

  window.Renderer = {
    esc,
    formatInline,
    renderPageContent(page, ctx) {
      const localCtx = Object.assign({ seenTerms: new Set() }, ctx);
      if (typeof page.html === 'string' || typeof page.html === 'function') {
        const raw = typeof page.html === 'function' ? page.html() : page.html;
        return formatInline(raw, localCtx);
      }
      const head = `<h1>${page.sub ? `<span class="sub">${esc(page.sub)}</span>` : ''}<span class="title-text">${esc(page.heading || page.title)}</span></h1>`;
      const body = (page.blocks || []).map(b => renderBlock(b, localCtx)).join('\n');
      return head + '\n' + body;
    },
  };
})();
