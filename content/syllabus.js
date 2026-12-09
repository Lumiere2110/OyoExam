/*
  教科書全体の構成（目次のもと）
  - 大分類（系）→ 分野（章）→ 節 → ページ
  - ページは content/ の各ファイルが BOOK.add('節のid', [...]) で登録する
  - ページの id は書き込みと栞の保存に使うので、一度決めたら変えない
*/
window.BOOK = {
  parts: [
    {
      id: 'tech', title: 'テクノロジ系',
      chapters: [
        {
          id: 'kiso', no: 1, title: '基礎理論',
          sections: [
            { id: 'kiso-1', no: '1-1', title: '数の表現（2進数・基数変換・補数・シフト）' },
            { id: 'kiso-2', no: '1-2', title: '浮動小数点数と誤差' },
            { id: 'kiso-3', no: '1-3', title: '論理演算とビット演算' },
            { id: 'kiso-4', no: '1-4', title: '集合と命題' },
            { id: 'kiso-5', no: '1-5', title: '確率と統計' },
            { id: 'kiso-6', no: '1-6', title: '待ち行列' },
            { id: 'kiso-7', no: '1-7', title: '情報理論と符号' },
            { id: 'kiso-8', no: '1-8', title: 'オートマトンと形式言語' },
            { id: 'kiso-9', no: '1-9', title: 'AI と機械学習' },
            { id: 'kiso-10', no: '1-10', title: 'グラフ理論と数値計算' },
          ],
        },
        { id: 'algo', no: 2, title: 'アルゴリズムとプログラミング', sections: [] },
        { id: 'comp', no: 3, title: 'コンピュータ構成要素', sections: [] },
        { id: 'sys', no: 4, title: 'システム構成要素', sections: [] },
        { id: 'soft', no: 5, title: 'ソフトウェア', sections: [] },
        { id: 'hard', no: 6, title: 'ハードウェア', sections: [] },
        { id: 'ui', no: 7, title: 'ユーザーインタフェースと情報メディア', sections: [] },
        { id: 'db', no: 8, title: 'データベース', sections: [] },
        { id: 'nw', no: 9, title: 'ネットワーク', sections: [] },
        { id: 'sec', no: 10, title: '情報セキュリティ', sections: [] },
        { id: 'dev', no: 11, title: 'システム開発技術', sections: [] },
        { id: 'devmgmt', no: 12, title: 'ソフトウェア開発管理技術', sections: [] },
      ],
    },
    {
      id: 'mgmt', title: 'マネジメント系',
      chapters: [
        { id: 'pm', no: 13, title: 'プロジェクトマネジメント', sections: [] },
        { id: 'sm', no: 14, title: 'サービスマネジメント', sections: [] },
        { id: 'audit', no: 15, title: 'システム監査', sections: [] },
      ],
    },
    {
      id: 'strat', title: 'ストラテジ系',
      chapters: [
        { id: 'sysst', no: 16, title: 'システム戦略', sections: [] },
        { id: 'plan', no: 17, title: 'システム企画', sections: [] },
        { id: 'biz', no: 18, title: '経営戦略マネジメント', sections: [] },
        { id: 'tech-st', no: 19, title: '技術戦略マネジメント', sections: [] },
        { id: 'industry', no: 20, title: 'ビジネスインダストリ', sections: [] },
        { id: 'corp', no: 21, title: '企業活動', sections: [] },
        { id: 'law', no: 22, title: '法務', sections: [] },
      ],
    },
  ],

  /* 章のはじめ（扉）ページ: chapter.intro に登録 */
  intro(chapterId, page) {
    for (const p of this.parts) for (const c of p.chapters) if (c.id === chapterId) c.intro = page;
  },
  add(sectionId, pages) {
    for (const p of this.parts) for (const c of p.chapters) for (const s of c.sections) {
      if (s.id === sectionId) { s.pages = (s.pages || []).concat(pages); return; }
    }
    console.warn('節が見つかりません: ' + sectionId);
  },
};
