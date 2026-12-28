/*
  科目定義: 応用情報技術者試験（全19章シラバス）
  添付目次構成に完全準拠し、章・節を追加するだけでページと目次が拡張されるスキーマ
*/
Textbook.registerSubject({
  id: 'ap',
  title: '応用情報技術者試験',
  subtitle: '定義・導出・図解・インタラクティブシミュレーションで体系的に学ぶデジタル教科書',
  parts: [
    {
      id: 'tech-theory',
      title: 'テクノロジ系：基礎理論・情報理論・ハードウェア',
      chapters: [
        {
          id: 'ch01', no: 1, title: '基礎理論（離散数学）',
          sections: [
            { id: 'ch01-1', no: '1-1', title: '2進数とn進数' },
            { id: 'ch01-2', no: '1-2', title: '2進数の計算と数値表現' },
            { id: 'ch01-3', no: '1-3', title: 'シフト演算と2進数のかけわり算' },
            { id: 'ch01-4', no: '1-4', title: '誤差' },
            { id: 'ch01-5', no: '1-5', title: '集合と論理演算' },
          ],
        },
        {
          id: 'ch02', no: 2, title: '基礎理論（応用数学）',
          sections: [
            { id: 'ch02-1', no: '2-1', title: '思い出しておきたい数値計算たち' },
            { id: 'ch02-2', no: '2-2', title: '確率' },
            { id: 'ch02-3', no: '2-3', title: '統計' },
            { id: 'ch02-4', no: '2-4', title: 'グラフ理論' },
          ],
        },
        {
          id: 'ch03', no: 3, title: '情報に関する理論',
          sections: [
            { id: 'ch03-1', no: '3-1', title: '情報量' },
            { id: 'ch03-2', no: '3-2', title: '符号化とデータ圧縮' },
            { id: 'ch03-3', no: '3-3', title: 'オートマトン' },
            { id: 'ch03-4', no: '3-4', title: '形式言語' },
          ],
        },
        {
          id: 'ch04', no: 4, title: 'デジタルデータのあらわし方',
          sections: [
            { id: 'ch04-1', no: '4-1', title: 'ビットとバイトとその他の単位' },
            { id: 'ch04-2', no: '4-2', title: '文字の表現方法' },
            { id: 'ch04-3', no: '4-3', title: '画像など、マルチメディアデータの表現方法' },
          ],
        },
        {
          id: 'ch05', no: 5, title: 'コンピュータの回路を知る',
          sections: [
            { id: 'ch05-1', no: '5-1', title: '論理回路' },
            { id: 'ch05-2', no: '5-2', title: '半加算器と全加算器' },
            { id: 'ch05-3', no: '5-3', title: 'ビット操作とマスクパターン' },
            { id: 'ch05-4', no: '5-4', title: '論理回路とLSI' },
            { id: 'ch05-5', no: '5-5', title: '組込みシステムにおけるコンピュータ制御' },
          ],
        },
        {
          id: 'ch06', no: 6, title: 'CPU（Central Processing Unit）',
          sections: [
            { id: 'ch06-1', no: '6-1', title: 'CPUとコンピュータの5大装置' },
            { id: 'ch06-2', no: '6-2', title: 'ノイマン型コンピュータ' },
            { id: 'ch06-3', no: '6-3', title: 'CPUの命令実行手順とレジスタ' },
            { id: 'ch06-4', no: '6-4', title: '機械語のアドレス指定方式' },
            { id: 'ch06-5', no: '6-5', title: 'CPUの性能指標' },
            { id: 'ch06-6', no: '6-6', title: 'CPUの高速化技術' },
            { id: 'ch06-7', no: '6-7', title: '並列処理（Parallel Processing）' },
          ],
        },
        {
          id: 'ch07', no: 7, title: 'メモリ',
          sections: [
            { id: 'ch07-1', no: '7-1', title: 'メモリの分類' },
            { id: 'ch07-2', no: '7-2', title: '主記憶装置と高速化手法' },
          ],
        },
        {
          id: 'ch08', no: 8, title: 'ハードディスクとその他の補助記憶装置',
          sections: [
            { id: 'ch08-1', no: '8-1', title: 'ハードディスクの構造と記録方法' },
            { id: 'ch08-2', no: '8-2', title: 'フラグメンテーション' },
            { id: 'ch08-3', no: '8-3', title: 'RAIDはハードディスクの合体技' },
            { id: 'ch08-4', no: '8-4', title: 'ハードディスク以外の補助記憶装置' },
          ],
        },
        {
          id: 'ch09', no: 9, title: 'バスと入出力デバイス',
          sections: [
            { id: 'ch09-1', no: '9-1', title: 'バスアーキテクチャ' },
            { id: 'ch09-2', no: '9-2', title: '入出力インタフェース' },
            { id: 'ch09-3', no: '9-3', title: '入出力デバイス' },
          ],
        },
      ],
    },
    {
      id: 'tech-software',
      title: 'テクノロジ系：OS・アルゴリズム・DB・NW・セキュリティ・開発',
      chapters: [
        {
          id: 'ch10', no: 10, title: 'オペレーティングシステム',
          sections: [
            { id: 'ch10-1', no: '10-1', title: 'OSの仕事' },
            { id: 'ch10-2', no: '10-2', title: 'ジョブ管理' },
            { id: 'ch10-3', no: '10-3', title: 'タスク管理' },
            { id: 'ch10-4', no: '10-4', title: 'タスクの排他／同期制御' },
            { id: 'ch10-5', no: '10-5', title: '実記憶管理' },
            { id: 'ch10-6', no: '10-6', title: '再配置可能プログラムとプログラムの4つの性質' },
            { id: 'ch10-7', no: '10-7', title: '仮想記憶管理' },
            { id: 'ch10-8', no: '10-8', title: 'UNIX系OS' },
          ],
        },
        {
          id: 'ch11', no: 11, title: 'プログラムの作り方',
          sections: [
            { id: 'ch11-1', no: '11-1', title: 'プログラミング言語とは' },
            { id: 'ch11-2', no: '11-2', title: '言語プロセッサ' },
            { id: 'ch11-3', no: '11-3', title: 'コンパイラ方式でのプログラム実行手順' },
            { id: 'ch11-4', no: '11-4', title: '構造化プログラミング' },
            { id: 'ch11-5', no: '11-5', title: '変数は入れ物として使う箱' },
            { id: 'ch11-6', no: '11-6', title: 'アルゴリズムとフローチャート' },
            { id: 'ch11-7', no: '11-7', title: 'データ構造' },
            { id: 'ch11-8', no: '11-8', title: '木（ツリー）構造' },
            { id: 'ch11-9', no: '11-9', title: 'データを探索するアルゴリズム' },
            { id: 'ch11-10', no: '11-10', title: 'データを整列させるアルゴリズム' },
            { id: 'ch11-11', no: '11-11', title: 'オーダ記法' },
            { id: 'ch11-12', no: '11-12', title: '再帰法' },
          ],
        },
        {
          id: 'ch12', no: 12, title: 'データベース',
          sections: [
            { id: 'ch12-1', no: '12-1', title: 'DBMSと関係データベース' },
            { id: 'ch12-2', no: '12-2', title: '主キーと外部キー' },
            { id: 'ch12-3', no: '12-3', title: '正規化' },
            { id: 'ch12-4', no: '12-4', title: 'SQLでデータベースを操作する' },
            { id: 'ch12-5', no: '12-5', title: '副問合せ' },
            { id: 'ch12-6', no: '12-6', title: '表の定義や行の操作を行うSQL文' },
            { id: 'ch12-7', no: '12-7', title: 'トランザクション管理と排他制御' },
            { id: 'ch12-8', no: '12-8', title: 'データベースの障害管理' },
          ],
        },
        {
          id: 'ch13', no: 13, title: 'ネットワーク',
          sections: [
            { id: 'ch13-1', no: '13-1', title: 'LANとWAN' },
            { id: 'ch13-2', no: '13-2', title: 'プロトコルとパケット' },
            { id: 'ch13-3', no: '13-3', title: 'ネットワークを構成する装置' },
            { id: 'ch13-4', no: '13-4', title: 'データの誤り制御' },
            { id: 'ch13-5', no: '13-5', title: 'TCP/IPを使ったネットワーク' },
            { id: 'ch13-6', no: '13-6', title: 'ネットワーク上のサービス' },
            { id: 'ch13-7', no: '13-7', title: 'WWW（World Wide Web）' },
            { id: 'ch13-8', no: '13-8', title: '電子メール' },
            { id: 'ch13-9', no: '13-9', title: 'ビッグデータと人工知能' },
          ],
        },
        {
          id: 'ch14', no: 14, title: 'セキュリティ',
          sections: [
            { id: 'ch14-1', no: '14-1', title: 'ネットワークに潜む脅威と情報セキュリティ' },
            { id: 'ch14-2', no: '14-2', title: 'ユーザ認証とアクセス管理' },
            { id: 'ch14-3', no: '14-3', title: 'コンピュータウイルスの脅威' },
            { id: 'ch14-4', no: '14-4', title: 'ネットワークのセキュリティ対策' },
            { id: 'ch14-5', no: '14-5', title: '暗号化技術とデジタル署名' },
          ],
        },
        {
          id: 'ch15', no: 15, title: 'システム開発',
          sections: [
            { id: 'ch15-1', no: '15-1', title: 'ソフトウェアライフサイクルと共通フレーム' },
            { id: 'ch15-2', no: '15-2', title: 'システムの代表的な開発手法' },
            { id: 'ch15-3', no: '15-3', title: 'システムの様々な開発手法' },
            { id: 'ch15-4', no: '15-4', title: '業務のモデル化' },
            { id: 'ch15-5', no: '15-5', title: 'ユーザインタフェース' },
            { id: 'ch15-6', no: '15-6', title: 'コード設計と入力のチェック' },
            { id: 'ch15-7', no: '15-7', title: 'モジュールの分割' },
            { id: 'ch15-8', no: '15-8', title: 'オブジェクト指向プログラミング' },
            { id: 'ch15-9', no: '15-9', title: 'UML（Unified Modeling Language）' },
            { id: 'ch15-10', no: '15-10', title: 'テスト' },
          ],
        },
        {
          id: 'ch16', no: 16, title: 'システム構成と故障対策',
          sections: [
            { id: 'ch16-1', no: '16-1', title: 'コンピュータを働かせるカタチの話' },
            { id: 'ch16-2', no: '16-2', title: 'システムの性能指標' },
            { id: 'ch16-3', no: '16-3', title: 'システムを止めない工夫' },
            { id: 'ch16-4', no: '16-4', title: 'システムの信頼性と稼働率' },
            { id: 'ch16-5', no: '16-5', title: '転ばぬ先のバックアップ' },
          ],
        },
      ],
    },
    {
      id: 'mgmt',
      title: 'マネジメント系',
      chapters: [
        {
          id: 'ch17', no: 17, title: 'システム周りの各種マネジメント',
          sections: [
            { id: 'ch17-1', no: '17-1', title: 'プロジェクトマネジメント' },
            { id: 'ch17-2', no: '17-2', title: 'スケジュール管理とアローダイアグラム' },
            { id: 'ch17-3', no: '17-3', title: 'ITサービスマネジメント' },
            { id: 'ch17-4', no: '17-4', title: 'システム監査' },
          ],
        },
      ],
    },
    {
      id: 'strat',
      title: 'ストラテジ系',
      chapters: [
        {
          id: 'ch18', no: 18, title: '業務改善と分析手法',
          sections: [
            { id: 'ch18-1', no: '18-1', title: 'PDCAサイクルとデータ整理技法' },
            { id: 'ch18-2', no: '18-2', title: 'グラフ' },
            { id: 'ch18-3', no: '18-3', title: 'QC七つ道具と呼ばれる品質管理手法たち' },
          ],
        },
        {
          id: 'ch19', no: 19, title: '企業と法務',
          sections: [
            { id: 'ch19-1', no: '19-1', title: '企業活動と組織のカタチ' },
            { id: 'ch19-2', no: '19-2', title: '電子商取引（EC）' },
            { id: 'ch19-3', no: '19-3', title: '経営戦略と自社のポジショニング' },
            { id: 'ch19-4', no: '19-4', title: '外部企業による労働力の提供' },
            { id: 'ch19-5', no: '19-5', title: '知的財産権' },
            { id: 'ch19-6', no: '19-6', title: 'その他の法律やガイドライン' },
            { id: 'ch19-7', no: '19-7', title: '費用と利益' },
            { id: 'ch19-8', no: '19-8', title: '在庫の管理' },
            { id: 'ch19-9', no: '19-9', title: '財務諸表は企業のフトコロ具合を示す' },
          ],
        },
      ],
    },
  ],
});
