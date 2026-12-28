# 科目・章の追加ガイド

このデジタル教科書は、教材データと UI コンポーネントが完全に分離されているため、**データファイルを追加して `index.html` で読み込むだけ**で目次・ページ・用語集・重要事項一覧・確認問題・学習進捗が自動生成されます。

## 新しい章を追加する手順

1. `content/subjects/ap/subject.js` で対象の章 ID・節 ID を確認します（全19章・110節が登録済み）。
2. `chapter.template.js` を参考に `content/subjects/ap/chXX-topic.js` を作成し、`Textbook.addChapterIntro` / `Textbook.addSectionPages` でページを登録します。
3. 新しく登場する専門用語を `content/subjects/ap/glossary.js` に追記し、本文では `{{term:用語ID}}` と記述します。
4. `index.html` の教材データセクションに `<script src="content/subjects/ap/chXX-topic.js"></script>` を 1 行追加します。
5. `npm run check` を実行し、構文・参照切れ・数式記号定義・レンダリングがすべてエラーゼロであることを確認します。

## 新しい科目を追加する手順

1. `content/subjects/<subject-id>/` ディレクトリを作成し、`subject.template.js` をベースに `subject.js` を作成します。
2. 同ディレクトリに `glossary.js` と各章ファイル（`ch01-*.js` 等）を配置します。
3. `index.html` で該当科目のスクリプトを読み込み、`Textbook.setActiveSubject('<subject-id>')` を指定します。

## ルール（厳守）

- 公開済みのページ `id` は書き込み・栞・読了進捗の保存キーなので変更しないこと。
- 数式ブロック（`type: 'formula'`）には必ず `expr`・`symbols`・`condition`・`note` を記載すること。
- 図解ブロック（`type: 'figure'`）の SVG には必ず `viewBox` を設定し、モバイル幅ではみ出さない設計にすること。
