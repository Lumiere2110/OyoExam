/*
  章・節追加テンプレート（8ステップ構成準拠）
  使い方:
  1. content/subjects/<subject-id>/chXX-name.js にコピーする
  2. subjectId / sectionId / ページID（不変のユニークID）を設定する
  3. index.html に <script> を追加し、`npm run check` で検証する
*/
if (typeof Textbook !== 'undefined' && false) {
  Textbook.addSectionPages('ap', 'chXX-1', [
    {
      id: 'chXX-1-p1',          // 書き込み・栞・進捗のキー（公開後は変更しない）
      sub: 'X-1 解説 ①',
      title: 'ページのタイトル',
      tag: 'learn',             // 'exam' | 'learn' | 'ex' | 'ans'
      keyPoints: [
        {
          id: 'kp-sample',
          kind: 'formula',      // 'formula' | 'theorem' | 'definition'
          label: '重要公式の名称',
          summary: '1〜2文で要点をまとめる（重要事項一覧に自動表示）',
        },
      ],
      blocks: [
        // 1. 学習目標
        { type: 'callout', kind: 'goal', title: '学習目標', items: ['目標1', '目標2'] },
        // 2. 導入
        { type: 'callout', kind: 'intro', title: '導入：身近な利用場面', body: '導入の説明文。用語は {{term:term-id}} で参照。' },
        // 3. 基礎知識・つまずき
        { type: 'callout', kind: 'pit', title: 'つまずきポイント', body: '誤解しやすい点を明記。' },
        // 4. 本題（数式・図解・シミュレーション）
        { type: 'heading', level: 2, text: '本題の見出し' },
        {
          type: 'formula',
          label: '公式名',
          expr: 'y = a x + b',
          condition: 'a, b は実数定数',
          symbols: [
            { sym: 'x', desc: '入力変数', unit: '無次元' },
            { sym: 'y', desc: '出力値', unit: '無次元' },
          ],
          note: '式の意味を文章で補足する。',
        },
        {
          type: 'figure',
          caption: '図のキャプション',
          legend: ['青：主要素', '赤：注目点'],
          svg: '<svg viewBox="0 0 600 140" width="600"></svg>',
        },
        // 5. 具体例（途中式を省略しない）
        {
          type: 'example',
          title: '数値例タイトル',
          problem: '問題文',
          steps: ['手順1（途中式）', '手順2（途中式）'],
          result: '最終結果',
        },
        // 6. 応用・発展
        { type: 'callout', kind: 'advanced', title: '応用・発展', body: '実務や上位分野とのつながり。' },
        // 7. まとめ
        { type: 'callout', kind: 'summary-box', title: 'まとめ', items: ['要点1', '要点2'] },
        // 8. 理解度チェック（choices + answer で即時採点対応）
        {
          type: 'quiz',
          id: 'q-chXX-1-1',
          no: '確認1',
          level: 'basic',
          title: '確認問題タイトル',
          prompt: '問題文',
          choices: [
            { k: 'ア', text: '選択肢ア' },
            { k: 'イ', text: '選択肢イ' },
            { k: 'ウ', text: '選択肢ウ' },
            { k: 'エ', text: '選択肢エ' },
          ],
          answer: 'ア（選択肢ア）',
          explanation: '解説文。',
          refPage: 'chXX-1-p1',
        },
      ],
    },
  ]);
}
