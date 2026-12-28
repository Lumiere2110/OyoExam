/*
  科目追加テンプレート
  使い方:
  1. content/subjects/<subject-id>/subject.js にコピーする
  2. id / title / subtitle / parts を対象科目に合わせて編集する
  3. index.html に <script src="content/subjects/<subject-id>/subject.js"></script> を追加する
*/
if (typeof Textbook !== 'undefined' && false) {
  Textbook.registerSubject({
    id: 'my-subject',
    title: '科目タイトル（例：線形代数学）',
    subtitle: '図解とシミュレーションで体系的に学ぶデジタル教科書',
    parts: [
      {
        id: 'part-1',
        title: '第1部 基礎編',
        chapters: [
          {
            id: 'ch01',
            no: 1,
            title: '第1章 タイトル',
            sections: [
              { id: 'ch01-1', no: '1-1', title: '節タイトル' },
            ],
          },
        ],
      },
    ],
  });
}
