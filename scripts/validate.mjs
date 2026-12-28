#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { execFileSync } from 'node:child_process';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const errors = [];
const warnings = [];

function walk(dir, ext) {
  const out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...walk(full, ext));
    else if (entry.name.endsWith(ext)) out.push(full);
  }
  return out;
}

// 1. JS 構文チェック
const jsFiles = walk(ROOT, '.js');
for (const file of jsFiles) {
  try {
    execFileSync(process.execPath, ['--check', file], { stdio: 'pipe' });
  } catch (err) {
    errors.push(`JS構文エラー (${path.relative(ROOT, file)}): ${err.stderr?.toString() || err.message}`);
  }
}

// 2. CSS 波括弧バランスチェック
const cssFiles = walk(ROOT, '.css');
for (const file of cssFiles) {
  const text = fs.readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  let depth = 0;
  for (const ch of text) {
    if (ch === '{') depth++;
    else if (ch === '}') depth--;
    if (depth < 0) {
      errors.push(`CSS構文エラー (${path.relative(ROOT, file)}): 余分な '}'`);
      break;
    }
  }
  if (depth !== 0) {
    errors.push(`CSS構文エラー (${path.relative(ROOT, file)}): 閉じられていない '{' (${depth})`);
  }
}

// 3. index.html 参照ファイル存在チェック
const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
for (const m of indexHtml.matchAll(/(?:src|href)="(?!data:|https?:|#)([^"]+)"/g)) {
  const target = path.join(ROOT, m[1]);
  if (!fs.existsSync(target)) {
    errors.push(`index.html 参照切れ: ${m[1]}`);
  }
}

// 4. サンドボックスでデータスキーマ・用語・参照・ウィジェット・レンダリング検証
const sandbox = {
  window: null,
  console,
  Math,
  Date,
  Map,
  Set,
  Array,
  Object,
  Number,
  String,
  Boolean,
  JSON,
  RegExp,
  parseInt,
  parseFloat,
  isNaN,
  DataView,
  ArrayBuffer,
  Uint32Array,
  Float32Array,
};
sandbox.window = sandbox;
const context = vm.createContext(sandbox);

function loadScript(rel) {
  const code = fs.readFileSync(path.join(ROOT, rel), 'utf8');
  vm.runInContext(code, context, { filename: rel });
}

loadScript('js/core/registry.js');
loadScript('js/core/renderer.js');
loadScript('js/widgets/registry.js');
loadScript('js/widgets/binary-widgets.js');
loadScript('js/widgets/error-widgets.js');
loadScript('js/widgets/logic-widgets.js');
loadScript('js/widgets/math-widgets.js');
loadScript('content/subjects/ap/subject.js');
loadScript('content/subjects/ap/glossary.js');
loadScript('content/subjects/ap/ch01-discrete.js');
loadScript('content/subjects/ap/ch02-applied-math.js');

const Textbook = sandbox.window.Textbook;
const Renderer = sandbox.window.Renderer;
const Widgets = sandbox.window.Widgets;

const subject = Textbook.getActiveSubject();
const pages = Textbook.collectPages(subject.id);
const pageIds = new Set();

for (const pg of pages) {
  if (!pg.id) errors.push(`ページID欠落: ${pg.title}`);
  if (pageIds.has(pg.id)) errors.push(`ページID重複: ${pg.id}`);
  pageIds.add(pg.id);
}

const termIds = new Set(Object.keys(subject.glossary || {}));
for (const [id, t] of Object.entries(subject.glossary || {})) {
  if (!t.term || !t.short) errors.push(`用語定義不備: ${id}`);
}

const refPagePattern = /\{\{p:([\w-]+)\}\}/g;
const refTermPattern = /\{\{term:([\w-]+)(?:\|[^}]+)?\}\}/g;

function checkRefs(text, where) {
  if (typeof text !== 'string') return;
  for (const m of text.matchAll(refPagePattern)) {
    if (!pageIds.has(m[1])) errors.push(`ページ参照切れ (${where}): {{p:${m[1]}}}`);
  }
  for (const m of text.matchAll(refTermPattern)) {
    if (!termIds.has(m[1])) errors.push(`用語参照切れ (${where}): {{term:${m[1]}}}`);
  }
}

function inspectObject(obj, where) {
  if (typeof obj === 'string') { checkRefs(obj, where); return; }
  if (Array.isArray(obj)) { obj.forEach((v, idx) => inspectObject(v, `${where}[${idx}]`)); return; }
  if (obj && typeof obj === 'object') {
    for (const [k, v] of Object.entries(obj)) inspectObject(v, `${where}.${k}`);
  }
}

let formulaCount = 0;
let figureCount = 0;
let widgetCount = 0;
let quizCount = 0;

for (const pg of pages) {
  inspectObject(pg.blocks || [], pg.id);
  for (const [idx, b] of (pg.blocks || []).entries()) {
    const loc = `${pg.id}.blocks[${idx}]`;
    if (b.type === 'formula') {
      formulaCount++;
      if (!b.expr) errors.push(`数式expr欠落 (${loc})`);
      if (!b.symbols || !b.symbols.length) errors.push(`数式記号定義欠落 (${loc})`);
    }
    if (b.type === 'figure') {
      figureCount++;
      if (!b.svg || !b.svg.includes('viewBox=')) errors.push(`SVG図解のviewBox欠落 (${loc})`);
      if (!b.caption) warnings.push(`図解キャプション未設定 (${loc})`);
    }
    if (b.type === 'widget') {
      widgetCount++;
      if (!Widgets.has(b.widget)) errors.push(`未登録シミュレーション (${loc}): ${b.widget}`);
    }
    if (b.type === 'quiz') {
      quizCount++;
      if (!b.prompt) errors.push(`確認問題prompt欠落 (${loc})`);
    }
  }
  // レンダラ実行検証
  try {
    const html = Renderer.renderPageContent(pg, {
      pageNo: id => pages.find(x => x.id === id)?.num || '',
      getTerm: id => Textbook.getTerm(id, subject.id),
    });
    if (!html || html.length < 30) errors.push(`レンダリング結果が空または短すぎます: ${pg.id}`);
  } catch (err) {
    errors.push(`レンダリング例外 (${pg.id}): ${err.message}`);
  }
}

const chapterCount = subject.parts.reduce((acc, p) => acc + p.chapters.length, 0);
const sectionCount = subject.parts.reduce((acc, p) => acc + p.chapters.reduce((a, c) => a + (c.sections?.length || 0), 0), 0);

console.log('=== OyoExam デジタル教科書 品質検証レポート ===');
console.log(`JS構文検証: ${jsFiles.length} ファイル`);
console.log(`CSS検証: ${cssFiles.length} ファイル`);
console.log(`シラバス: 全${chapterCount}章 / 全${sectionCount}節`);
console.log(`公開ページ: ${pages.length} ページ`);
console.log(`専門用語: ${termIds.size} 語`);
console.log(`登録シミュレーション: ${Widgets.list().length} 種 (${Widgets.list().join(', ')})`);
console.log(`ブロック集計: 数式カード=${formulaCount}, SVG図解=${figureCount}, シミュレーション配置=${widgetCount}, 問題=${quizCount}`);
console.log(`警告: ${warnings.length} 件 / エラー: ${errors.length} 件`);

if (warnings.length) {
  console.warn('\n--- 警告 ---');
  for (const w of warnings) console.warn('  !', w);
}
if (errors.length) {
  console.error('\n--- エラー ---');
  for (const e of errors) console.error('  ✗', e);
  process.exit(1);
}
console.log('\n✓ すべての自動検証がエラーゼロで完了しました。');
