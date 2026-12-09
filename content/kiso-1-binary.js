/*
  第1章 基礎理論 ／ 1-1 数の表現（2進数・基数変換・補数・シフト）
  ページの id は書き込み・栞の保存先なので変えないこと。
  {{p:ページid}} と書くと、そのページへのリンク（p.番号）になる。
*/

/* ===== 章の扉 ===== */
BOOK.intro('kiso', {
  id: 'kiso-intro', title: '第1章のはじめに：基礎理論で出ること', tag: 'exam',
  html: `
<h1><span class="sub">CHAPTER 1</span>基礎理論</h1>
<p class="lead">コンピュータの中で数や情報がどう表され、どう計算されるかを扱う分野です。
ほかの分野（アルゴリズム、ネットワーク、データベース…）の<b class="hl">土台</b>になります。</p>

<div class="box exam"><div class="box-t">試験ではこう出る</div>
<ul>
<li><b>午前</b>：基礎理論から毎回 <b>数問（だいたい問1〜問4あたり）</b>。計算問題が多く、手順を覚えていれば確実に取れる「得点源」。</li>
<li><b>午後</b>：基礎理論だけの大問はありませんが、<b>プログラミング（アルゴリズム）の問題</b>の中で、2進数・ビット演算・基数変換・誤差の考え方がそのまま使われます。</li>
</ul></div>

<h2>この章の内容と出やすさ</h2>
<table>
<tr><th>節</th><th>主なテーマ</th><th class="c">午前</th><th class="c">午後で使う</th></tr>
<tr><td>1-1 数の表現</td><td>基数変換、2の補数、表現範囲、シフト演算</td><td class="c stars">★★★</td><td class="c">◎</td></tr>
<tr><td>1-2 浮動小数点数と誤差</td><td>正規化、IEEE 754、桁落ち・情報落ち・丸め誤差</td><td class="c stars">★★☆</td><td class="c">○</td></tr>
<tr><td>1-3 論理演算とビット演算</td><td>AND/OR/XOR、マスク、論理回路、カルノー図</td><td class="c stars">★★★</td><td class="c">◎</td></tr>
<tr><td>1-4 集合と命題</td><td>ベン図、ド・モルガン、必要条件・十分条件</td><td class="c stars">★☆☆</td><td class="c">△</td></tr>
<tr><td>1-5 確率と統計</td><td>期待値、条件付き確率、正規分布、相関</td><td class="c stars">★★☆</td><td class="c">○</td></tr>
<tr><td>1-6 待ち行列</td><td>M/M/1、利用率と平均待ち時間</td><td class="c stars">★★★</td><td class="c">○</td></tr>
<tr><td>1-7 情報理論と符号</td><td>情報量、ハフマン符号、パリティ、ハミング符号、CRC</td><td class="c stars">★★☆</td><td class="c">△</td></tr>
<tr><td>1-8 オートマトンと形式言語</td><td>状態遷移、正規表現、BNF、逆ポーランド記法</td><td class="c stars">★★☆</td><td class="c">○</td></tr>
<tr><td>1-9 AI と機械学習</td><td>教師あり/なし、強化学習、ニューラルネット、過学習</td><td class="c stars">★★☆</td><td class="c">△</td></tr>
<tr><td>1-10 グラフ理論と数値計算</td><td>グラフ、木、ニュートン法、行列</td><td class="c stars">★☆☆</td><td class="c">△</td></tr>
</table>
<p class="muted" style="font-size:13px">★は午前での出やすさの目安。「午後で使う」は、午後の問題を解くときにその知識が必要になる度合い。</p>

<div class="box think"><div class="box-t">この章の勉強のしかた</div>
<ol class="steps">
<li><b>手を動かす</b>：基礎理論は「読んでわかる」より「計算できる」が大事。ページ内の動くモデルで試し、余白にペンで計算してみましょう。</li>
<li><b>なぜそうなるかを言えるようにする</b>：午後や応用問題では、手順の丸暗記では解けない問い方をされます。各ページの「考え方」を読んでください。</li>
<li><b>演習 → 解答で答え合わせ</b>：節の最後に演習問題があります。解答は別ページなので、先に自分で解いてからめくりましょう。</li>
</ol></div>
`,
});

/* ===== 1-1 ===== */
BOOK.add('kiso-1', [

/* ---------- 試験で出る内容 ---------- */
{
  id: 'k1-exam', title: '1-1 で出る内容と学ぶ順番', tag: 'exam',
  html: `
<h1><span class="sub">1-1</span>数の表現 ― 試験で出る内容</h1>
<p class="lead">コンピュータは、すべての数を <b>0 と 1 だけ</b>（2進数）で扱います。
この節では「2進数とほかの進数の変換」「負の数の表し方」「ビットをずらす計算（シフト）」を学びます。</p>

<h2>出題ポイント</h2>
<table>
<tr><th style="width:120px">出やすさ</th><th>内容</th><th style="width:90px">ページ</th></tr>
<tr><td><span class="lv lv-hi">頻出</span></td><td>10進数 ⇔ 2進数・16進数の変換（<b>小数を含む</b>）</td><td>{{p:k1-b2d}}〜</td></tr>
<tr><td><span class="lv lv-hi">頻出</span></td><td>「2進数で<b>正確に表せない</b>10進小数はどれか」（0.1 など）</td><td>{{p:k1-frac}}</td></tr>
<tr><td><span class="lv lv-hi">頻出</span></td><td><b>2の補数</b>による負の数の表し方、nビットで表せる<b>範囲</b></td><td>{{p:k1-neg}}</td></tr>
<tr><td><span class="lv lv-hi">頻出</span></td><td><b>シフト演算</b>で掛け算・割り算（「x を何倍にするか」）</td><td>{{p:k1-shift}}</td></tr>
<tr><td><span class="lv lv-mid">ときどき</span></td><td>8進数、16進小数、論理シフトと算術シフトの違い、あふれ（オーバーフロー）</td><td>{{p:k1-hex}} {{p:k1-shift}}</td></tr>
<tr><td><span class="lv lv-lo">マイナー</span></td><td>BCD（2進化10進数）、1の補数・符号付き絶対値、n進数の一般形</td><td>{{p:k1-hex}} {{p:k1-neg}}</td></tr>
<tr><td><span class="lv lv-pm">午後・記述</span></td><td>2進数の文字列を数に直す処理（<b>ホーナー法</b>）の穴埋め、<b>誤差が出る理由</b>の説明、あふれの判定</td><td>{{p:k1-b2d}} {{p:k1-frac}}</td></tr>
</table>

<h2>学ぶ順番</h2>
<figure class="fig">
<svg viewBox="0 0 660 150" width="660">
  <defs><marker id="ar1" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>
  <g font-size="14" text-anchor="middle">
    <rect x="10" y="20" width="130" height="50" rx="10" fill="var(--blue-bg)" stroke="var(--blue)"/><text x="75" y="42" fill="var(--ink)">位取り記数法</text><text x="75" y="60" fill="var(--muted)" font-size="12">「重み」の考え方</text>
    <rect x="180" y="20" width="130" height="50" rx="10" fill="var(--blue-bg)" stroke="var(--blue)"/><text x="245" y="42" fill="var(--ink)">基数変換</text><text x="245" y="60" fill="var(--muted)" font-size="12">2⇔10、小数も</text>
    <rect x="350" y="20" width="130" height="50" rx="10" fill="var(--blue-bg)" stroke="var(--blue)"/><text x="415" y="42" fill="var(--ink)">8進・16進</text><text x="415" y="60" fill="var(--muted)" font-size="12">まとめて読む</text>
    <rect x="180" y="90" width="130" height="50" rx="10" fill="var(--red-bg)" stroke="var(--red)"/><text x="245" y="112" fill="var(--ink)">負の数（補数）</text><text x="245" y="130" fill="var(--muted)" font-size="12">2の補数と範囲</text>
    <rect x="350" y="90" width="130" height="50" rx="10" fill="var(--red-bg)" stroke="var(--red)"/><text x="415" y="112" fill="var(--ink)">シフト演算</text><text x="415" y="130" fill="var(--muted)" font-size="12">×2, ÷2 の正体</text>
    <rect x="520" y="55" width="130" height="50" rx="10" fill="var(--green-bg)" stroke="var(--green)"/><text x="585" y="77" fill="var(--ink)">演習 → 解答</text><text x="585" y="95" fill="var(--muted)" font-size="12">自分で答え合わせ</text>
  </g>
  <g stroke="var(--muted)" stroke-width="2" fill="none" marker-end="url(#ar1)">
    <path d="M140 45H178"/><path d="M310 45H348"/><path d="M245 70V88"/><path d="M310 115H348"/><path d="M480 45Q500 45 518 70"/><path d="M480 115Q500 115 518 92"/>
  </g>
</svg>
</figure>

<div class="box think"><div class="box-t">この節で身につける「考え方」</div>
<ul>
<li>どの進数も「<b>各桁 × 重み</b> の合計」。これさえわかれば、どんな変換も導き出せる。</li>
<li>2進数 ⇔ 16進数は<b>4ビットずつ</b>、8進数は<b>3ビットずつ</b>まとめるだけ。10進数を通さない。</li>
<li>負の数は「<b>足すと 2<sup>n</sup>（= 桁あふれして 0）になる数</b>」として表す。だから引き算が足し算でできる。</li>
<li>左に 1 ビットずらす = ×2、右に 1 ビットずらす = ÷2。10進数で 0 を付けると ×10 になるのと同じ理屈。</li>
</ul></div>
`,
},

/* ---------- 位取り記数法 ---------- */
{
  id: 'k1-place', title: '位取り記数法と2進数', tag: 'learn',
  html: `
<h1><span class="sub">1-1 解説 ①</span>位取り記数法と2進数</h1>
<div class="box goal"><div class="box-t">このページで学ぶこと</div>
「重み」という考え方で、10進数も2進数も同じしくみで読めるようになる。</div>

<h2>10進数を分解してみる</h2>
<p>ふだん使う 10進数の <b>352</b> は、各桁に「重み」が付いています。</p>
<figure class="fig">
<svg viewBox="0 0 560 140" width="560">
  <g font-family="var(--mono)" text-anchor="middle">
    <g font-size="44" font-weight="700" fill="var(--ink)"><text x="120" y="60">3</text><text x="200" y="60">5</text><text x="280" y="60">2</text></g>
    <g font-size="14" fill="var(--blue)"><text x="120" y="92">×100</text><text x="200" y="92">×10</text><text x="280" y="92">×1</text></g>
    <g font-size="13" fill="var(--muted)"><text x="120" y="112">10²</text><text x="200" y="112">10¹</text><text x="280" y="112">10⁰</text></g>
    <text x="440" y="60" font-size="22" fill="var(--ink)">300 + 50 + 2</text>
    <text x="440" y="92" font-size="22" fill="var(--red)" font-weight="700">= 352</text>
  </g>
  <path d="M320 50H360" stroke="var(--muted)" stroke-width="2" marker-end="url(#ar2)"/>
  <defs><marker id="ar2" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--muted)"/></marker></defs>
</svg>
</figure>
<p>1つ左の桁に行くごとに重みが <b>10倍</b> になります。この「10」を<b class="hl">基数</b>といい、
基数を使って桁ごとに重みを決める書き方を<b class="hl">位取り記数法</b>といいます。</p>

<h2>2進数は「基数が 2」</h2>
<p>2進数は、使う数字が 0 と 1 の 2 種類だけで、1つ左に行くごとに重みが <b>2倍</b> になります。</p>
<div class="formula">(1011)<sub>2</sub> = 1×8 + 0×4 + 1×2 + 1×1 = 8 + 2 + 1 = 11</div>
<p>（ ）<sub>2</sub> は「2進数で書いた数」という意味です。同じ <span class="mono">1011</span> でも、10進数なら千十一です。</p>

<div data-widget="bits" data-init="00001011"></div>

<h2>覚えておく2の累乗</h2>
<table class="mono-t">
<tr><th>n</th><td>10</td><td>9</td><td>8</td><td>7</td><td>6</td><td>5</td><td>4</td><td>3</td><td>2</td><td>1</td><td>0</td><td>−1</td><td>−2</td><td>−3</td><td>−4</td></tr>
<tr><th>2<sup>n</sup></th><td>1024</td><td>512</td><td>256</td><td>128</td><td>64</td><td>32</td><td>16</td><td>8</td><td>4</td><td>2</td><td>1</td><td>0.5</td><td>0.25</td><td>0.125</td><td>0.0625</td></tr>
</table>
<p>小数点より右は、<b>1/2, 1/4, 1/8, 1/16 …</b> と半分ずつになっていきます。</p>

<div class="box think"><div class="box-t">考え方：なぜコンピュータは2進数なのか</div>
<p>電気が「流れている / 流れていない」、電圧が「高い / 低い」のように、<b>2つの状態</b>ははっきり区別でき、ノイズに強く回路も簡単になるからです。
この 0/1 の1桁を <b>ビット（bit）</b>、8ビットのまとまりを <b>バイト（byte）</b> といいます。</p>
<p>nビットでは <b>2<sup>n</sup> 通り</b>の組み合わせを表せます（各ビットが 0 か 1 の2通り × n 個）。
8ビットなら 2<sup>8</sup> = 256 通り（0〜255）です。</p></div>

<div class="box pit"><div class="box-t">よくある間違い</div>
「nビットで表せる最大の数」は 2<sup>n</sup> ではなく <b>2<sup>n</sup> − 1</b>。0 も1通りに数えるので、8ビットの最大は 255 です。</div>

<div class="box memo"><div class="box-t">豆知識：2<sup>10</sup> ≒ 1000</div>
2<sup>10</sup> = 1024 は 1000 に近いので、2<sup>20</sup> ≒ 100万、2<sup>30</sup> ≒ 10億 と見積もれます。容量の計算（K, M, G）で役に立ちます。</div>
`,
},

/* ---------- 2進 → 10進 ---------- */
{
  id: 'k1-b2d', title: '2進数 → 10進数（小数・ホーナー法）', tag: 'learn',
  html: `
<h1><span class="sub">1-1 解説 ②</span>2進数 → 10進数</h1>
<div class="box goal"><div class="box-t">このページで学ぶこと</div>
重みの足し算で変換する方法と、左から順に計算する「ホーナー法」。小数を含む2進数も変換できるようにする。</div>

<h2>方法1：1 が立っている桁の重みを足す</h2>
<p>前のページのとおり、1 の桁の重みだけを足します。</p>
<div class="formula">(110101)<sub>2</sub> = 32 + 16 + 4 + 1 = 53</div>

<h3>小数を含むとき</h3>
<p>小数点の右は 0.5, 0.25, 0.125, 0.0625 … の重みです。</p>
<figure class="fig">
<svg viewBox="0 0 600 120" width="600">
  <g font-family="var(--mono)" text-anchor="middle">
    <g font-size="34" font-weight="700" fill="var(--ink)">
      <text x="90" y="50">1</text><text x="160" y="50">0</text><text x="230" y="50">1</text>
      <text x="270" y="50">.</text>
      <text x="310" y="50">1</text><text x="380" y="50">0</text><text x="450" y="50">1</text></g>
    <g font-size="14" fill="var(--blue)"><text x="90" y="80">4</text><text x="160" y="80">2</text><text x="230" y="80">1</text>
      <text x="310" y="80">0.5</text><text x="380" y="80">0.25</text><text x="450" y="80">0.125</text></g>
    <g font-size="12" fill="var(--muted)"><text x="90" y="100">2²</text><text x="160" y="100">2¹</text><text x="230" y="100">2⁰</text>
      <text x="310" y="100">2⁻¹</text><text x="380" y="100">2⁻²</text><text x="450" y="100">2⁻³</text></g>
    <text x="545" y="50" font-size="16" fill="var(--red)" font-weight="700">= 5.625</text>
  </g>
</svg>
<figcaption>(101.101)<sub>2</sub> = 4 + 1 + 0.5 + 0.125 = 5.625</figcaption>
</figure>

<h2>方法2：ホーナー法（左から「×2 して足す」）</h2>
<p>左端から1桁ずつ読み、<b>「今までの値 × 2 + 新しいビット」</b>をくり返します。重みの表を覚えていなくても計算でき、<b>プログラムで書くときの定番</b>です。</p>
<div data-widget="horner" data-init="110101"></div>
<p>なぜこれでよいのでしょう？ 1ビット読み進めるたびに、それまでの桁が1つずつ左にずれる（＝重みが2倍になる）からです。</p>
<div class="formula">((((1×2+1)×2+0)×2+1)×2+0)×2+1 = 53</div>

<div class="box exam"><div class="box-t">午後ではこう出る（記述・穴埋め）</div>
<p>「2進数の文字列（または 0/1 の配列）を整数に変換する関数」の穴埋めとして出ます。</p>
<div class="code">x ← 0
for (i を 1 から n まで 1 ずつ増やす)
    x ← x × 2 + bit[i]     ← ここが空欄になりやすい
endfor</div>
<p>16進数なら <b>×16</b>、10進数の文字列なら <b>×10</b> に変わるだけ。基数が変わっても同じ形だと気づけるかがポイントです。演習 {{p:k1-ex}} で練習します。</p></div>

<div class="box think"><div class="box-t">解き方のコツ</div>
<ul>
<li>午前の計算は<b>方法1</b>が速い。1 が立っている桁だけ見る。</li>
<li>ビット数が多いときは、<b>16進数に直してから</b>計算すると楽（例：11010110 → D6 → 13×16+6 = 214）。</li>
<li>小数部は「分数」で考えると速い：(0.101)<sub>2</sub> = 101<sub>(2)</sub> / 2<sup>3</sup> = 5/8 = 0.625。<br>小数点以下が k 桁なら、<b>整数として読んで 2<sup>k</sup> で割る</b>。</li>
</ul></div>
`,
},

/* ---------- 10進 → 2進（整数） ---------- */
{
  id: 'k1-d2b', title: '10進数 → 2進数（整数）', tag: 'learn',
  html: `
<h1><span class="sub">1-1 解説 ③</span>10進数 → 2進数（整数）</h1>
<div class="box goal"><div class="box-t">このページで学ぶこと</div>
「2 で割り続ける方法」と「大きい重みから引いていく方法」。なぜあまりを下から読むのかを説明できるようにする。</div>

<h2>方法1：2 で割り続ける（すだれ算）</h2>
<ol class="steps">
<li>2 で割って、商を下に、あまり（0 か 1）を右に書く。</li>
<li>商が 0 になるまでくり返す。</li>
<li>あまりを<b>下から上へ</b>並べる。</li>
</ol>
<div data-widget="div" data-init="13"></div>

<div class="box think"><div class="box-t">考え方：なぜ「下から」読むのか</div>
<p>2 で割ったあまりは「その数が奇数か偶数か」＝<b>いちばん右（2<sup>0</sup> の桁）のビット</b>です。
商はその数を右に1ビットずらしたもの（{{p:k1-shift}} の右シフト）なので、次のあまりは右から2番目のビット…と、
<b>右の桁から順に</b>求まっていきます。だから最後に出たあまりが一番左の桁になり、下から読むのです。</p>
<p>同じ理屈で、<b>8 で割れば 8進数、16 で割れば 16進数</b>に直せます。</p></div>

<h2>方法2：大きい重みから引いていく</h2>
<p>数が小さいとき（〜255 くらい）は、こちらが速いことが多いです。</p>
<table>
<tr><th>重み</th><th class="c">128</th><th class="c">64</th><th class="c">32</th><th class="c">16</th><th class="c">8</th><th class="c">4</th><th class="c">2</th><th class="c">1</th></tr>
<tr><td>100 から引けるか</td><td class="c">×</td><td class="c">○ 残り36</td><td class="c">○ 残り4</td><td class="c">×</td><td class="c">×</td><td class="c">○ 残り0</td><td class="c">×</td><td class="c">×</td></tr>
<tr><th>ビット</th><td class="c">0</td><td class="c red"><b>1</b></td><td class="c red"><b>1</b></td><td class="c">0</td><td class="c">0</td><td class="c red"><b>1</b></td><td class="c">0</td><td class="c">0</td></tr>
</table>
<div class="formula">100 = 64 + 32 + 4 = (01100100)<sub>2</sub></div>

<div class="box think"><div class="box-t">解き方のコツ：選択肢を逆に使う</div>
<p>午前は4択です。10進 → 2進を一から計算するより、<b>選択肢の2進数を10進に戻して</b>一致するものを探すほうが速く、計算ミスにも気づけます。</p>
<p>また、<b>偶数なら最後のビットは 0、奇数なら 1</b>。これだけで選択肢を半分に絞れることもあります。</p></div>

<div class="box pit"><div class="box-t">よくある間違い</div>
あまりを<b>上から</b>読んでしまう。13 のあまりは上から 1, 0, 1, 1 の順に出ます。
これを上から読むと (1011)<sub>2</sub> = 11 になってしまいます。下から読んだ (1101)<sub>2</sub> = 13 が正解です。モデルで確かめてみましょう。</div>
`,
},

/* ---------- 小数の変換 ---------- */
{
  id: 'k1-frac', title: '10進小数 → 2進小数と「表せない小数」', tag: 'learn',
  html: `
<h1><span class="sub">1-1 解説 ④</span>10進小数 → 2進小数</h1>
<div class="box goal"><div class="box-t">このページで学ぶこと</div>
小数を 2 倍していく変換方法と、<b>0.1 が2進数でぴったり表せない理由</b>（頻出＋午後の記述で出る）。</div>

<h2>小数部分に 2 を掛け続ける</h2>
<ol class="steps">
<li>小数部分に 2 を掛ける。</li>
<li>出てきた<b>整数部分（0 か 1）</b>がビットになる。整数部分は取り除いて、小数部分だけ残す。</li>
<li>小数部分が 0 になるまでくり返し、ビットを<b>上から順に</b>並べる。</li>
</ol>
<div data-widget="mul" data-init="0.625"></div>
<p>整数部分は「割って下から」、小数部分は「掛けて上から」と、<b>向きが逆</b>なので注意しましょう。</p>

<h2>0.1 を変換すると…終わらない</h2>
<p>上のモデルで <b>0.1</b> を試してください。0.2 → 0.4 → 0.8 → 0.6 → <b>0.2</b> → … と同じ値が戻ってきて、永遠に終わりません。</p>
<div class="formula">(0.1)<sub>10</sub> = (0.0<u>0011</u><u>0011</u><u>0011</u>…)<sub>2</sub></div>
<p>コンピュータは決まったビット数しか持てないので、どこかで打ち切ります。そのため 0.1 は<b class="hl">わずかな誤差（丸め誤差）</b>を含みます。
プログラムで 0.1 を 10 回足しても、ぴったり 1.0 にならないことがあるのはこのためです。</p>

<h2>ぴったり表せる小数の見分け方</h2>
<div class="box think"><div class="box-t">考え方：分数にして、分母を見る</div>
<p>有限の2進小数（小数点以下 k 桁）は、「整数 ÷ 2<sup>k</sup>」の形をしています。
つまり<b>既約分数にしたとき、分母が 2 の累乗（2, 4, 8, 16, …）なら</b>ぴったり表せ、<b>分母に 2 以外の素因数（5 や 3）が残るなら</b>表せません。</p>
</div>
<table>
<tr><th>10進数</th><th>分数</th><th>分母</th><th>2進数</th></tr>
<tr><td>0.5</td><td>1/2</td><td class="green">2 = 2<sup>1</sup> ○</td><td class="mono">0.1</td></tr>
<tr><td>0.375</td><td>3/8</td><td class="green">8 = 2<sup>3</sup> ○</td><td class="mono">0.011</td></tr>
<tr><td>0.625</td><td>5/8</td><td class="green">8 = 2<sup>3</sup> ○</td><td class="mono">0.101</td></tr>
<tr><td>0.1</td><td>1/10</td><td class="red">10 = 2×<b>5</b> ×</td><td class="mono">0.0001100110011…</td></tr>
<tr><td>0.2</td><td>1/5</td><td class="red"><b>5</b> ×</td><td class="mono">0.001100110011…</td></tr>
<tr><td>0.3</td><td>3/10</td><td class="red">10 = 2×<b>5</b> ×</td><td class="mono">0.0100110011…</td></tr>
</table>

<div class="box exam"><div class="box-t">試験ではこう出る</div>
<p><span class="lv lv-hi">頻出</span>「10進小数のうち、2進数で有限桁で正確に表現できるものはどれか（またはできないものはどれか）」</p>
<p>→ 選択肢を分数に直し、<b>分母が 2<sup>n</sup> になるか</b>だけを見る。0.5, 0.25, 0.125, 0.0625 の組み合わせ（足し算）で作れるか、と考えてもよい。</p>
<p><span class="lv lv-pm">午後・記述</span>「0.1 を何回も加算した結果が期待どおりにならない理由を述べよ」
→ 「0.1 は2進数では循環小数になり、有限のビット数で表すと<b>丸め誤差</b>が生じ、加算をくり返すと<b>誤差が累積</b>するから」のように、<b>原因（循環小数・打ち切り）</b>と<b>結果（誤差の累積）</b>の両方を書く。</p></div>

<div class="box minor"><div class="box-t">マイナー論点：10進では有限なのに…の逆は？</div>
<p>2進数で有限桁の小数は、<b>必ず10進数でも有限桁</b>で表せます（2<sup>k</sup> は 10<sup>k</sup> を割り切るので、分母を 10<sup>k</sup> にできる）。逆は成り立ちません。</p>
<p>お金の計算のように誤差が許されない場面では、小数を2進数で扱わず、<b>10進数のまま扱う形式（BCD など、{{p:k1-hex}}）</b>や、「円」ではなく「銭」単位の整数で計算するなどの工夫をします。</p></div>
`,
},

/* ---------- 8進・16進 ---------- */
{
  id: 'k1-hex', title: '8進数・16進数・BCD', tag: 'learn',
  html: `
<h1><span class="sub">1-1 解説 ⑤</span>8進数・16進数（とBCD）</h1>
<div class="box goal"><div class="box-t">このページで学ぶこと</div>
2進数を短く書く方法としての16進数・8進数。10進数を通さずに一瞬で変換できるようにする。</div>

<h2>16進数は 0〜9 と A〜F</h2>
<table class="mono-t">
<tr><th>10進</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td><td>10</td><td>11</td><td>12</td><td>13</td><td>14</td><td>15</td></tr>
<tr><th>16進</th><td>0</td><td>1</td><td>2</td><td>3</td><td>4</td><td>5</td><td>6</td><td>7</td><td>8</td><td>9</td><td><b>A</b></td><td><b>B</b></td><td><b>C</b></td><td><b>D</b></td><td><b>E</b></td><td><b>F</b></td></tr>
<tr><th>2進</th><td>0000</td><td>0001</td><td>0010</td><td>0011</td><td>0100</td><td>0101</td><td>0110</td><td>0111</td><td>1000</td><td>1001</td><td>1010</td><td>1011</td><td>1100</td><td>1101</td><td>1110</td><td>1111</td></tr>
</table>
<p>16 = 2<sup>4</sup> なので、<b>2進数の4桁がちょうど16進数の1桁</b>になります。同じように 8 = 2<sup>3</sup> なので、<b>3桁が8進数の1桁</b>です。</p>

<h2>小数点から区切るのがコツ</h2>
<div data-widget="group" data-init="1101011.101"></div>
<ul>
<li>整数部分は小数点から<b>左へ</b>、小数部分は小数点から<b>右へ</b>区切る。</li>
<li>足りない桁は 0 で埋める。整数部分は<b>左端</b>に、小数部分は<b>右端</b>に足す（値が変わらない側）。</li>
</ul>

<h2>16進数 → 10進数</h2>
<p>重みが 16 倍ずつになるだけで、考え方は2進数と同じです。</p>
<div class="formula">(A5)<sub>16</sub> = 10×16 + 5×1 = 165　　(0.C)<sub>16</sub> = 12/16 = 0.75</div>

<div class="box think"><div class="box-t">解き方のコツ：2進数を「中継地点」にする</div>
<p>8進数 ⇔ 16進数 の変換は、<b>いったん2進数に直してから区切り直す</b>のが確実です。</p>
<div class="formula">(57)<sub>8</sub> → 101 111 → 10 1111 → 0010 1111 → (2F)<sub>16</sub></div>
<p>10進数を経由すると計算が増えてミスしやすくなります。</p></div>

<h2>n進数の一般形</h2>
<p>基数が r の数 d<sub>k</sub>…d<sub>1</sub>d<sub>0</sub>.d<sub>−1</sub>d<sub>−2</sub>… の値は</p>
<div class="formula">d<sub>k</sub>×r<sup>k</sup> + … + d<sub>1</sub>×r + d<sub>0</sub> + d<sub>−1</sub>×r<sup>−1</sup> + d<sub>−2</sub>×r<sup>−2</sup> + …</div>
<p>試験では、ふだん使わない <b>3進数や5進数</b>が出ることもありますが、この式に当てはめるだけです。例：(212)<sub>3</sub> = 2×9 + 1×3 + 2 = 23。</p>

<div class="box minor"><div class="box-t">マイナー論点：BCD（2進化10進数）</div>
<p>10進数の<b>各桁を、それぞれ4ビットの2進数で</b>表す方法です。</p>
<div class="formula">(59)<sub>10</sub> → 5 と 9 → <b>0101 1001</b>（BCD）　／　ふつうの2進数なら 0011 1011</div>
<ul>
<li>4ビットで 0〜9 しか使わない（1010〜1111 は使わない）ので、<b>効率は悪い</b>。</li>
<li>そのかわり10進数との変換が簡単で、10進小数の誤差も出ないので、<b>事務計算（COBOL のパック10進数など）</b>で使われる。</li>
<li>関連用語：<b>アンパック（ゾーン）10進数</b>は1桁を1バイトで表し、<b>パック10進数</b>は1桁を4ビットで詰めて、最後の4ビットに符号を入れる。</li>
</ul></div>
`,
},

/* ---------- 負の数 ---------- */
{
  id: 'k1-neg', title: '負の数の表し方（2の補数）と表現範囲', tag: 'learn',
  html: `
<h1><span class="sub">1-1 解説 ⑥</span>負の数の表し方 ― 2の補数</h1>
<div class="box goal"><div class="box-t">このページで学ぶこと</div>
コンピュータがマイナスの数をどう表すか。2の補数の作り方・読み方と、nビットで表せる範囲。</div>

<h2>3つの表し方を比べる（4ビット）</h2>
<p>どれも、先頭（左端）のビットを<b>符号ビット</b>（0 なら正、1 なら負）として使います。</p>
<table class="mono-t">
<tr><th>ビット列</th><th>符号付き絶対値</th><th>1の補数</th><th>2の補数</th></tr>
<tr><td>0111</td><td>+7</td><td>+7</td><td>+7</td></tr>
<tr><td>0001</td><td>+1</td><td>+1</td><td>+1</td></tr>
<tr><td>0000</td><td>+0</td><td>+0</td><td>0</td></tr>
<tr><td>1111</td><td>−7</td><td class="red">−0</td><td>−1</td></tr>
<tr><td>1001</td><td>−1</td><td>−6</td><td>−7</td></tr>
<tr><td>1000</td><td class="red">−0</td><td>−7</td><td><b>−8</b></td></tr>
<tr><th>範囲</th><td>−7〜+7</td><td>−7〜+7</td><td><b>−8〜+7</b></td></tr>
</table>
<ul>
<li><b>符号付き絶対値</b>：先頭を符号、残りを絶対値にする。わかりやすいが、<span class="red">+0 と −0 の2つの 0</span> ができ、足し算の回路も複雑。</li>
<li><b>1の補数</b>：正の数の全ビットを反転したものを負の数にする。これも 0 が2つある。</li>
<li><b>2の補数</b>：1の補数に 1 を足したもの。<b>0 が1つだけ</b>で、<b>引き算を足し算でできる</b>ので、ほとんどのコンピュータがこれを使う。</li>
</ul>

<h2>2の補数の作り方</h2>
<div data-widget="comp" data-init="-20"></div>
<div class="box think"><div class="box-t">考え方：2の補数とは「足すと 2<sup>n</sup> になる数」</div>
<p>8ビットで 20 と −20（11101100）を足すと…</p>
<div class="code">  0001 0100   ( 20)
+ 1110 1100   (−20)
-----------
1 0000 0000   → 9ビット目にあふれた 1 は捨てる → 0000 0000 = 0</div>
<p>8ビットの世界では 2<sup>8</sup> = 256 が「1周して 0」に戻るので、<b>x の2の補数 = 256 − x</b> が「−x」の役目をします。
だから<b>引き算 a − b は、a + (b の2の補数) という足し算</b>でできます。</p>
<p>反転して +1 で作れるのは、「x を反転したもの」+ x = 1111 1111 = 255 なので、反転 + 1 = 256 − x になるからです。</p></div>

<h2>数の輪で見る</h2>
<div data-widget="wheel"></div>
<p>時計回りに進むと +1。0111（+7）の次は 1000（−8）に飛びます。ここをまたぐ計算結果は正しくなりません（<b>あふれ／オーバーフロー</b>）。</p>

<h2>nビットで表せる範囲</h2>
<table>
<tr><th></th><th>一般式</th><th>8ビット</th><th>16ビット</th></tr>
<tr><td>符号なし</td><td>0 〜 2<sup>n</sup> − 1</td><td>0 〜 255</td><td>0 〜 65535</td></tr>
<tr><td>2の補数</td><td><b>−2<sup>n−1</sup> 〜 2<sup>n−1</sup> − 1</b></td><td>−128 〜 127</td><td>−32768 〜 32767</td></tr>
</table>
<div class="box pit"><div class="box-t">よくある間違い</div>
2の補数の範囲は<b>負の側が1つ多い</b>（−128 はあるが +128 はない）。0 を正の側に数えるからです。選択肢で「−127〜127」「−128〜128」がひっかけとして出ます。</div>

<div class="box think"><div class="box-t">解き方のコツ：2の補数をすばやく読む</div>
<ul>
<li><b>先頭ビットの重みをマイナスにする</b>：11101100 = −128 + 64 + 32 + 8 + 4 = −20。反転 +1 をしなくても読めます。</li>
<li><b>右から見て最初の 1 まではそのまま、それより左を反転</b>：00010100（20）→ 1110 1100（−20）。手で作るときに速い。</li>
</ul></div>

<div class="box exam"><div class="box-t">午後ではこう出る</div>
<p>「8ビットの符号付き整数で 100 + 50 を計算すると結果が負になった。理由を述べよ」のように、<b>あふれ</b>を説明させる問いがあります。
→ 「結果の 150 が 8ビットの2の補数で表せる最大値 127 を超え、あふれが起きたから」。演習 {{p:k1-ex}} で練習します。</p>
<p>あふれの見分け方：<b>同じ符号どうしを足したのに、結果の符号が変わった</b>らあふれ。異なる符号どうしの足し算ではあふれは起きません。</p></div>
`,
},

/* ---------- シフト演算 ---------- */
{
  id: 'k1-shift', title: 'シフト演算（論理シフト・算術シフト）', tag: 'learn',
  html: `
<h1><span class="sub">1-1 解説 ⑦</span>シフト演算</h1>
<div class="box goal"><div class="box-t">このページで学ぶこと</div>
ビットを左右にずらす計算。掛け算・割り算との関係と、論理シフト・算術シフトの違い。</div>

<h2>左に1ビット = ×2、右に1ビット = ÷2</h2>
<p>10進数の 35 の右に 0 を付けて 350 にすると 10倍になります。2進数でも同じで、<b>左に1ビットずらすと2倍</b>、<b>右に1ビットずらすと 1/2</b>（あまりは捨てる）になります。
k ビットずらせば 2<sup>k</sup> 倍、1/2<sup>k</sup> 倍です。</p>

<div data-widget="shift" data-init="20"></div>

<h2>論理シフトと算術シフト</h2>
<table>
<tr><th></th><th>論理シフト</th><th>算術シフト</th></tr>
<tr><td>扱う数</td><td>符号なし（ビット列そのもの）</td><td>符号付き（2の補数）</td></tr>
<tr><td>符号ビット</td><td>ほかのビットと同じようにずらす</td><td><b>動かさない</b></td></tr>
<tr><td>左シフトで空いた所</td><td>0</td><td>0</td></tr>
<tr><td>右シフトで空いた所</td><td>0</td><td><b>符号ビットと同じ値</b>（負なら 1）</td></tr>
</table>
<figure class="fig">
<svg viewBox="0 0 640 170" width="640">
  <defs><marker id="ar3" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="var(--red)"/></marker></defs>
  <g font-family="var(--mono)" font-size="18" text-anchor="middle">
    <text x="10" y="30" text-anchor="start" font-family="var(--font)" font-size="14" fill="var(--muted)">−16 を算術右シフト（2ビット）</text>
    <g transform="translate(40,45)">
      ${'11110000'.split('').map((b, i) => `<rect x="${i * 40}" y="0" width="36" height="36" rx="6" fill="${b === '1' ? 'var(--b1)' : 'var(--b0)'}" ${i === 0 ? 'stroke="var(--red)" stroke-width="3"' : ''}/><text x="${i * 40 + 18}" y="25" fill="${b === '1' ? '#fff' : 'var(--muted)'}">${b}</text>`).join('')}
    </g>
    <text x="380" y="70" font-family="var(--font)" font-size="14" fill="var(--ink)" text-anchor="start">= −16</text>
    <g transform="translate(40,115)">
      ${'11111100'.split('').map((b, i) => `<rect x="${i * 40}" y="0" width="36" height="36" rx="6" fill="${b === '1' ? 'var(--b1)' : 'var(--b0)'}" ${i === 0 ? 'stroke="var(--red)" stroke-width="3"' : ''}/><text x="${i * 40 + 18}" y="25" fill="${b === '1' ? '#fff' : 'var(--muted)'}">${b}</text>`).join('')}
    </g>
    <text x="380" y="140" font-family="var(--font)" font-size="14" fill="var(--ink)" text-anchor="start">= −4（−16 ÷ 4）</text>
    <path d="M78 84Q78 100 118 112" stroke="var(--red)" stroke-width="2" fill="none" marker-end="url(#ar3)"/>
    <text x="470" y="105" font-family="var(--font)" font-size="13" fill="var(--red)" text-anchor="start">空いた所に符号ビット(1)が入る</text>
  </g>
</svg>
<figcaption>論理右シフトだと左に 0 が入り 00111100 = 60 になってしまう。負の数を正しく割るには算術シフト。</figcaption>
</figure>

<h2>シフトと足し算を組み合わせて「何倍」にする</h2>
<p>掛け算回路より、シフトと足し算のほうが速いので、定数倍をこう計算することがあります。</p>
<div class="formula">x × 10 = x × 8 + x × 2 = (x を左に3ビット) + (x を左に1ビット)</div>
<div class="box think"><div class="box-t">解き方のコツ：「何倍になるか」問題</div>
<ol class="steps">
<li>「左に k ビット」を「×2<sup>k</sup>」に置き換える。</li>
<li>文章のとおりに式を作る。例：「x を左に2ビットシフトしたものに x を足し、さらに左に1ビットシフト」→ (4x + x) × 2 = <b>10x</b>。</li>
<li>逆に「x を 10倍するには？」と聞かれたら、10 を 2 の累乗の和に分解する（10 = 8 + 2）。</li>
</ol></div>

<div class="box pit"><div class="box-t">よくある間違い</div>
<ul>
<li>右シフトは<b>あまりを捨てる</b>。7 を右に1ビット → 3（3.5 ではない）。</li>
<li>算術右シフトで負の奇数をずらすと、<b>−∞ 方向に切り捨て</b>：−3 → −2（−1.5 を −1 にするのではない）。</li>
<li>左シフトで<b>あふれ</b>ることがある。算術左シフトでは、符号ビットと違う値がはみ出したらあふれ。</li>
</ul></div>
`,
},

/* ---------- 演習問題 ---------- */
{
  id: 'k1-ex', title: '1-1 演習問題', tag: 'ex',
  html: `
<h1><span class="sub">1-1 演習</span>演習問題</h1>
<p>解答は {{p:k1-ans}} にあります。<b>先に自分で解いてから</b>めくりましょう。余白（点線の下）にペンで計算や答えを書き込めます。</p>

<div class="q"><div class="q-h"><span class="q-no">問1</span><span class="lv lv-hi">頻出</span>小数の変換</div>
<p>10進数 0.375 を2進数で表したものはどれか。</p>
<ul class="choices"><li data-k="ア">0.011</li><li data-k="イ">0.101</li><li data-k="ウ">0.0011</li><li data-k="エ">0.111</li></ul>
<div class="ans-line">計算・答え</div></div>

<div class="q"><div class="q-h"><span class="q-no">問2</span><span class="lv lv-hi">頻出</span>正確に表せない小数</div>
<p>10進小数のうち、2進数で表すと<b>有限桁にならない</b>ものはどれか。</p>
<ul class="choices"><li data-k="ア">0.5</li><li data-k="イ">0.75</li><li data-k="ウ">0.875</li><li data-k="エ">0.1</li></ul>
<div class="ans-line">計算・答え</div></div>

<div class="q"><div class="q-h"><span class="q-no">問3</span><span class="lv lv-mid">ときどき</span>小数を含む2進数</div>
<p>2進数 1101.11 を10進数で表したものはどれか。</p>
<ul class="choices"><li data-k="ア">11.75</li><li data-k="イ">13.3</li><li data-k="ウ">13.75</li><li data-k="エ">14.5</li></ul>
<div class="ans-line">計算・答え</div></div>

<div class="q"><div class="q-h"><span class="q-no">問4</span><span class="lv lv-hi">頻出</span>2の補数</div>
<p>8ビットの2の補数表現で −20 を表したものはどれか。</p>
<ul class="choices"><li data-k="ア">10010100</li><li data-k="イ">11101011</li><li data-k="ウ">11101100</li><li data-k="エ">11110100</li></ul>
<div class="ans-line">計算・答え</div></div>

<div class="q"><div class="q-h"><span class="q-no">問5</span><span class="lv lv-hi">頻出</span>表現範囲</div>
<p>n ビットの2の補数表現で表せる整数の範囲はどれか。</p>
<ul class="choices one"><li data-k="ア">−2<sup>n</sup> 〜 2<sup>n</sup></li><li data-k="イ">−2<sup>n−1</sup> 〜 2<sup>n−1</sup></li><li data-k="ウ">−2<sup>n−1</sup> 〜 2<sup>n−1</sup> − 1</li><li data-k="エ">−(2<sup>n−1</sup> − 1) 〜 2<sup>n−1</sup> − 1</li></ul>
<div class="ans-line">考え方・答え</div></div>

<div class="q"><div class="q-h"><span class="q-no">問6</span><span class="lv lv-hi">頻出</span>シフトで何倍</div>
<p>正の整数 x を2進数で表し、左に2ビット論理シフトしたものに x を加えた。結果は x の何倍か（あふれは起きないものとする）。</p>
<ul class="choices"><li data-k="ア">3</li><li data-k="イ">4</li><li data-k="ウ">5</li><li data-k="エ">6</li></ul>
<div class="ans-line">計算・答え</div></div>

<div class="q"><div class="q-h"><span class="q-no">問7</span><span class="lv lv-mid">ときどき</span>算術シフト</div>
<p>8ビットの2の補数で表された 11110000 を、右に2ビット<b>算術シフト</b>した結果を、ビット列と10進数で答えよ。</p>
<div class="ans-line">ビット列：　　　　　　　10進数：</div></div>

<div class="q"><div class="q-h"><span class="q-no">問8</span><span class="lv lv-lo">マイナー</span>BCD と 8進・16進</div>
<p>(1) 10進数 59 を BCD（2進化10進数）で表せ。　(2) 8進数 57 を16進数で表せ。</p>
<div class="ans-line">(1)　　　　　　　　　　(2)</div></div>

<div class="q"><div class="q-h"><span class="q-no">問9</span><span class="lv lv-pm">午後・記述</span>誤差の理由</div>
<p>あるプログラムで、実数型の変数に 0.1 を 10 回加算したところ、結果が 1.0 と等しいという判定が偽になった。
この理由を、<b>2進数での表現</b>に触れて 50 字以内で述べよ。</p>
<div class="ans-line tall">解答欄</div></div>

<div class="q"><div class="q-h"><span class="q-no">問10</span><span class="lv lv-pm">午後・記述</span>あふれ</div>
<p>8ビットの2の補数表現の整数で 100 + 50 を計算したところ、結果が負の数になった。
(1) 計算結果のビット列と、それを2の補数として読んだ10進数を答えよ。(2) 負になった理由を 40 字以内で述べよ。</p>
<div class="ans-line tall">(1)<br><br>(2)</div></div>

<div class="q"><div class="q-h"><span class="q-no">問11</span><span class="lv lv-pm">午後・穴埋め</span>2進数を整数に変換する関数</div>
<p>次の関数 toInt は、要素が 0 または 1 の整数型配列 bits（要素番号は 1 から）を、先頭を最上位ビットとする2進数とみなし、その値を返す。</p>
<div class="code">○整数型: toInt(整数型の配列: bits)
  整数型: x ← 0
  整数型: i
  for (i を 1 から bitsの要素数 まで 1 ずつ増やす)
    x ← <span class="blank">a</span>
  endfor
  return x</div>
<p>(1) 空欄 a に入れる式を答えよ。<br>
(2) bits が {1, 1, 0, 1} のとき、for 文の各回の終了時の x の値を順に答えよ。<br>
(3) bits の各要素が 0〜15 の整数で、配列全体を16進数とみなすように変更するには、a をどう変えればよいか。</p>
<div class="ans-line tall">(1)<br>(2)<br>(3)</div></div>
`,
},

/* ---------- 解答 ---------- */
{
  id: 'k1-ans', title: '1-1 解答と解説', tag: 'ans',
  html: `
<h1><span class="sub">1-1 解答</span>解答と解説</h1>
<p>問題は {{p:k1-ex}}。間違えた問題は、解説の「戻るページ」を読み直しましょう。</p>

<div class="q"><div class="a-head"><span class="q-no">問1</span><span class="a-ans">ア　0.011</span></div>
<p>0.375 × 2 = <b>0</b>.75 → 0.75 × 2 = <b>1</b>.5 → 0.5 × 2 = <b>1</b>.0 。上から読んで 0.011。</p>
<p>速い解き方：0.375 = 3/8 = (11)<sub>2</sub> / 2<sup>3</sup> → 小数点以下3桁で 011。　戻るページ：{{p:k1-frac}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問2</span><span class="a-ans">エ　0.1</span></div>
<p>分数にして分母を見る：0.5 = 1/2、0.75 = 3/4、0.875 = 7/8 はいずれも分母が 2 の累乗。0.1 = 1/10 は分母に 5 があるので有限桁にならない（0.000110011…と循環）。　戻るページ：{{p:k1-frac}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問3</span><span class="a-ans">ウ　13.75</span></div>
<p>整数部 1101 = 8 + 4 + 1 = 13、小数部 .11 = 0.5 + 0.25 = 0.75。</p>
<p>別解：1101.11 を整数 110111 = 55 と見て、小数点以下2桁なので 2<sup>2</sup> = 4 で割る → 55/4 = 13.75。　戻るページ：{{p:k1-b2d}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問4</span><span class="a-ans">ウ　11101100</span></div>
<p>20 = 00010100 → 反転 11101011（イ。これは1の補数でひっかけ）→ +1 で 11101100。</p>
<p>確かめ：−128 + 64 + 32 + 8 + 4 = −20。ア 10010100 は符号付き絶対値の −20。　戻るページ：{{p:k1-neg}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問5</span><span class="a-ans">ウ</span></div>
<p>nビットで 2<sup>n</sup> 通り。半分の 2<sup>n−1</sup> 通りが負（−1〜−2<sup>n−1</sup>）、残りが 0 と正（0〜2<sup>n−1</sup>−1）。
n = 8 を代入して −128〜127 になるか確かめるのが確実。エは符号付き絶対値・1の補数の範囲。　戻るページ：{{p:k1-neg}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問6</span><span class="a-ans">ウ　5倍</span></div>
<p>左に2ビット = ×4 → 4x + x = <b>5x</b>。具体的な数（x = 1 なら 100 + 1 = 101 = 5）を入れて確かめてもよい。　戻るページ：{{p:k1-shift}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問7</span><span class="a-ans">11111100（−4）</span></div>
<p>11110000 = −16。算術右シフトでは符号ビットを残し、空いた所に符号ビットと同じ 1 が入る：11110000 → 11111000 → 11111100。−16 ÷ 4 = −4 と一致。
論理シフトにすると 00111100 = 60 になってしまう点と比べておこう。　戻るページ：{{p:k1-shift}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問8</span><span class="a-ans">(1) 0101 1001　(2) 2F</span></div>
<p>(1) BCD は各桁を4ビットに：5 → 0101、9 → 1001。（ふつうの2進数 00111011 と区別する）<br>
(2) 8進の各桁を3ビットに：5 → 101、7 → 111 → 101111 → 4ビットずつ 0010 1111 → 2F。確かめ：5×8+7 = 47 = 2×16+15。　戻るページ：{{p:k1-hex}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問9</span><span class="a-ans">記述の解答例</span></div>
<p class="box memo" style="margin:8px 0">0.1は2進数では循環小数となり有限のビット数では正確に表せず、生じた丸め誤差が加算のたびに累積するから。（49字）</p>
<p><b>採点のポイント</b>：① 0.1 が2進数で<b>正確に表せない（循環小数）</b>こと、② その結果の<b>誤差</b>が<b>くり返しの加算で積み重なる</b>こと、の2点が入っていれば正解。
「コンピュータは誤差があるから」だけでは理由になっていないので不十分。　戻るページ：{{p:k1-frac}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問10</span><span class="a-ans">(1) 10010110、−106</span></div>
<div class="code">  0110 0100   (100)
+ 0011 0010   ( 50)
-----------
  1001 0110   → 先頭が 1 → −128 + 16 + 4 + 2 = −106</div>
<p>(2) 解答例：<span class="hl">正しい結果150が8ビットの2の補数で表せる最大値127を超え、あふれが生じたから。</span>（38字）</p>
<p><b>ポイント</b>：正どうしの足し算で結果の符号が負に変わった＝あふれ。「表現範囲（最大 127）を超えた」ことを書く。　戻るページ：{{p:k1-neg}}</p></div>

<div class="q"><div class="a-head"><span class="q-no">問11</span><span class="a-ans">(1) x × 2 + bits[i]</span></div>
<p>(2) <b>1 → 3 → 6 → 13</b>（0×2+1=1、1×2+1=3、3×2+0=6、6×2+1=13）。最終的に (1101)<sub>2</sub> = 13 を返す。<br>
(3) <b>x × 16 + bits[i]</b>。基数が 16 になるだけで、形は同じ（ホーナー法）。</p>
<div class="box think" style="margin:8px 0"><div class="box-t">午後の解き方</div>
空欄の式に迷ったら、<b>小さい具体例（bits = {1, 0} など）で1回ずつトレース</b>して、正しい値（2）になる式を選ぶ。午後のプログラム問題全般で使える方法です。</div>
<p>戻るページ：{{p:k1-b2d}}</p></div>
`,
},

]);
