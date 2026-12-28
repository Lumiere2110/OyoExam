/*
  第1章 基礎理論（離散数学） 1-1〜1-5
  - 各節は「学習目標 → 導入 → 基礎・つまずき → 本題（数式・図解・シミュレーション） → 具体例 → 応用・発展 → まとめ → 理解度チェック」の原則で構成
  - 既存のページID（kiso-intro, k1-exam, k1-place, k1-b2d, k1-d2b, k1-frac, k1-hex, k1-neg, k1-shift, k1-ex, k1-ans）を維持し、書き込み・栞データを保護
*/

/* ===== 第1章 扉（ガイダンス） ===== */
Textbook.addChapterIntro('ap', 'ch01', {
  id: 'kiso-intro',
  sub: 'CHAPTER 1 ｜ 基礎理論（離散数学）',
  title: '第1章のはじめに：離散数学と数値表現の全体像',
  tag: 'exam',
  blocks: [
    {
      type: 'lead',
      text: 'コンピュータ内部で数値・論理・集合がどのように表現され、計算されるかを体系的に学びます。ハードウェア・アルゴリズム・ネットワーク・データベースなど、あらゆる専門分野の<b class="hl">数学的土台</b>となる章です。',
    },
    {
      type: 'callout',
      kind: 'goal',
      title: '第1章の学習目標',
      items: [
        '2進数・8進数・16進数および一般の n 進数と10進数の相互変換を、小数を含めて途中式付きで正確に実行できる。',
        '2の補数・固定小数点数・IEEE 754 浮動小数点数のビット構造と表現範囲を説明できる。',
        '論理シフト・算術シフトの違いと、オーバーフロー判定・定数倍計算の仕組みを理解する。',
        '丸め誤差・打切り誤差・桁落ち・情報落ちの原因と回避策を数値例とともに説明できる。',
        'ベン図・ド・モルガンの法則・真理値表・カルノー図を用いて、集合や論理式を同値変形・簡単化できる。',
      ],
    },
    {
      type: 'heading',
      level: 2,
      text: '第1章の構成と出題傾向',
    },
    {
      type: 'table',
      headers: ['節', '主な学習テーマ', '午前出題', '午後活用'],
      colAlign: ['', '', 'c', 'c'],
      rows: [
        ['1-1 2進数とn進数', '位取り記数法、基数変換（整数・小数）、ホーナー法、8/16進、BCD', { text: '★★★', cls: 'c stars' }, '◎'],
        ['1-2 2進数の計算と数値表現', '2の補数、表現範囲、固定小数点数、浮動小数点数（IEEE 754）', { text: '★★★', cls: 'c stars' }, '◎'],
        ['1-3 シフト演算とかけわり算', '論理シフト、算術シフト、あふれ判定、シフト＋加算による乗除算', { text: '★★★', cls: 'c stars' }, '◎'],
        ['1-4 誤差', '桁あふれ・丸め・打切り・桁落ち・情報落ちの原因と数値計算上の対策', { text: '★★☆', cls: 'c stars' }, '○'],
        ['1-5 集合と論理演算', 'ベン図、集合演算、ド・モルガンの法則、命題・真理値表、カルノー図', { text: '★★★', cls: 'c stars' }, '◎'],
      ],
    },
    {
      type: 'callout',
      kind: 'exam',
      title: '試験での問われ方（午前・午後）',
      items: [
        '<b>午前試験</b>：問1〜問4付近で毎回 3〜5 問出題される得点源。手順だけでなく「なぜその誤差が出るか」「なぜ算術右シフトで符号ビットを埋めるか」といった原理理解が問われます。',
        '<b>午後試験</b>：プログラミング（アルゴリズム）や組込みシステム問題の中で、ビット演算・ホーナー法・誤差の累積・条件式のド・モルガン変換が直接使われます。',
      ],
    },
    {
      type: 'callout',
      kind: 'think',
      title: '効果的な学習の進め方',
      steps: true,
      items: [
        '<b>定義と数式の意味をセットで読む</b>：各数式カードに記載された記号の定義・適用条件・単位を確認してから計算例へ進みましょう。',
        '<b>シミュレーションで境界条件を試す</b>：0.1 の循環、−128 やオーバーフロー境界、IEEE 754 の仮数部、桁落ち、カルノー図の端の折り返しを実際に動かして確かめましょう。',
        '<b>節末の理解度チェック＋章末演習で定着させる</b>：各節末の確認問題で基本を押さえ、最後に章末演習（{{p:k1-ex}}）を余白に書き込んで解き、解答（{{p:k1-ans}}）で確認します。',
      ],
    },
  ],
});

/* =====================================================================
   1-1 2進数とn進数
   ===================================================================== */
Textbook.addSectionPages('ap', 'ch01-1', [
  {
    id: 'k1-exam',
    sub: '1-1 導入・全体像',
    title: '2進数とn進数の学び方',
    tag: 'exam',
    blocks: [
      {
        type: 'callout',
        kind: 'goal',
        title: '1-1 の学習目標',
        items: [
          '位取り記数法における「基数」と「桁の重み」を一般式で説明できる。',
          '2進数・8進数・16進数・n進数と10進数の相互変換を、整数・小数ともに計算できる。',
          '10進小数が2進数で有限桁になる条件・循環小数になる理由を説明できる。',
        ],
      },
      {
        type: 'callout',
        kind: 'intro',
        title: '導入：なぜコンピュータは2進数を使うのか',
        body: '私たちが日常で使う10進数は指の本数に由来しますが、電子回路にとっては「電圧が高い／低い（1／0）」の2状態だけを区別する方が、ノイズに強く回路も単純になります。この最小単位を {{term:bit-byte}} と呼びます。一方で、人間にとって <code>11010110</code> のような長いビット列は読みにくいため、2進数を3桁・4桁で束ねた <b>8進数・16進数</b> がメモリ番地やカラーコード（<code>#1E40AF</code>）などで広く使われています。',
      },
      {
        type: 'figure',
        caption: '1-1 の学習マップ：すべての基数変換は「重み」と「2進数の中継」に集約される',
        legend: ['青枠：基礎原理', '緑枠：実践変換と演習'],
        svg: `<svg viewBox="0 0 660 140" width="660">
          <defs><marker id="m-arr1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>
          <g font-size="13.5" text-anchor="middle" font-weight="600">
            <rect x="10" y="38" width="136" height="62" rx="10" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.6"/>
            <text x="78" y="64" fill="var(--ink)">位取り記数法</text><text x="78" y="84" fill="var(--muted)" font-size="11.5" font-weight="400">基数 r と桁の重み</text>
            <rect x="180" y="12" width="136" height="50" rx="10" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.6"/>
            <text x="248" y="34" fill="var(--ink)">n進 → 10進</text><text x="248" y="51" fill="var(--muted)" font-size="11.5" font-weight="400">重み和・ホーナー法</text>
            <rect x="180" y="78" width="136" height="50" rx="10" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="1.6"/>
            <text x="248" y="100" fill="var(--ink)">10進 → n進</text><text x="248" y="117" fill="var(--muted)" font-size="11.5" font-weight="400">すだれ算・小数×2</text>
            <rect x="352" y="38" width="136" height="62" rx="10" fill="var(--green-bg)" stroke="var(--green)" stroke-width="1.6"/>
            <text x="420" y="64" fill="var(--ink)">2進 ⇔ 8・16進</text><text x="420" y="84" fill="var(--muted)" font-size="11.5" font-weight="400">3bit / 4bit で区切る</text>
            <rect x="522" y="38" width="128" height="62" rx="10" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.6"/>
            <text x="586" y="64" fill="var(--ink)">BCD・演習</text><text x="586" y="84" fill="var(--muted)" font-size="11.5" font-weight="400">理解度チェック</text>
          </g>
          <g stroke="var(--muted)" stroke-width="1.8" fill="none" marker-end="url(#m-arr1)">
            <path d="M146 58L177 40"/><path d="M146 80L177 98"/>
            <path d="M316 38L349 58"/><path d="M316 102L349 80"/>
            <path d="M488 69H519"/>
          </g>
        </svg>`,
      },
      {
        type: 'table',
        headers: ['出題頻度', '1-1 の重点ポイント', '参照'],
        rows: [
          [{ text: '<span class="lv lv-hi">頻出</span>' }, '10進数 ⇔ 2進数・16進数の変換（小数点以下を含む）', '{{p:k1-b2d}} {{p:k1-frac}}'],
          [{ text: '<span class="lv lv-hi">頻出</span>' }, '2進数で有限桁で表せない10進小数の判定（0.1 など）', '{{p:k1-frac}}'],
          [{ text: '<span class="lv lv-mid">標準</span>' }, '8進数・16進数間の変換、n進数の一般形、BCD（2進化10進数）', '{{p:k1-hex}}'],
          [{ text: '<span class="lv lv-pm">午後</span>' }, 'ホーナー法による文字列→整数変換のアルゴリズム穴埋め', '{{p:k1-b2d}}'],
        ],
      },
    ],
  },

  {
    id: 'k1-place',
    sub: '1-1 解説 ①',
    title: '位取り記数法と基数・桁の重み',
    tag: 'learn',
    keyPoints: [
      { id: 'kp-positional', kind: 'formula', label: 'r進数の展開式', summary: 'Σ d_i × r^i。nビットで表現できる状態数は 2^n 通り、符号なし最大値は 2^n − 1。' },
    ],
    blocks: [
      {
        type: 'callout',
        kind: 'definition',
        title: '定義：位取り記数法と基数',
        body: '各桁の位置によって重みが決まる記数法を {{term:positional-notation}} といい、1桁上がるごとに重みが何倍になるかを表す数 r を {{term:radix}} と呼びます。r 進数では 0 から r − 1 までの r 種類の数字を用います。',
      },
      {
        type: 'formula',
        label: 'r 進数の一般展開式（位取り記数法）',
        expr: '(d<sub>k</sub> … d<sub>1</sub> d<sub>0</sub> . d<sub>−1</sub> d<sub>−2</sub> … d<sub>−m</sub>)<sub>r</sub> = Σ<sub>i=−m</sub><sup>k</sup> d<sub>i</sub> × r<sup>i</sup>',
        condition: 'r は 2 以上の整数、各桁 d<sub>i</sub> は 0 ≤ d<sub>i</sub> ≤ r − 1 の整数',
        symbols: [
          { sym: 'r', desc: '基数（2進数なら 2、8進数なら 8、16進数なら 16）', unit: '無次元' },
          { sym: 'd<sub>i</sub>', desc: 'i 桁目の数字（整数部は i ≥ 0、小数部は i ≤ −1）', unit: '整数' },
          { sym: 'r<sup>i</sup>', desc: 'i 桁目の重み（小数点の左隣が r<sup>0</sup> = 1）', unit: '無次元' },
        ],
        note: 'どの進数であっても「各桁の数字 × その桁の重み」をすべて足し合わせれば10進数での値が求まります。',
      },
      {
        type: 'figure',
        caption: '10進数 352 と 2進数 (1011)₂ の重み構造の比較',
        legend: ['青：各桁の重み', '赤：展開和の結果'],
        svg: `<svg viewBox="0 0 640 135" width="640">
          <g font-family="var(--mono)" text-anchor="middle">
            <text x="150" y="20" font-family="var(--font)" font-size="13" font-weight="700" fill="var(--muted)">10進数（基数 10）</text>
            <g font-size="34" font-weight="700" fill="var(--ink)"><text x="70" y="62">3</text><text x="150" y="62">5</text><text x="230" y="62">2</text></g>
            <g font-size="13" fill="var(--primary)"><text x="70" y="88">×100 (10²)</text><text x="150" y="88">×10 (10¹)</text><text x="230" y="88">×1 (10⁰)</text></g>
            <text x="150" y="118" font-size="15" font-weight="700" fill="var(--red)">= 300 + 50 + 2 = 352</text>

            <line x1="315" y1="12" x2="315" y2="124" stroke="var(--border-strong)" stroke-dasharray="4 4"/>

            <text x="480" y="20" font-family="var(--font)" font-size="13" font-weight="700" fill="var(--muted)">2進数（基数 2）</text>
            <g font-size="34" font-weight="700" fill="var(--ink)"><text x="375" y="62">1</text><text x="445" y="62">0</text><text x="515" y="62">1</text><text x="585" y="62">1</text></g>
            <g font-size="13" fill="var(--primary)"><text x="375" y="88">×8 (2³)</text><text x="445" y="88">×4 (2²)</text><text x="515" y="88">×2 (2¹)</text><text x="585" y="88">×1 (2⁰)</text></g>
            <text x="480" y="118" font-size="15" font-weight="700" fill="var(--red)">= 8 + 0 + 2 + 1 = 11</text>
          </g>
        </svg>`,
      },
      {
        type: 'widget',
        widget: 'bits',
        init: '00001011',
        title: '8ビットの重みと10進数・16進数・8進数',
        caption: '各ビットを押して 0/1 を切り替え、重みの和が10進数・16進数にどう対応するか確認しましょう。',
      },
      {
        type: 'heading',
        level: 2,
        text: '暗記しておきたい 2 の累乗と表現パターン数',
      },
      {
        type: 'table',
        mono: true,
        compact: true,
        headers: ['n', '10', '9', '8', '7', '6', '5', '4', '3', '2', '1', '0', '−1', '−2', '−3', '−4'],
        rows: [
          [{ text: '2<sup>n</sup>', th: true }, '1024', '512', '256', '128', '64', '32', '16', '8', '4', '2', '1', '0.5', '0.25', '0.125', '0.0625'],
        ],
      },
      {
        type: 'callout',
        kind: 'pit',
        title: 'つまずきポイント：状態数 2^n と最大値 2^n − 1',
        body: 'n ビットで表せる組み合わせ（状態数）は <b>2<sup>n</sup> 通り</b>ですが、0 も 1 通りに含むため、符号なし整数の最大値は <b>2<sup>n</sup> − 1</b> です（例：8ビットなら 256 通り、範囲は 0〜255）。また 2<sup>10</sup> = 1024 ≈ 10<sup>3</sup> を基準にすると、2<sup>20</sup> ≈ 100万（M）、2<sup>30</sup> ≈ 10億（G）を素早く見積もれます。',
      },
    ],
  },

  {
    id: 'k1-b2d',
    sub: '1-1 解説 ②',
    title: 'n進数 → 10進数の基数変換（小数・ホーナー法）',
    tag: 'learn',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: '方法1：各桁の重みを展開して足す',
      },
      {
        type: 'p',
        text: '2進数では「1 が立っている桁の重みだけ」を足します。小数点より右の桁は 2<sup>−1</sup> = 0.5、2<sup>−2</sup> = 0.25、2<sup>−3</sup> = 0.125 … の重みになります。',
      },
      {
        type: 'example',
        title: '小数を含む2進数 (101.101)₂ を10進数へ変換する',
        steps: [
          '整数部 (101)₂ を重み展開する：1 × 2<sup>2</sup> + 0 × 2<sup>1</sup> + 1 × 2<sup>0</sup> = 4 + 0 + 1 = 5',
          '小数部 (.101)₂ を重み展開する：1 × 2<sup>−1</sup> + 0 × 2<sup>−2</sup> + 1 × 2<sup>−3</sup> = 0.5 + 0 + 0.125 = 0.625',
          '整数部と小数部を合算する：5 + 0.625 = 5.625',
        ],
        result: '(101.101)₂ = 5.625',
        note: '別解（分数法）：小数点以下が k = 3 桁なので、小数点を外した整数 (101101)₂ = 45 を 2³ = 8 で割る → 45 ÷ 8 = 5.625。',
      },
      {
        type: 'heading',
        level: 2,
        text: '方法2：ホーナー法（プログラム実装の定番）',
      },
      {
        type: 'p',
        text: '{{term:horner}} は、左端の桁から1桁ずつ読み込みながら <b>「それまでの値 × 基数 r ＋ 次の桁」</b> を繰り返す方法です。べき乗を計算する必要がなく、n 桁の変換を O(n) 回の乗算と加算で実行できます。',
      },
      {
        type: 'formula',
        label: 'ホーナー法の漸化式（r 進数 → 10進整数）',
        expr: 'x<sub>0</sub> = 0,　x<sub>i</sub> = x<sub>i−1</sub> × r + d<sub>i</sub>　(i = 1, 2, …, n)',
        condition: '先頭（最上位桁）を d<sub>1</sub>、末尾（最下位桁）を d<sub>n</sub> とする',
        symbols: [
          { sym: 'x<sub>i</sub>', desc: '左から i 桁目までを読み込んだ時点の変換値', unit: '整数' },
          { sym: 'r', desc: '変換元の基数（2進なら 2、16進なら 16）', unit: '無次元' },
          { sym: 'd<sub>i</sub>', desc: '左から i 桁目の数値（0 ≤ d<sub>i</sub> < r）', unit: '整数' },
        ],
        note: '1桁読み進めるたびに既存の上位桁すべての重みが r 倍されるため、結果的に位取り記数法の展開式と完全に一致します。',
      },
      {
        type: 'widget',
        widget: 'horner',
        init: '110101',
        title: 'ホーナー法のステップ実行トレース',
        caption: '「リセット」後に「1ステップ」ずつ押すと、x ← x × 2 + bit の変化を追跡できます。',
      },
      {
        type: 'callout',
        kind: 'exam',
        title: '午後アルゴリズムでの頻出パターン',
        body: '配列 <code>bits[1..n]</code> に格納された2進数を整数へ変換する関数では、ループ本体 <code>x ← x × 2 + bits[i]</code> が空欄になります。基数が 16 なら <code>× 16</code>、10進文字列なら <code>× 10</code> へ変わるだけで同じ構造です。',
      },
    ],
  },

  {
    id: 'k1-d2b',
    sub: '1-1 解説 ③',
    title: '10進整数 → n進数の基数変換（すだれ算）',
    tag: 'learn',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: '方法1：基数 r で割り続ける（すだれ算）',
      },
      {
        type: 'p',
        text: '10進整数 N を r で割った商 q と余り a<sub>0</sub> は <code>N = q × r + a<sub>0</sub></code> を満たします。ここで余り a<sub>0</sub> が r<sup>0</sup> の位（最下位桁）です。さらに商 q を r で割る操作を商が 0 になるまで繰り返すと、<b>下位の桁から順に余りが得られる</b>ため、最後に<b>下から上へ</b>並べます。',
      },
      {
        type: 'widget',
        widget: 'div',
        init: '53',
        title: 'すだれ算シミュレータ（2進・8進・16進切替）',
        caption: '基数ボタンを切り替えて、同じ10進数が 2進・8進・16進でどう割られていくか比較できます。',
      },
      {
        type: 'heading',
        level: 2,
        text: '方法2：大きい重みから引く（暗算向け）',
      },
      {
        type: 'example',
        title: '10進数 100 を大きい2の累乗から引いて2進数にする',
        steps: [
          '100 以下で最大の 2<sup>n</sup> は 64（2<sup>6</sup>） → 100 − 64 = 36（64の位 = 1）',
          '36 以下で最大の 2<sup>n</sup> は 32（2<sup>5</sup>） → 36 − 32 = 4（32の位 = 1）',
          '16・8 は引けないので 0。残り 4 = 2<sup>2</sup> → 4 − 4 = 0（4の位 = 1）',
          '2・1 の位は 0 なので、64〜1 の各桁を並べる：1100100',
        ],
        result: '(100)₁₀ = (01100100)₂',
      },
      {
        type: 'callout',
        kind: 'pit',
        title: 'よくある間違い：余りを上から読んでしまう',
        body: '13 を 2 で割ると余りは上から 1, 0, 1, 1 と出ます。これを上から読むと (1011)₂ = 11 になってしまいます。正しくは下から読んで (1101)₂ = 13 です。<b>奇数なら最下位ビット（右端）が 1、偶数なら 0</b> になる検算を習慣づけましょう。',
      },
    ],
  },

  {
    id: 'k1-frac',
    sub: '1-1 解説 ④',
    title: '10進小数 → 2進小数と「有限桁で表せない小数」',
    tag: 'learn',
    keyPoints: [
      { id: 'kp-finite-bin', kind: 'theorem', label: '2進有限小数の判定条件', summary: '既約分数 p/q の分母 q が 2^k の形（素因数が 2 のみ）のときに限り2進有限小数となる。' },
    ],
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: '小数部分に 2 を掛け続ける理由',
      },
      {
        type: 'p',
        text: '2進小数 <code>x = d<sub>−1</sub>×2<sup>−1</sup> + d<sub>−2</sub>×2<sup>−2</sup> + d<sub>−3</sub>×2<sup>−3</sup> + …</code> の両辺を 2 倍すると <code>2x = d<sub>−1</sub> + d<sub>−2</sub>×2<sup>−1</sup> + d<sub>−3</sub>×2<sup>−2</sup> + …</code> となり、<b>整数部分がそのまま小数第1位 d<sub>−1</sub></b> として取り出されます。残った小数部を再び 2 倍することで上位から順にビットが確定します（整数変換の「割って下から」と逆向きで「掛けて上から」）。',
      },
      {
        type: 'widget',
        widget: 'mul',
        init: '0.625',
        title: '10進小数 → 2進小数（循環検出付き）',
        caption: 'まず 0.625（有限）を確認し、次に「0.1」ボタンを押して無限循環する瞬間を観察しましょう。',
      },
      {
        type: 'callout',
        kind: 'theorem',
        title: '定理：10進小数が2進数で有限桁で表せる必要十分条件',
        body: '正の有理数を既約分数 p/q で表したとき、<b>分母 q が 2 の累乗（q = 2<sup>k</sup>、すなわち素因数が 2 のみ）</b>である場合に限り2進数で有限桁に収まります。分母に 5 や 3 など 2 以外の素因数が残る場合、2進数では必ず {{term:repeating-binary}} になります。',
      },
      {
        type: 'table',
        headers: ['10進小数', '既約分数', '分母の素因数分解', '2進表現', '判定'],
        colAlign: ['c', 'c', '', '', 'c'],
        rows: [
          ['0.5', '1/2', '2 = 2<sup>1</sup>', '<code>0.1</code>', { text: '有限 ○', cls: 'c green' }],
          ['0.375', '3/8', '8 = 2<sup>3</sup>', '<code>0.011</code>', { text: '有限 ○', cls: 'c green' }],
          ['0.625', '5/8', '8 = 2<sup>3</sup>', '<code>0.101</code>', { text: '有限 ○', cls: 'c green' }],
          ['0.1', '1/10', '10 = 2 × <b class="red">5</b>', '<code>0.000110011…</code>', { text: '循環 ×', cls: 'c red' }],
          ['0.2', '1/5', '<b class="red">5</b>', '<code>0.00110011…</code>', { text: '循環 ×', cls: 'c red' }],
        ],
      },
      {
        type: 'callout',
        kind: 'advanced',
        title: '応用・実務：金額計算で 0.1 の誤差を避ける方法',
        body: '0.1 は2進数で循環小数になるため、浮動小数点数で 0.1 を 10 回加算しても厳密な 1.0 とは一致しないことがあります（丸め誤差の累積）。会計・金融システムでは、10進数のまま扱う十進型（Decimal / {{term:bcd}}）を使うか、最小通貨単位（円・セント）の整数で計算します。',
      },
    ],
  },

  {
    id: 'k1-hex',
    sub: '1-1 解説 ⑤・まとめ・理解度チェック',
    title: '8進数・16進数・BCD と 1-1 まとめ',
    tag: 'learn',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: '2進数 ⇔ 8進数・16進数の高速変換',
      },
      {
        type: 'p',
        text: '8 = 2<sup>3</sup>、16 = 2<sup>4</sup> の関係から、<b>2進数 3 ビットがちょうど 8進数 1 桁、4 ビットがちょうど 16進数 1 桁</b>に対応します。小数点を基準に整数部は左へ、小数部は右へ区切り、不足分は値が変わらない外側へ 0 を補います。',
      },
      {
        type: 'table',
        mono: true,
        compact: true,
        headers: ['10進', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '10', '11', '12', '13', '14', '15'],
        rows: [
          [{ text: '16進', th: true }, '0', '1', '2', '3', '4', '5', '6', '7', '8', '9', '<b>A</b>', '<b>B</b>', '<b>C</b>', '<b>D</b>', '<b>E</b>', '<b>F</b>'],
          [{ text: '2進', th: true }, '0000', '0001', '0010', '0011', '0100', '0101', '0110', '0111', '1000', '1001', '1010', '1011', '1100', '1101', '1110', '1111'],
        ],
      },
      {
        type: 'widget',
        widget: 'group',
        init: '1101011.101',
        title: '小数点基準の 3ビット／4ビット区切り変換',
        caption: '整数部は左端、小数部は右端に薄い 0 が補われる位置関係に注目しましょう。',
      },
      {
        type: 'example',
        title: '8進数 (57)₈ を10進数を経由せず16進数へ変換する',
        steps: [
          '8進数の各桁を3ビットの2進数へ展開する：5 → 101、7 → 111 → (101111)₂',
          '右端から4ビットずつ区切り、左端に不足する 0 を補う：0010 | 1111',
          '各4ビットを16進数へ読み替える：0010 → 2、1111 → F',
        ],
        result: '(57)₈ = (2F)₁₆（検算：5×8+7 = 47、2×16+15 = 47）',
      },
      {
        type: 'callout',
        kind: 'minor',
        title: '発展：BCD（2進化10進数）とゾーン／パック10進数',
        items: [
          '<b>{{term:bcd}}</b>：10進数の各桁をそのまま4ビットの2進数で表します（例：59 → <code>0101 1001</code>）。通常の2進数（<code>0011 1011</code>）とは異なる点に注意。',
          '<b>ゾーン（アンパック）10進数</b>：1桁を1バイト（上位4bitゾーン部＋下位4bit数値部）で表し、最終桁のゾーン部に符号を格納。',
          '<b>パック10進数</b>：1桁を4ビットに詰めて記憶効率を高め、末尾4ビットに符号を格納。',
        ],
      },
      {
        type: 'callout',
        kind: 'summary-box',
        title: '1-1 まとめ（重要公式・ルール）',
        items: [
          '<b>展開式</b>：r 進数の値は Σ d<sub>i</sub> × r<sup>i</sup>。n ビットの状態数は 2<sup>n</sup>、符号なし最大値は 2<sup>n</sup> − 1。',
          '<b>変換の向き</b>：10進整数→2進は「÷2 して余りを下から」、10進小数→2進は「×2 して整数部を上から」。',
          '<b>有限2進小数</b>：既約分数の分母が 2<sup>k</sup> のときのみ有限（0.1 は循環小数）。',
          '<b>8進⇔16進</b>：2進数を中継し、小数点から 3bit／4bit 単位で区切る。',
        ],
      },
      {
        type: 'heading',
        level: 2,
        text: '1-1 理解度チェック',
      },
      {
        type: 'quiz',
        id: 'q-1-1-1',
        no: '確認1',
        level: 'basic',
        title: '2進数で有限桁で表せる小数',
        prompt: '次の10進小数のうち、2進数で有限桁として正確に表現<b>できる</b>ものはどれか。',
        choices: [
          { k: 'ア', text: '0.1' },
          { k: 'イ', text: '0.2' },
          { k: 'ウ', text: '0.3' },
          { k: 'エ', text: '0.375' },
        ],
        answer: 'エ（0.375）',
        explanation: '0.375 = 3/8 = 3 / 2³ であり、分母が 2 の累乗なので (0.011)₂ と有限桁で表せます。ア〜ウは分母に素因数 5 が残るため循環小数になります。',
        refPage: 'k1-frac',
      },
      {
        type: 'quiz',
        id: 'q-1-1-2',
        no: '確認2',
        level: 'mid',
        title: '16進小数の10進変換',
        prompt: '16進数 (0.C)₁₆ を10進数で表した値はどれか。',
        choices: [
          { k: 'ア', text: '0.12' },
          { k: 'イ', text: '0.625' },
          { k: 'ウ', text: '0.75' },
          { k: 'エ', text: '0.875' },
        ],
        answer: 'ウ（0.75）',
        explanation: '16進の C は 12、小数第1位の重みは 16⁻¹ = 1/16 です。よって 12 × (1/16) = 12/16 = 3/4 = 0.75 です。',
        refPage: 'k1-hex',
      },
    ],
  },
]);

/* =====================================================================
   1-2 2進数の計算と数値表現（2の補数・固定小数点数・浮動小数点数）
   ===================================================================== */
Textbook.addSectionPages('ap', 'ch01-2', [
  {
    id: 'k1-neg',
    sub: '1-2 解説 ①',
    title: '2の補数と負の数の表現・表現範囲',
    tag: 'learn',
    keyPoints: [
      { id: 'kp-twos-range', kind: 'formula', label: 'nビット2の補数の表現範囲', summary: '−2^(n−1) 〜 2^(n−1) − 1（8bit なら −128 〜 127）。' },
    ],
    blocks: [
      {
        type: 'callout',
        kind: 'goal',
        title: '1-2 の学習目標',
        items: [
          '2の補数による負数の生成手順と、引き算を足し算で処理できる数学的理由を説明できる。',
          'n ビットの符号なし整数・2の補数それぞれの表現範囲とオーバーフロー判定条件を答えられる。',
          '固定小数点数と浮動小数点数（特に IEEE 754 単精度・倍精度）の構造と変換手順を理解する。',
        ],
      },
      {
        type: 'callout',
        kind: 'intro',
        title: '導入：なぜ引き算専用の回路を作らないのか',
        body: 'コンピュータの ALU（演算装置）は、極力少ない回路で高速に計算したいという要請があります。そこで負の数に {{term:twos-complement}} を採用すると、<code>a − b = a + (−b)</code> として<b>減算を加算回路だけで実行でき</b>、しかも +0 と −0 の重複も解消できます。',
      },
      {
        type: 'heading',
        level: 2,
        text: '3つの符号付き表現の比較（4ビット）',
      },
      {
        type: 'table',
        mono: true,
        headers: ['ビット列', '符号付き絶対値', '1の補数', '2の補数'],
        rows: [
          ['0111', '+7', '+7', '+7'],
          ['0001', '+1', '+1', '+1'],
          ['0000', '+0', '+0', '<b>0</b>'],
          ['1111', '−7', { text: '−0', cls: 'c red' }, '−1'],
          ['1001', '−1', '−6', '−7'],
          ['1000', { text: '−0', cls: 'c red' }, '−7', '<b>−8</b>'],
          [{ text: '範囲', th: true }, '−7〜+7', '−7〜+7', '<b>−8〜+7</b>'],
        ],
      },
      {
        type: 'formula',
        label: 'n ビット2の補数の値と表現範囲',
        expr: 'x = −b<sub>n−1</sub>×2<sup>n−1</sup> + Σ<sub>i=0</sub><sup>n−2</sup> b<sub>i</sub>×2<sup>i</sup>　（範囲：−2<sup>n−1</sup> ≤ x ≤ 2<sup>n−1</sup> − 1）',
        condition: '最上位ビット b<sub>n−1</sub> が符号ビット（0: 非負、1: 負）',
        symbols: [
          { sym: 'n', desc: '語長（ビット幅。例：8, 16, 32, 64）', unit: 'bit' },
          { sym: 'b<sub>n−1</sub>', desc: '最上位ビット（重みが −2<sup>n−1</sup>）', unit: '0 または 1' },
          { sym: '−x の構成', desc: 'x の全ビット反転（1の補数）+ 1 ≡ 2<sup>n</sup> − x (mod 2<sup>n</sup>)', unit: 'n bit' },
        ],
        note: '先頭ビットにだけマイナスの重み −2^(n−1) を与えると見なすと、補数ビット列から10進数へ一瞬で戻せます。',
      },
      {
        type: 'widget',
        widget: 'comp',
        init: '-20',
        title: '8ビット2の補数生成ステップ',
        caption: '負数を変えて「絶対値 → 反転 → +1」と先頭重み −128 による検算を確認できます。',
      },
      {
        type: 'widget',
        widget: 'wheel',
        title: '4ビット数の輪：表現範囲とオーバーフロー境界',
        caption: '時計回りに +1 進むと +7(0111) の次が −8(1000) へ折り返します。この境目をまたぐ現象がオーバーフローです。',
      },
      {
        type: 'callout',
        kind: 'pit',
        title: 'つまずきポイント：表現範囲の非対称性とあふれ判定',
        items: [
          '<b>負の側が1つ広い</b>：0 を非負側に含むため、8ビットは <code>−128 〜 +127</code>（+128 は表せない）。',
          '<b>{{term:overflow}} の見分け方</b>：同符号どうし（正＋正、負＋負）を加算したのに<b>結果の符号が反転したとき</b>に必ずオーバーフローが発生します。異符号どうしの加算では起きません。',
        ],
      },
    ],
  },

  {
    id: 'k1-float',
    sub: '1-2 解説 ②',
    title: '固定小数点数と浮動小数点数（正規化・バイアス表現）',
    tag: 'learn',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: '固定小数点数と浮動小数点数の違い',
      },
      {
        type: 'p',
        text: '実数（小数を含む数）を有限ビットで表す方式には、{{term:fixed-point}} と {{term:floating-point}} の2つがあります。',
      },
      {
        type: 'table',
        headers: ['方式', '仕組み', '長所', '短所・用途'],
        rows: [
          ['<b>固定小数点数</b>', '小数点の位置を特定のビット位置に固定する（整数は最下位右に固定）', '回路が単純で高速。等間隔の精度を保てる', '表現できる値の範囲（ダイナミックレンジ）が狭い。整数演算・組込み制御向け'],
          ['<b>浮動小数点数</b>', '数値を「符号 × 仮数 × 基数<sup>指数</sup>」に分解して格納する', '極小値から天文学的な大数まで広い範囲を扱える', '指数に応じた丸め誤差が生じる。科学技術計算・CG・AI計算向け'],
        ],
      },
      {
        type: 'heading',
        level: 2,
        text: '浮動小数点数の3要素と「正規化」',
      },
      {
        type: 'p',
        text: '同じ数値 <code>0.001101₂</code> は、<code>0.001101 × 2⁰</code> とも <code>0.1101 × 2⁻²</code> とも <code>1.101 × 2⁻³</code> とも書けます。しかし先頭に無駄な 0 を置くと仮数部の有効桁が減ってしまいます。そこで先頭の 0 を除いて有効数字を最大限詰める操作を {{term:normalization}} と呼びます。',
      },
      {
        type: 'callout',
        kind: 'definition',
        title: '定義：正規化とバイアス表現（エクセス表現）',
        items: [
          '<b>正規化（IEEE 754 方式）</b>：2進数を <code>1.xxxx₂ × 2<sup>e</sup></code> の形に揃えます。最上位の「1.」は常に 1 で固定なので記憶領域に書かず省略し（<b>ケチ表現／暗黙の1</b>）、仮数部の精度を実質 1 ビット分増やします。',
          '<b>{{term:bias-exponent}}</b>：正負の指数 e に一定の定数 B（単精度なら 127）を加えた <code>E = e + B</code> を符号なし整数として格納します。これにより浮動小数点数の大小比較がビット列の辞書順比較と一致します。',
        ],
      },
      {
        type: 'figure',
        caption: 'IEEE 754 単精度浮動小数点数（32ビット）のビット割り当て',
        legend: ['赤：符号部 S (1bit)', '青：指数部 E (8bit / バイアス127)', '緑：仮数部 M (23bit / 小数部のみ格納)'],
        svg: `<svg viewBox="0 0 660 120" width="660">
          <g font-family="var(--font)" text-anchor="middle">
            <rect x="14" y="34" width="52" height="44" rx="6" fill="var(--red-bg)" stroke="var(--red)" stroke-width="2"/>
            <text x="40" y="61" font-family="var(--mono)" font-size="16" font-weight="800" fill="var(--red)">S</text>
            <text x="40" y="24" font-size="12" font-weight="700" fill="var(--red)">1 bit</text>
            <text x="40" y="98" font-size="11.5" fill="var(--muted)">bit 31</text>

            <rect x="74" y="34" width="184" height="44" rx="6" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2"/>
            <text x="166" y="61" font-family="var(--mono)" font-size="16" font-weight="800" fill="var(--primary)">指数部 E（e + 127）</text>
            <text x="166" y="24" font-size="12" font-weight="700" fill="var(--primary)">8 bit（1〜254が正規化数）</text>
            <text x="166" y="98" font-size="11.5" fill="var(--muted)">bit 30 〜 bit 23</text>

            <rect x="266" y="34" width="380" height="44" rx="6" fill="var(--green-bg)" stroke="var(--green)" stroke-width="2"/>
            <text x="456" y="61" font-family="var(--mono)" font-size="16" font-weight="800" fill="var(--green)">仮数部 M（1.M の小数部のみ）</text>
            <text x="456" y="24" font-size="12" font-weight="700" fill="var(--green)">23 bit（暗黙の 1 を含め実質 24 bit 精度）</text>
            <text x="456" y="98" font-size="11.5" fill="var(--muted)">bit 22 〜 bit 0</text>
          </g>
        </svg>`,
      },
    ],
  },

  {
    id: 'k1-ieee754',
    sub: '1-2 解説 ③・まとめ・理解度チェック',
    title: 'IEEE 754 浮動小数点数の計算とシミュレーション',
    tag: 'learn',
    keyPoints: [
      { id: 'kp-ieee754', kind: 'formula', label: 'IEEE 754 単精度の表現式', summary: '(−1)^S × (1.M)₂ × 2^(E−127)（符号1・指数8・仮数23bit）。倍精度は符号1・指数11・仮数52bit（バイアス1023）。' },
    ],
    blocks: [
      {
        type: 'p',
        text: '現代のほぼすべての CPU とプログラミング言語（C の <code>float</code>/<code>double</code>、Java、Python 等）は国際規格 {{term:ieee754}} を採用しています。',
      },
      {
        type: 'formula',
        label: 'IEEE 754 単精度（32ビット）正規化数の値',
        expr: 'V = (−1)<sup>S</sup> × (1 + M × 2<sup>−23</sup>) × 2<sup>E − 127</sup>　= (−1)<sup>S</sup> × (1.M)<sub>2</sub> × 2<sup>E − 127</sup>',
        condition: '1 ≤ E ≤ 254 の正規化数（E=0 は 0／非正規化数、E=255 は ∞／NaN）',
        symbols: [
          { sym: 'S', desc: '符号ビット（0: 正、1: 負）', unit: '1 bit' },
          { sym: 'E', desc: 'バイアス 127 を加えた指数部（実指数 e = E − 127）', unit: '8 bit' },
          { sym: 'M', desc: '仮数部（正規化後の小数点以下23ビット）', unit: '23 bit' },
        ],
        note: '64ビット倍精度（double）は S=1bit、E=11bit（バイアス 1023）、M=52bit（有効桁 約15〜17桁）です。',
      },
      {
        type: 'example',
        title: '10進数 −6.75 を IEEE 754 単精度（32ビット）に変換する',
        steps: [
          '<b>符号部 S</b>：負の数なので <code>S = 1</code>。',
          '<b>絶対値を2進数化</b>：6 = (110)₂、0.75 = 0.5 + 0.25 = (.11)₂ より <code>6.75 = (110.11)₂</code>。',
          '<b>正規化（1.xxxx × 2<sup>e</sup>）</b>：小数点を左に2桁移動し、<code>(110.11)₂ = 1.1011₂ × 2<sup>2</sup></code>（よって実指数 e = 2）。',
          '<b>指数部 E（バイアス +127）</b>：<code>E = 2 + 127 = 129 = 128 + 1 = (10000001)₂</code>。',
          '<b>仮数部 M（23ビット）</b>：先頭の「1.」を省略し、小数点以下の <code>1011</code> を左詰めで格納、残りを 0 で埋める → <code>10110000000000000000000</code>。',
        ],
        result: '1 10000001 10110000000000000000000（16進：0xC0D80000）',
      },
      {
        type: 'widget',
        widget: 'ieee754',
        init: { value: -6.75 },
        title: 'IEEE 754 単精度（32ビット）インタラクティブ・ビジュアライザ',
        caption: '「0.1」ボタンを押すと丸め誤差が発生する様子や、各ビットを直接押したときの実数値変化を確認できます。',
      },
      {
        type: 'table',
        compact: true,
        headers: ['形式', '総ビット数', '符号 S', '指数 E（バイアス）', '仮数 M', '10進有効桁の目安'],
        colAlign: ['', 'c', 'c', 'c', 'c', 'c'],
        rows: [
          ['単精度（float）', '32 bit', '1', '8（127）', '23', '約 7 桁'],
          ['倍精度（double）', '64 bit', '1', '11（1023）', '52', '約 15〜17 桁'],
        ],
      },
      {
        type: 'callout',
        kind: 'summary-box',
        title: '1-2 まとめ',
        items: [
          '<b>2の補数</b>：反転＋1 で負数を表現。n ビットの範囲は <code>−2<sup>n−1</sup> 〜 2<sup>n−1</sup> − 1</code>。',
          '<b>IEEE 754 単精度</b>：符号 1bit・指数 8bit（バイアス127）・仮数 23bit（ケチ表現で先頭の 1 を省略）。',
          '<b>特殊値</b>：指数部 E = 0（全0）は 0 または非正規化数、E = 255（全1）は ∞（M=0）または NaN（M≠0）。',
        ],
      },
      {
        type: 'heading',
        level: 2,
        text: '1-2 理解度チェック',
      },
      {
        type: 'quiz',
        id: 'q-1-2-1',
        no: '確認1',
        level: 'hi',
        title: 'IEEE 754 単精度の指数部バイアス',
        prompt: 'IEEE 754 単精度浮動小数点数で実数 <code>1.5 × 2<sup>3</sup></code>（= 12）を表すとき、8ビットの指数部 E の値（10進）とビット列の組合せとして正しいものはどれか。',
        choices: [
          { k: 'ア', text: '3（00000011）' },
          { k: 'イ', text: '124（01111100）' },
          { k: 'ウ', text: '130（10000010）' },
          { k: 'エ', text: '131（10000011）' },
        ],
        answer: 'ウ（130 / 10000010）',
        explanation: '単精度のバイアスは 127 です。実指数 e = 3 にバイアスを加えると E = 3 + 127 = 130 = 128 + 2 = (10000010)₂ となります。',
        refPage: 'k1-ieee754',
      },
    ],
  },
]);

/* =====================================================================
   1-3 シフト演算と2進数のかけわり算
   ===================================================================== */
Textbook.addSectionPages('ap', 'ch01-3', [
  {
    id: 'k1-shift',
    sub: '1-3 解説 ①',
    title: '論理シフト・算術シフトとあふれ（オーバーフロー）',
    tag: 'learn',
    keyPoints: [
      { id: 'kp-shift', kind: 'formula', label: 'シフト演算の倍率と補完ビット', summary: '左 k ビット = ×2^k、右 k ビット = ÷2^k。算術右シフトのみ空いた上位へ符号ビットを複製する。' },
    ],
    blocks: [
      {
        type: 'callout',
        kind: 'goal',
        title: '1-3 の学習目標',
        items: [
          '論理シフトと算術シフトで「符号ビットの扱い」と「空いた位置に入るビット」の違いを説明できる。',
          'シフト演算におけるオーバーフロー発生条件と、負の奇数の算術右シフト（−∞方向切捨て）を理解する。',
          'シフトと加算・減算を組み合わせて「x の定数倍」を計算・読み取りできる。',
        ],
      },
      {
        type: 'callout',
        kind: 'intro',
        title: '導入：10進数で0を付ける＝×10 と同じ原理',
        body: '10進数の 35 を左に1桁ずらして 0 を補うと 350（×10）になります。同様に2進数では、<b>左に k ビットずらすと 2<sup>k</sup> 倍</b>、<b>右に k ビットずらすと 1/2<sup>k</sup> 倍</b>（端数切捨て）になります。乗算回路よりシフト回路の方が遥かに高速なため、コンパイラの最適化や組込み処理で多用されます。',
      },
      {
        type: 'table',
        headers: ['項目', '{{term:logical-shift}}', '{{term:arithmetic-shift}}'],
        rows: [
          ['対象データ', '符号なし整数・ビット列', '符号付き整数（2の補数）'],
          ['符号ビット（最上位）', '他ビットと一緒に移動する', '<b>固定（移動しない）</b>'],
          ['左シフトで空く右端', '0 を補う', '0 を補う'],
          ['右シフトで空く左端', '0 を補う', '<b>符号ビットと同じ値</b>（正なら0、負なら1）'],
          ['あふれ（左シフト）', '左端から 1 がはみ出したとき', '符号ビットと異なる値がはみ出したとき'],
        ],
      },
      {
        type: 'figure',
        caption: '負数 −16 (11110000) の2ビット算術右シフト：符号ビット 1 をコピーすることで −16 ÷ 4 = −4 を保つ',
        legend: ['赤枠：符号ビット', '青セル：1 のビット', '赤矢印：符号ビットの複製'],
        svg: `<svg viewBox="0 0 640 164" width="640">
          <defs><marker id="m-ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--red)"/></marker></defs>
          <g font-family="var(--mono)" font-size="18" text-anchor="middle">
            <text x="20" y="24" text-anchor="start" font-family="var(--font)" font-size="13.5" font-weight="700" fill="var(--muted)">−16 を右へ 2 ビット算術シフト</text>
            <g transform="translate(24,38)">
              <rect x="0" y="0" width="38" height="38" rx="6" fill="var(--b1)" stroke="var(--red)" stroke-width="3"/><text x="19" y="26" fill="#fff">1</text>
              <rect x="44" y="0" width="38" height="38" rx="6" fill="var(--b1)"/><text x="63" y="26" fill="#fff">1</text>
              <rect x="88" y="0" width="38" height="38" rx="6" fill="var(--b1)"/><text x="107" y="26" fill="#fff">1</text>
              <rect x="132" y="0" width="38" height="38" rx="6" fill="var(--b1)"/><text x="151" y="26" fill="#fff">1</text>
              <rect x="176" y="0" width="38" height="38" rx="6" fill="var(--b0)"/><text x="195" y="26" fill="var(--muted)">0</text>
              <rect x="220" y="0" width="38" height="38" rx="6" fill="var(--b0)"/><text x="239" y="26" fill="var(--muted)">0</text>
              <rect x="264" y="0" width="38" height="38" rx="6" fill="var(--b0)"/><text x="283" y="26" fill="var(--muted)">0</text>
              <rect x="308" y="0" width="38" height="38" rx="6" fill="var(--b0)"/><text x="327" y="26" fill="var(--muted)">0</text>
            </g>
            <text x="392" y="63" font-family="var(--font)" font-size="14" font-weight="700" fill="var(--ink)" text-anchor="start">= −16</text>

            <g transform="translate(24,110)">
              <rect x="0" y="0" width="38" height="38" rx="6" fill="var(--b1)" stroke="var(--red)" stroke-width="3"/><text x="19" y="26" fill="#fff">1</text>
              <rect x="44" y="0" width="38" height="38" rx="6" fill="var(--red)"/><text x="63" y="26" fill="#fff">1</text>
              <rect x="88" y="0" width="38" height="38" rx="6" fill="var(--red)"/><text x="107" y="26" fill="#fff">1</text>
              <rect x="132" y="0" width="38" height="38" rx="6" fill="var(--b1)"/><text x="151" y="26" fill="#fff">1</text>
              <rect x="176" y="0" width="38" height="38" rx="6" fill="var(--b1)"/><text x="195" y="26" fill="#fff">1</text>
              <rect x="220" y="0" width="38" height="38" rx="6" fill="var(--b1)"/><text x="239" y="26" fill="#fff">1</text>
              <rect x="264" y="0" width="38" height="38" rx="6" fill="var(--b0)"/><text x="283" y="26" fill="var(--muted)">0</text>
              <rect x="308" y="0" width="38" height="38" rx="6" fill="var(--b0)"/><text x="327" y="26" fill="var(--muted)">0</text>
            </g>
            <text x="392" y="135" font-family="var(--font)" font-size="14" font-weight="700" fill="var(--primary)" text-anchor="start">= −4（−16 ÷ 4）</text>
            <path d="M43 79Q43 96 86 106" stroke="var(--red)" stroke-width="2" fill="none" marker-end="url(#m-ar3)"/>
            <path d="M43 79Q72 92 130 106" stroke="var(--red)" stroke-width="2" fill="none" marker-end="url(#m-ar3)"/>
            <text x="392" y="96" font-family="var(--font)" font-size="12.5" font-weight="700" fill="var(--red)" text-anchor="start">空きに符号ビット(1)を複製</text>
          </g>
        </svg>`,
      },
      {
        type: 'widget',
        widget: 'shift',
        init: '-16',
        title: '8ビット論理シフト／算術シフト・シミュレータ',
        caption: '「−16」で算術右と論理右の違い、および「100」で算術左シフトによるオーバーフローを実験しましょう。',
      },
    ],
  },

  {
    id: 'k1-shift-mul',
    sub: '1-3 解説 ②・まとめ・理解度チェック',
    title: 'シフト演算を用いたかけ算・わり算と注意点',
    tag: 'learn',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'シフトと加減算による定数倍の計算',
      },
      {
        type: 'p',
        text: '任意の定数 c は 2 の累乗の和（または差）に分解できるため、<code>x × c</code> はシフトと加減算の組み合わせに変換できます。応用情報午前では「手順どおりにシフト＋加算したとき x の何倍になるか」が定番問題です。',
      },
      {
        type: 'formula',
        label: 'シフト演算による乗除算の対応関係',
        expr: '左に k ビットシフト = x × 2<sup>k</sup>　／　右に k ビットシフト = ⌊ x / 2<sup>k</sup> ⌋',
        condition: '左シフトはオーバーフローが起きない範囲で成立。右シフトは −∞ 方向への床関数 ⌊·⌋',
        symbols: [
          { sym: 'x', desc: '元の整数値（符号付きなら算術シフトを使用）', unit: '整数' },
          { sym: 'k', desc: 'シフトするビット数（k ≥ 0）', unit: 'bit' },
          { sym: '⌊·⌋', desc: '床関数（その値以下の最大の整数へ切り捨て）', unit: '整数' },
        ],
        note: '正の整数 7 を右に1ビットシフトすると ⌊3.5⌋ = 3、負の整数 −3（11111101）を算術右シフトすると 11111110 = −2 = ⌊−1.5⌋ になります（0方向ではなく −∞ 方向）。',
      },
      {
        type: 'example',
        title: '「x を左に 2 ビットシフトして x を加え、さらに左に 1 ビットシフト」は何倍か',
        steps: [
          'x を左に 2 ビットシフトする：<code>x × 2<sup>2</sup> = 4x</code>',
          'そこに元の x を加える：<code>4x + x = 5x</code>',
          'さらに左に 1 ビットシフトする：<code>5x × 2<sup>1</sup> = 10x</code>',
        ],
        result: '元の値 x の 10 倍（2進表現 10 = (1010)₂ = 8 + 2 と一致）',
        note: '逆に「x を 10 倍にする手順」を求めるときは、10 を2進数 (1010)₂ に直し、<code>(x ≪ 3) + (x ≪ 1)</code> と分解します。',
      },
      {
        type: 'callout',
        kind: 'summary-box',
        title: '1-3 まとめ',
        items: [
          '符号付き整数の ×2<sup>k</sup>・÷2<sup>k</sup> には必ず<b>算術シフト</b>を使う（右シフト時は符号ビットをコピー）。',
          '算術左シフトのオーバーフローは「符号ビットと異なる値が押し出された瞬間」に発生する。',
          '定数倍の問題は「左 k ビット → ×2<sup>k</sup>」に機械的に置き換えて代数式を立てればミスを防げる。',
        ],
      },
      {
        type: 'heading',
        level: 2,
        text: '1-3 理解度チェック',
      },
      {
        type: 'quiz',
        id: 'q-1-3-1',
        no: '確認1',
        level: 'hi',
        title: 'シフトと加算による倍率',
        prompt: '正の整数 x を左に 3 ビット論理シフトした値から、元の x を引いた結果は x の何倍か（あふれは起きないものとする）。',
        choices: [
          { k: 'ア', text: '5倍' },
          { k: 'イ', text: '6倍' },
          { k: 'ウ', text: '7倍' },
          { k: 'エ', text: '9倍' },
        ],
        answer: 'ウ（7倍）',
        explanation: '左に 3 ビットシフトすると 2³ = 8 倍（8x）になります。そこから元の x を引くので 8x − x = 7x（7倍）です。',
        refPage: 'k1-shift-mul',
      },
      {
        type: 'quiz',
        id: 'q-1-3-2',
        no: '確認2',
        level: 'mid',
        title: '負の奇数の算術右シフト',
        prompt: '8ビットの2の補数で表された −5（<code>11111011</code>）を右に 1 ビット算術シフトした結果を10進数で表すとどれか。',
        choices: [
          { k: 'ア', text: '−3' },
          { k: 'イ', text: '−2' },
          { k: 'ウ', text: '125' },
          { k: 'エ', text: '126' },
        ],
        answer: 'ア（−3）',
        explanation: '算術右シフトでは左端に符号ビット 1 が入るため <code>11111101</code> となります。−128 + 64 + 32 + 16 + 8 + 4 + 1 = −3（⌊−5/2⌋ = ⌊−2.5⌋ = −3）。なお論理右シフトだと <code>01111101</code> = 125（ウ）になります。',
        refPage: 'k1-shift',
      },
    ],
  },
]);

/* =====================================================================
   1-4 誤差
   ===================================================================== */
Textbook.addSectionPages('ap', 'ch01-4', [
  {
    id: 'k1-err-types',
    sub: '1-4 解説 ①',
    title: '数値計算で生じる5種類の誤差の体系',
    tag: 'learn',
    keyPoints: [
      { id: 'kp-5errors', kind: 'definition', label: '数値計算の5大誤差', summary: '桁あふれ（オーバーフロー/アンダーフロー）・丸め誤差・打切り誤差・桁落ち・情報落ち。' },
    ],
    blocks: [
      {
        type: 'callout',
        kind: 'goal',
        title: '1-4 の学習目標',
        items: [
          '桁あふれ誤差・丸め誤差・打切り誤差・桁落ち・情報落ちの発生原因を正確に区別できる。',
          '桁落ちと情報落ちが浮動小数点演算で起きる仕組みを、有効桁数と指数桁合わせから説明できる。',
          'それぞれの誤差を低減・回避するための式変形や計算順序の工夫を答えられる。',
        ],
      },
      {
        type: 'callout',
        kind: 'intro',
        title: '導入：数学では正しい式がプログラムでは大誤差を生む',
        body: 'コンピュータのメモリは有限のため、実数は常に有限の有効桁数（単精度で約7桁、倍精度で約15桁）で近似されます。そのため数学的には同値な2つの式であっても、<b>計算の順序や式の形が違うだけで結果が大きく狂う</b>ことがあります。',
      },
      {
        type: 'heading',
        level: 2,
        text: '5つの誤差の比較一覧',
      },
      {
        type: 'table',
        headers: ['誤差の名称', '発生原因', '代表的な例・回避策'],
        rows: [
          ['<b>桁あふれ誤差</b><br>（{{term:overflow}} / {{term:underflow}}）', '計算結果が表現可能な最大値を超える（オーバーフロー）、または 0 に近すぎて表現可能な最小正数を下回る（アンダーフロー）', '乗除算の順序を変えて途中値が極端に大きく／小さくならないようにする。より広い型（倍精度など）を使う。'],
          ['<b>{{term:rounding-error}}</b>', '有限桁に収めるために最下位桁より下を四捨五入・切捨て・切上げしたときに生じる誤差', '10進の 0.1 の2進格納、1/3 の小数表現など。金額計算では整数化や十進型を使う。'],
          ['<b>{{term:truncation-error}}</b>', '無限に続く計算（無限級数・微分積分・反復近似）を有限回で打ち切ることによる誤差', 'e<sup>x</sup> のテイラー展開を第 n 項で止める、ニュートン法を一定回数で終了する。反復回数・分割数を増やす。'],
          ['<b>{{term:cancellation}}</b>', '<b>値がほぼ等しい2つの数の減算</b>で上位桁が打ち消し合い、有効桁数が急減する現象', '√(a+1)−√a や2次方程式の解の公式。有理化や解と係数の関係で減算を回避する。'],
          ['<b>{{term:loss-of-trailing}}</b>', '<b>絶対値が極端に異なる2つの数の加減算</b>で、指数桁合わせ時に小さい数の下位桁が仮数部から押し出される現象', '100 + 0.0001 を繰り返す和。<b>絶対値の小さいものから順に足す</b>（またはカハンの加算アルゴリズム）。'],
        ],
      },
      {
        type: 'callout',
        kind: 'pit',
        title: '試験で最頻出の混同ポイント：「桁落ち」vs「情報落ち」',
        items: [
          '<b>桁落ち</b>＝「<b>ほぼ同じ大きさ</b>の数の<b>引き算</b>」（上位桁が消えて有効桁数が減る）',
          '<b>情報落ち</b>＝「<b>大きさが極端に違う</b>数の<b>足し算・引き算</b>」（小さい数の下位桁が切り捨てられる）',
          'また「<b>丸め誤差</b>（1回の表現限界による端数処理）」と「<b>打切り誤差</b>（無限計算を途中で止めるアルゴリズム側の誤差）」の区別も頻出です。',
        ],
      },
    ],
  },

  {
    id: 'k1-err-loss',
    sub: '1-4 解説 ②・まとめ・理解度チェック',
    title: '桁落ち・情報落ちのメカニズムとシミュレーション',
    tag: 'learn',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: '桁落ちの具体例と回避策（有理化）',
      },
      {
        type: 'example',
        title: '有効桁数 5 桁で √10001 − √10000 を計算したときの桁落ち',
        problem: '有効数字 5 桁の浮動小数点計算機で <code>√10001 − √10000</code> を直接計算した場合と、有理化した場合を比較せよ（真の値 ≈ 0.004999875）。',
        steps: [
          '<b>直接計算</b>：√10001 = 100.004999… → 有効5桁に丸めると <code>100.00</code>。√10000 = <code>100.00</code>。',
          '両者を引くと <code>100.00 − 100.00 = 0</code> となり、有効桁数がすべて失われる（<b>相対誤差 100%</b>）。',
          '<b>回避策（分子の有理化）</b>：分母・分子に (√10001 + √10000) を掛けて引き算を足し算へ変形する：<br><code>√10001 − √10000 = 1 / (√10001 + √10000)</code>',
          '同じ有効5桁で計算すると <code>1 / (100.00 + 100.00) = 1 / 200.00 = 0.0050000</code>（<b>相対誤差 0.0025%</b>）。',
        ],
        result: '有理化により相対誤差を 100% → 0.0025% まで劇的に改善できる',
      },
      {
        type: 'heading',
        level: 2,
        text: '情報落ちの具体例と回避策（小さい順に加算）',
      },
      {
        type: 'formula',
        label: '浮動小数点加算における指数桁合わせと情報落ち',
        expr: '1.0000 × 10<sup>2</sup> + 1.0000 × 10<sup>−3</sup> = (1.0000 + <span class="red">0.00001</span>) × 10<sup>2</sup> → 1.0000 × 10<sup>2</sup>',
        condition: '仮数部が 10 進有効 5 桁の場合（小数第 5 位以下が桁あふれして消失）',
        symbols: [
          { sym: '10<sup>2</sup>', desc: '大きい数の指数に合わせて小さい数の仮数部を右へ 5 桁シフト', unit: '無次元' },
          { sym: '0.00001', desc: '仮数部 5 桁の枠外へ押し出され切り捨てられる微小量', unit: '無次元' },
        ],
        note: '微小値 0.001 を 1000 回足せば本来 +1.0 の寄与になりますが、毎回 100 に直接足すと 1000 回すべて無視されます。微小値どうしを先に足し合わせてから大きい数へ加えれば防げます。',
      },
      {
        type: 'widget',
        widget: 'error-sim',
        title: '桁落ち・情報落ちインタラクティブ・シミュレータ',
        caption: 'タブで「①桁落ち」「②情報落ち」を切り替え、有効桁数やパラメータを変えながら誤差の急増と回避策の効果を体感しましょう。',
      },
      {
        type: 'callout',
        kind: 'advanced',
        title: '応用：2次方程式 ax² + bx + c = 0 での桁落ち回避',
        body: '<code>b² ≫ 4ac</code> のとき、<code>√(b² − 4ac) ≈ |b|</code> となるため、解の公式 <code>(−b ± √(b² − 4ac)) / 2a</code> のうち分子が引き算になる方の解で深刻な桁落ちが起きます。対策として、<b>絶対値が大きい方の解 x<sub>1</sub> を加算側で求め、もう一方の解は解と係数の関係 <code>x<sub>2</sub> = c / (a x<sub>1</sub>)</code> で求める</b>のが数値計算の定石です。',
      },
      {
        type: 'callout',
        kind: 'summary-box',
        title: '1-4 まとめ',
        items: [
          '<b>桁落ち</b>（ほぼ等しい数の減算）→ 有理化・式変形・解と係数の関係で減算を回避。',
          '<b>情報落ち</b>（絶対値差が大きい加算）→ 絶対値の小さい順に足し合わせる。',
          '<b>丸め誤差</b>（有限桁の端数処理）と<b>打切り誤差</b>（無限計算の中断）を正確に区別する。',
        ],
      },
      {
        type: 'heading',
        level: 2,
        text: '1-4 理解度チェック',
      },
      {
        type: 'quiz',
        id: 'q-1-4-1',
        no: '確認1',
        level: 'hi',
        title: '情報落ちの説明と回避策',
        prompt: '浮動小数点数の加算において、絶対値の非常に大きい数と非常に小さい数を加算したときに小さい数の下位桁が結果に反映されない現象と、その回避策の組合せとして適切なものはどれか。',
        choices: [
          { k: 'ア', text: '桁落ち ／ 式を有理化して減算を避ける' },
          { k: 'イ', text: '情報落ち ／ 絶対値の小さい数から順に加算する' },
          { k: 'ウ', text: '打切り誤差 ／ 反復計算の回数を増やす' },
          { k: 'エ', text: 'アンダーフロー ／ 絶対値の大きい数から順に加算する' },
        ],
        answer: 'イ（情報落ち ／ 絶対値の小さい数から順に加算する）',
        explanation: '絶対値の差が大きい数の加算で小さい数が無視される現象が「情報落ち」です。小さい数どうしを先に加算して桁を大きくしてから大きい数と足すことで回避できます。',
        refPage: 'k1-err-loss',
      },
    ],
  },
]);

/* =====================================================================
   1-5 集合と論理演算
   ===================================================================== */
Textbook.addSectionPages('ap', 'ch01-5', [
  {
    id: 'k1-set-venn',
    sub: '1-5 解説 ①',
    title: '集合・ベン図とド・モルガンの法則',
    tag: 'learn',
    keyPoints: [
      { id: 'kp-demorgan', kind: 'theorem', label: 'ド・モルガンの法則', summary: '¬(A ∪ B) = Ā ∩ B̄、¬(A ∩ B) = Ā ∪ B̄。論理演算でも ¬(A∨B)=¬A∧¬B、¬(A∧B)=¬A∨¬B。' },
    ],
    blocks: [
      {
        type: 'callout',
        kind: 'goal',
        title: '1-5 の学習目標',
        items: [
          '和集合・積集合・補集合・差集合をベン図と集合演算式で相互に変換できる。',
          '交換・結合・分配・吸収・ド・モルガンの法則を用いて集合式・論理式を同値変形できる。',
          '命題（逆・裏・対偶）、真理値表、カルノー図法を用いて論理式を検証・簡単化できる。',
        ],
      },
      {
        type: 'callout',
        kind: 'intro',
        title: '導入：検索条件・SQL・分岐条件・論理回路はすべて同じ代数',
        body: 'データベースの <code>WHERE</code> 条件、プログラムの <code>if (!(a || b))</code>、ハードウェアの論理ゲート回路は、見た目は違ってもすべて同じ<b>ブール代数（集合と論理演算）</b>に従います。{{term:venn-diagram}} で包含関係を可視化し、{{term:demorgan}} で条件を自在に変形できるようになれば、複数分野でそのまま応用できます。',
      },
      {
        type: 'heading',
        level: 2,
        text: '基本の集合演算と重要法則',
      },
      {
        type: 'table',
        headers: ['演算名', '集合記法', '論理記法', '意味'],
        colAlign: ['', 'c', 'c', ''],
        rows: [
          ['積集合（論理積 AND）', 'A ∩ B', 'A ∧ B（A·B）', 'A と B の両方に属する（両方真のときのみ真）'],
          ['和集合（論理和 OR）', 'A ∪ B', 'A ∨ B（A+B）', 'A または B の少なくとも一方に属する'],
          ['補集合（否定 NOT）', '<span class="overline">A</span>', '¬A', '全体集合 U のうち A に属さない領域'],
          ['排他的論理和（XOR）', '(A∩<span class="overline">B</span>)∪(<span class="overline">A</span>∩B)', 'A ⊕ B', 'A と B の値が異なるときだけ真（一方のみに属する）'],
        ],
      },
      {
        type: 'formula',
        label: 'ド・モルガンの法則と主要なブール代数法則',
        expr: '<span class="overline">A ∪ B</span> = <span class="overline">A</span> ∩ <span class="overline">B</span>　／　<span class="overline">A ∩ B</span> = <span class="overline">A</span> ∪ <span class="overline">B</span>',
        condition: '任意の集合（または論理変数）A, B について恒等的に成立',
        symbols: [
          { sym: '分配法則', desc: 'A ∩ (B ∪ C) = (A ∩ B) ∪ (A ∩ C)、A ∪ (B ∩ C) = (A ∪ B) ∩ (A ∪ C)', unit: '双対成立' },
          { sym: '吸収法則', desc: 'A ∪ (A ∩ B) = A、A ∩ (A ∪ B) = A', unit: '式の簡略化' },
          { sym: '補元法則', desc: 'A ∪ <span class="overline">A</span> = 1（全体集合 U）、A ∩ <span class="overline">A</span> = 0（空集合 ∅）', unit: '恒真・恒偽' },
        ],
        note: '「全体の否定バーを切ると、下の演算子（∪ と ∩、∨ と ∧）がひっくり返る」と覚えると式変形で迷いません。',
      },
      {
        type: 'widget',
        widget: 'venn',
        title: 'ベン図・集合演算と真理値表の連動シミュレータ',
        caption: '2集合／3集合を切り替え、ド・モルガンの法則や分配法則の領域が真理値表とどう一致するか確かめましょう。図の領域を直接クリックすることもできます。',
      },
    ],
  },

  {
    id: 'k1-logic-prop',
    sub: '1-5 解説 ②',
    title: '命題・論理演算と真理値表',
    tag: 'learn',
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: '命題「P ⇒ Q」と逆・裏・対偶',
      },
      {
        type: 'p',
        text: '真（1）か偽（0）かが客観的に定まる文を<b>命題</b>と呼びます。「P ならば Q（<code>P ⇒ Q</code>）」は、<b>「P が真なのに Q が偽である」場合だけ偽</b>になり、論理式では <code>¬P ∨ Q</code> と完全に同値です。',
      },
      {
        type: 'table',
        mono: true,
        headers: ['P', 'Q', 'AND (P∧Q)', 'OR (P∨Q)', 'XOR (P⊕Q)', 'NAND ¬(P∧Q)', 'NOR ¬(P∨Q)', '含意 (P⇒Q)'],
        colAlign: ['c', 'c', 'c', 'c', 'c', 'c', 'c', 'c'],
        rows: [
          ['0', '0', '0', '0', '0', '1', '1', '<b>1</b>'],
          ['0', '1', '0', '1', '1', '1', '0', '<b>1</b>'],
          ['1', '0', '0', '1', '1', '1', '0', '<b class="red">0</b>'],
          ['1', '1', '1', '1', '0', '0', '0', '<b>1</b>'],
        ],
      },
      {
        type: 'figure',
        caption: '命題「P ⇒ Q」に対する逆・裏・対偶の関係（対角線上の組は常に真偽が一致する）',
        legend: ['青実線：常に真偽が一致（同値）', '灰点線：真偽は必ずしも一致しない'],
        svg: `<svg viewBox="0 0 600 170" width="600">
          <g font-family="var(--font)" text-anchor="middle" font-size="14" font-weight="700">
            <rect x="40" y="16" width="180" height="46" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2"/>
            <text x="130" y="38" fill="var(--ink)">元の命題</text><text x="130" y="55" font-family="var(--mono)" font-size="13" fill="var(--primary)">P ⇒ Q</text>

            <rect x="380" y="16" width="180" height="46" rx="8" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.6"/>
            <text x="470" y="38" fill="var(--ink)">逆</text><text x="470" y="55" font-family="var(--mono)" font-size="13" fill="var(--muted)">Q ⇒ P</text>

            <rect x="40" y="110" width="180" height="46" rx="8" fill="var(--surface-2)" stroke="var(--border-strong)" stroke-width="1.6"/>
            <text x="130" y="132" fill="var(--ink)">裏</text><text x="130" y="149" font-family="var(--mono)" font-size="13" fill="var(--muted)">¬P ⇒ ¬Q</text>

            <rect x="380" y="110" width="180" height="46" rx="8" fill="var(--primary-soft)" stroke="var(--primary)" stroke-width="2"/>
            <text x="470" y="132" fill="var(--ink)">対偶（元の命題と同値）</text><text x="470" y="149" font-family="var(--mono)" font-size="13" fill="var(--primary)">¬Q ⇒ ¬P</text>

            <line x1="220" y1="39" x2="380" y2="39" stroke="var(--border-strong)" stroke-dasharray="4 4" stroke-width="1.5"/>
            <line x1="220" y1="133" x2="380" y2="133" stroke="var(--border-strong)" stroke-dasharray="4 4" stroke-width="1.5"/>
            <line x1="130" y1="62" x2="130" y2="110" stroke="var(--border-strong)" stroke-dasharray="4 4" stroke-width="1.5"/>
            <line x1="470" y1="62" x2="470" y2="110" stroke="var(--border-strong)" stroke-dasharray="4 4" stroke-width="1.5"/>
            <line x1="220" y1="54" x2="380" y2="118" stroke="var(--primary)" stroke-width="2.2"/>
            <text x="300" y="80" font-size="12" fill="var(--primary)">真偽が必ず一致</text>
          </g>
        </svg>`,
      },
      {
        type: 'example',
        title: 'ブール代数で論理式 A·B + A·B̄ + Ā·B を簡単化する',
        steps: [
          '第1項と第2項を A でくくる（分配法則）：<code>A·(B + <span class="overline">B</span>) + <span class="overline">A</span>·B</code>',
          '補元法則 <code>B + <span class="overline">B</span> = 1</code> を適用：<code>A·1 + <span class="overline">A</span>·B = A + <span class="overline">A</span>·B</code>',
          '分配法則 <code>A + <span class="overline">A</span>·B = (A + <span class="overline">A</span>)·(A + B) = 1·(A + B)</code> を適用',
        ],
        result: 'A + B（論理和 A ∨ B と同値）',
        note: '不安なときは {{term:truth-table}} で (A, B) = (0,0), (0,1), (1,0), (1,1) の4通りを代入すれば確実に検算できます。',
      },
      {
        type: 'callout',
        kind: 'advanced',
        title: '発展：NAND ゲート・NOR ゲートの完全性',
        body: '<b>NAND</b>（または <b>NOR</b>）は、それ1種類だけを組み合わせることで NOT・AND・OR のすべてを構成できる（<b>機能完全性</b>）ため、実際の集積回路（LSI）の設計で重宝されます。例：<code>¬A = A NAND A</code>、<code>A ∧ B = ¬(A NAND B)</code>。',
      },
    ],
  },

  {
    id: 'k1-kmap',
    sub: '1-5 解説 ③・まとめ・理解度チェック',
    title: 'カルノー図法による論理式の簡単化',
    tag: 'learn',
    keyPoints: [
      { id: 'kp-kmap', kind: 'definition', label: 'カルノー図の囲み方ルール', summary: 'グレイコード順（00,01,11,10）に並べ、1のマスを 2^k 個（1,2,4,8個）の最大矩形で囲む（上下左右の端はつながる）。' },
    ],
    blocks: [
      {
        type: 'heading',
        level: 2,
        text: 'カルノー図の仕組み（なぜグレイコードなのか）',
      },
      {
        type: 'p',
        text: '変数が3つ・4つになると、代数式だけで最短形を見つけるのは難しくなります。{{term:karnaugh-map}} は、真理値表の並びを {{term:gray-code}}（<code>00 → 01 → 11 → 10</code>）に配置することで、<b>隣り合うマス（および上下端・左右端の折り返し）が必ず1変数だけ反転する</b>ように設計された図解法です。',
      },
      {
        type: 'callout',
        kind: 'definition',
        title: 'カルノー図による簡単化の 4 ルール',
        steps: true,
        items: [
          '真理値表の 1 に当たるマスに「1」を記入する。',
          '1 が連続する領域を、面積が <b>2<sup>k</sup> マス（1, 2, 4, 8, 16）の長方形</b>で囲む。<b>左端と右端、上端と下端はトーラス（輪）のようにつながっている</b>点に注意。',
          'なるべく<b>大きく</b>（消える変数が増える）、かつ全体の囲みの個数が<b>少なく</b>なるようにすべての 1 を覆う（同じ 1 を重複して囲んでもよい）。',
          '各囲みの中で<b>値が 0 と 1 の両方に変化している変数を消去</b>し、値が固定されている変数だけを積（AND）で結び、最後に各囲みを和（OR）で結ぶ。',
        ],
      },
      {
        type: 'widget',
        widget: 'karnaugh',
        title: 'カルノー図・自動グループ化＆論理式簡単化シミュレータ',
        caption: '2〜4変数を切り替え、任意のマスをクリックして 0/1 を反転させてみましょう。端の折り返しを含む最大矩形グループと最短論理式がリアルタイムに表示されます。',
      },
      {
        type: 'example',
        title: '初期例の3変数カルノー図（m0, m1, m2, m3, m5, m7 が 1）を手計算で解く',
        steps: [
          '上段すべて（A=0 の 4マス：BC = 00, 01, 11, 10）が 1 で揃っている → B も C も 0/1 両方を含むので消去され、<b><span class="overline">A</span></b> のみ残る。',
          '中央2列（BC = 01, 11 の 4マス：A = 0, 1）が 1 で揃っている → A と B は 0/1 両方を含むので消去され、<b>C</b> のみ残る。',
          'この2つの4マスグループですべての 1 が覆われるため、和（OR）で結ぶ。',
        ],
        result: 'Y = Ā + C',
      },
      {
        type: 'callout',
        kind: 'summary-box',
        title: '1-5 まとめ',
        items: [
          '<b>ド・モルガンの法則</b>：<code>¬(A ∨ B) = ¬A ∧ ¬B</code>、<code>¬(A ∧ B) = ¬A ∨ ¬B</code>。',
          '<b>命題の同値</b>：<code>P ⇒ Q</code> は <code>¬P ∨ Q</code> および対偶 <code>¬Q ⇒ ¬P</code> と真偽が完全一致。',
          '<b>カルノー図</b>：グレイコード（00, 01, 11, 10）上で 2<sup>k</sup> マスを最大に囲み、変化する変数を消去する。',
        ],
      },
      {
        type: 'heading',
        level: 2,
        text: '1-5 理解度チェック',
      },
      {
        type: 'quiz',
        id: 'q-1-5-1',
        no: '確認1',
        level: 'hi',
        title: 'ド・モルガンの法則の適用',
        prompt: '論理式 <code>¬(A ∧ ¬B)</code> と同値な式はどれか。',
        choices: [
          { k: 'ア', text: '¬A ∧ B' },
          { k: 'イ', text: '¬A ∨ B' },
          { k: 'ウ', text: '¬A ∨ ¬B' },
          { k: 'エ', text: 'A ∨ ¬B' },
        ],
        answer: 'イ（¬A ∨ B）',
        explanation: 'ド・モルガンの法則により ¬(A ∧ ¬B) = (¬A) ∨ ¬(¬B) = ¬A ∨ B となります（二重否定 ¬(¬B) = B）。なおこれは含意 A ⇒ B とも同値です。',
        refPage: 'k1-set-venn',
      },
      {
        type: 'quiz',
        id: 'q-1-5-2',
        no: '確認2',
        level: 'mid',
        title: 'カルノー図の変数消去',
        prompt: '4変数（A, B, C, D）のカルノー図において、隣接する 4 マスを 1 つの矩形グループで囲んだとき、そのグループに対応する積項に含まれる変数は何個になるか。',
        choices: [
          { k: 'ア', text: '1個' },
          { k: 'イ', text: '2個' },
          { k: 'ウ', text: '3個' },
          { k: 'エ', text: '4個' },
        ],
        answer: 'イ（2個）',
        explanation: '2<sup>k</sup> マスを囲むと k 個の変数が消去されます。4 = 2² マスなので 2 変数が消去され、4 − 2 = 2 個の変数が残ります。',
        refPage: 'k1-kmap',
      },
    ],
  },

  /* ---------- 第1章 総合演習問題（既存ID k1-ex を継承） ---------- */
  {
    id: 'k1-ex',
    sub: '第1章 総合演習',
    title: '第1章 演習問題（1-1〜1-5 午前・午後対応）',
    tag: 'ex',
    blocks: [
      {
        type: 'p',
        text: '第1章（1-1〜1-5）の総仕上げ演習です。解答と解説は {{p:k1-ans}} にあります。まずペンで余白に途中式を書きながら自力で解き、そのあとページをめくって答え合わせをしましょう。',
      },
      {
        type: 'quiz',
        id: 'ex-1',
        no: '問1',
        level: 'hi',
        title: '小数を含む基数変換（1-1）',
        prompt: '2進数 <code>1101.11</code> を10進数で表したものはどれか。',
        choices: [
          { k: 'ア', text: '11.75' },
          { k: 'イ', text: '13.3' },
          { k: 'ウ', text: '13.75' },
          { k: 'エ', text: '14.5' },
        ],
        writeLines: 'normal',
        writePrompt: '計算・メモ欄',
      },
      {
        type: 'quiz',
        id: 'ex-2',
        no: '問2',
        level: 'hi',
        title: '2の補数と表現範囲（1-2）',
        prompt: '8ビットの2の補数表現で −20 を表したものはどれか。',
        choices: [
          { k: 'ア', text: '10010100' },
          { k: 'イ', text: '11101011' },
          { k: 'ウ', text: '11101100' },
          { k: 'エ', text: '11110100' },
        ],
        writeLines: 'normal',
        writePrompt: '計算・メモ欄',
      },
      {
        type: 'quiz',
        id: 'ex-3',
        no: '問3',
        level: 'hi',
        title: 'IEEE 754 単精度の16進表現（1-2）',
        prompt: '10進数 −6.75 を IEEE 754 単精度（符号1bit・指数8bit[バイアス127]・仮数23bit）で表した16進数はどれか。',
        choices: [
          { k: 'ア', text: '40D80000' },
          { k: 'イ', text: 'C0B80000' },
          { k: 'ウ', text: 'C0D80000' },
          { k: 'エ', text: 'C1D80000' },
        ],
        writeLines: 'normal',
        writePrompt: 'S / E / M の計算欄',
      },
      {
        type: 'quiz',
        id: 'ex-4',
        no: '問4',
        level: 'hi',
        title: 'シフト演算による定数倍（1-3）',
        prompt: '正の整数 x を左に 2 ビット論理シフトしたものに x を加え、さらに左に 1 ビット論理シフトした。結果は x の何倍か（あふれは起きないものとする）。',
        choices: [
          { k: 'ア', text: '6倍' },
          { k: 'イ', text: '8倍' },
          { k: 'ウ', text: '10倍' },
          { k: 'エ', text: '12倍' },
        ],
        writeLines: 'normal',
        writePrompt: '式の展開欄',
      },
      {
        type: 'quiz',
        id: 'ex-5',
        no: '問5',
        level: 'hi',
        title: '誤差の分類（1-4）',
        prompt: 'ほぼ等しい値の2つの浮動小数点数を減算したとき、上位の有効桁が打ち消し合って有効桁数が急激に減少する現象はどれか。',
        choices: [
          { k: 'ア', text: '打切り誤差' },
          { k: 'イ', text: '桁落ち' },
          { k: 'ウ', text: '情報落ち' },
          { k: 'エ', text: '丸め誤差' },
        ],
        writeLines: 'normal',
        writePrompt: '考え方メモ',
      },
      {
        type: 'quiz',
        id: 'ex-6',
        no: '問6',
        level: 'mid',
        title: '論理式の同値変形（1-5）',
        prompt: '論理式 <code>(A ∧ B) ∨ (A ∧ ¬B) ∨ (¬A ∧ B)</code> を最も簡単化した式はどれか。',
        choices: [
          { k: 'ア', text: 'A ∧ B' },
          { k: 'イ', text: 'A ∨ B' },
          { k: 'ウ', text: 'A ⊕ B' },
          { k: 'エ', text: '¬A ∨ B' },
        ],
        writeLines: 'normal',
        writePrompt: 'カルノー図・変形メモ',
      },
      {
        type: 'quiz',
        id: 'ex-7',
        no: '問7',
        level: 'pm',
        title: '午後・記述：0.1 の加算誤差',
        prompt: '実数型変数に 0.1 を 10 回加算したところ、結果が 1.0 と等しいという判定が偽になった。その理由を「2進数での表現」に触れて 50 字以内で述べよ。',
        writeLines: 'tall',
        writePrompt: '記述解答欄（50字以内）',
      },
      {
        type: 'quiz',
        id: 'ex-8',
        no: '問8',
        level: 'pm',
        title: '午後・穴埋め：ホーナー法による変換関数',
        prompt: '要素が 0 または 1 の整数型配列 <code>bits</code>（要素番号は 1 から）を、先頭が最上位ビットの2進数とみなして整数値を返す関数 <code>toInt</code> の空欄 a に入る式を答えよ。また、配列が16進数（各要素 0〜15）を表す場合の式も答えよ。',
        code: '○整数型: toInt(整数型の配列: bits)\n  整数型: x ← 0\n  for (i を 1 から bitsの要素数 まで 1 ずつ増やす)\n    x ← <span class="blank">a</span>\n  endfor\n  return x',
        writeLines: 'tall',
        writePrompt: '(1) 2進数の空欄 a：\n(2) 16進数の場合の式：',
      },
    ],
  },

  /* ---------- 第1章 総合演習 解答と解説（既存ID k1-ans を継承） ---------- */
  {
    id: 'k1-ans',
    sub: '第1章 総合演習 解答',
    title: '第1章 演習問題 解答と解説',
    tag: 'ans',
    blocks: [
      {
        type: 'p',
        text: '問題ページは {{p:k1-ex}} です。間違えた問題は解説内の復習リンクから該当ページへ戻り、シミュレーションで手を動かして確認しましょう。',
      },
      {
        type: 'callout',
        kind: 'think',
        title: '問1　解答：ウ（13.75）',
        body: '整数部 <code>1101 = 8 + 4 + 1 = 13</code>、小数部 <code>.11 = 0.5 + 0.25 = 0.75</code>。合わせて <b>13.75</b>。　復習：{{p:k1-b2d}}',
      },
      {
        type: 'callout',
        kind: 'think',
        title: '問2　解答：ウ（11101100）',
        body: '+20 = <code>00010100</code> → 反転（1の補数）<code>11101011</code>（イはひっかけ）→ +1 で <code>11101100</code>。検算：−128 + 64 + 32 + 8 + 4 = −20。　復習：{{p:k1-neg}}',
      },
      {
        type: 'callout',
        kind: 'think',
        title: '問3　解答：ウ（C0D80000）',
        body: 'S=1、6.75 = (110.11)₂ = 1.1011₂ × 2² → E = 2 + 127 = 129 = (10000001)₂、M = 1011000…0。32ビットを4ビットずつ区切ると <code>1100 0000 1101 1000 0000 0000 0000 0000 = C0D80000</code>。　復習：{{p:k1-ieee754}}',
      },
      {
        type: 'callout',
        kind: 'think',
        title: '問4　解答：ウ（10倍）',
        body: '左に2ビットシフト = 4x → +x で 5x → さらに左に1ビットシフト = 5x × 2 = <b>10x</b>。　復習：{{p:k1-shift-mul}}',
      },
      {
        type: 'callout',
        kind: 'think',
        title: '問5　解答：イ（桁落ち）',
        body: '値がほぼ等しい2数の減算で上位桁が消滅する現象が「桁落ち」。絶対値差が大きい加算で微小値が無視されるのが「情報落ち（ウ）」。　復習：{{p:k1-err-types}} {{p:k1-err-loss}}',
      },
      {
        type: 'callout',
        kind: 'think',
        title: '問6　解答：イ（A ∨ B）',
        body: '<code>(A∧B) ∨ (A∧¬B) = A∧(B∨¬B) = A</code>。残りと合わせて <code>A ∨ (¬A∧B) = (A∨¬A)∧(A∨B) = A ∨ B</code>。2変数カルノー図で3マスが 1 になる形からも即確認できます。　復習：{{p:k1-logic-prop}} {{p:k1-kmap}}',
      },
      {
        type: 'callout',
        kind: 'memo',
        title: '問7　記述解答例（49字）',
        body: '「0.1は2進数では循環小数となり有限桁で正確に表せず、生じた丸め誤差が加算のたびに累積するから。」<br><b>採点ポイント</b>：① 0.1 が2進数で循環小数になる（正確に表せない）こと、② 丸め誤差が反復加算で累積すること。　復習：{{p:k1-frac}}',
      },
      {
        type: 'callout',
        kind: 'memo',
        title: '問8　解答：(1) x × 2 + bits[i]　(2) x × 16 + bits[i]',
        body: 'ホーナー法により上位桁から1桁ずつ取り込むたびに既存値を基数倍します。迷ったときは <code>bits = {1, 0}</code> など小さな配列で手トレース（0 → 1 → 2）して確認します。　復習：{{p:k1-b2d}}',
      },
    ],
  },
]);
