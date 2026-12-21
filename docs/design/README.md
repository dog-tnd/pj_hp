# TND サイトのデザインシステム

サイト全体のデザインの決まりごと。**デザインの判断ではこのファイルが一番上**で、各ページの spec・キャンバスはこれに従う。

- 決まりを変えるときは、ページの spec より先にこのファイルを直す
- ここに無いことは、各ページの spec・キャンバスで決めてよい。複数のページで使うことになったら、ここに書き足す
- 数値は Tailwind のクラスで書く（`lg:` などは下の「画面幅」）。色・余白は直書きせず、既存のトークンを使う
- Tailwind は 4 系。クラス名や行間の書き方の注意は、リポジトリ直下の README の「スタイル（Tailwind CSS 4）」

## 適用状況

| ページ | 見出し（このファイルの「見出し」） | メモ |
|---|---|---|
| お問い合わせ（`/contact`） | 適用済み（基準） | 英字の `aria-hidden` は未対応 |
| よくある質問（`/faq`） | 適用済み（spec 004） | |
| トップ（`/`） | 独自のデザイン（spec 005） | デザインシステムを参考に作り直した。項目の見出し・ボタン・色・書体はデザインシステムどおり。ヒーローと流れる帯は独自 |
| ブログ一覧（`/blog`） | 適用済み（spec 005） | カードとタグのボタンは今のまま。外部サイトの記事には印を付ける（spec 008） |
| 著者（`/blog/authors/<著者 ID>`） | 適用済み（spec 010） | 見出しの上に、記事ページと同じパンくず（`lg` 未満は「‹ テックブログ」）を置く。カードはブログ一覧と同じ。`md` 未満は独自で、見出しの代わりにアイコンと名前、カードの代わりに画像の小さい行を並べる |
| 404 | 独自のデザイン（spec 007） | 見出し・ボタン・色・書体はデザインシステムどおり。1280px 以上でも説明文を右の列に置かない（右はターミナル）。ターミナルは独自で、1024px 以上だけ |
| about（`/about`） | 独自のデザイン | 配置と青いメンバーの声はページ固有。見出し・色・ボタンはデザインシステムに合わせる |
| 記事 | 未適用 | 刷新のときに合わせる |

## 基本

### 画面幅

| 名前 | 幅 | 主な使い方 |
|---|---|---|
| （なし） | 0〜 | スマホ。左右の余白 `px-6`（24px） |
| `md` | 768px〜 | カードを横に並べる |
| `lg` | 1024px〜 | PC のヘッダーに切り替わる。2列の配置にする。左右の余白 `px-20`（80px） |
| `custom-md` | 1280px〜 | ページの見出しを左右2列にする |

- ページの幅は最大 `max-w-[1440px]`、`mx-auto`
- 320px 以上のどの幅でも、横スクロールを出さない

### 書体

| 用途 | 書体 |
|---|---|
| 本文・日本語の見出し | Noto Sans JP（400 / 500 / 700） |
| 英字の見出し・ロゴ | Rubik Doodle Shadow |
| 数字や「Q」など、小さな欧文 | Inter |
| 記事本文のコード（インラインコード・コードブロック） | JetBrains Mono（400）。記事ページ（`BlogArticleView`）だけで読み込む |

### 色

| 役割 | 値 |
|---|---|
| 地色 | `bg-gray-50`（`<body>`） |
| 面（カード） | `bg-white` ＋ `border-gray-200` |
| 文字 | 見出し `text-gray-900`／本文 `text-gray-600`（回答など長文は `text-gray-700`）／補足 `text-gray-500` |
| 英字の見出し | `text-blue-500` |
| リンク・文字だけのボタン | `text-blue-600`（ホバー `text-blue-700`） |
| 入会申し込み（CTA） | `#F5BF48`（ホバー `#E9AF2E`）。**入会申し込みにだけ使う** |
| 背景のぼかし・404 のプロンプト | `tnd` の色（`src/styles/tailwind.css` の `@theme`）。背景のぼかしと、404 のターミナルのプロンプトの帯（spec 007）にだけ使う |
| マシュマロへの導線 | `marshmallow` の色。マシュマロの導線にだけ使う |
| 外部サイトのバッジ | `zenn`・`qiita` の色（文字）と `zenn-tint`・`qiita-tint`（下地）。外部サイトの記事のバッジにだけ使う（spec 008） |

### 背景

- `Layout.astro` が全ページに、大きなぼかしを左右交互に置く（PC 4個、`lg` 未満 3個）。ページ側では背景を描かない
- 詳しい位置と色は spec 004 の design「背景」

## 見出し

お問い合わせページの作りを基準にする。**英字（Rubik Doodle Shadow・青）＋ 日本語の見出し**の組み合わせで、ページの見出しと項目の見出しの2段階がある。

### 共通の決まり

- 見出し要素（`h1`・`h2`）にするのは日本語だけ。英字は `<p>` にする
- 英字は日本語の見出しの言い換えで、意味を足さない。読み上げで二重にならないよう `aria-hidden="true"` を付ける
- 英字は大文字で書く（例：`FAQ`、`FOR NEWCOMERS`）
- 見出しは意味のまとまりの途中で改行しない。まとまりごとに `whitespace-nowrap` の span で包む（例：`東京理科大学`／`野田キャンパスの`／`プログラミングサークル`。「の」だけが次の行に落ちないようにする）

### ページの見出し（ページの先頭に1つ）

上から「大学名の英字 → 英字の大見出し → h1 → 説明文」。

| 要素 | クラス |
|---|---|
| 囲み | `grid grid-cols-1 gap-5 pt-[72px] lg:pt-[104px] custom-md:grid-cols-[minmax(0,1fr)_480px] custom-md:items-end custom-md:gap-16` |
| 大学名 | `text-[11px] font-medium leading-relaxed tracking-[0.2em] text-gray-500 lg:text-sm lg:leading-5 lg:tracking-[0.22em]`。文言は `TOKYO UNIVERSITY OF SCIENCE / NODA CAMPUS`（`NODA CAMPUS` は `whitespace-nowrap`） |
| 英字の大見出し | `mt-3.5 text-[42px] leading-none text-blue-500 md:text-[64px] lg:mt-5 lg:text-[72px] custom-md:text-[92px]`、Rubik Doodle Shadow |
| h1 | `mt-4 text-[22px] font-bold tracking-[0.04em] text-gray-900 lg:mt-6 lg:text-[30px]` |
| 説明文 | `max-w-[560px] text-[15px] leading-[1.9] text-gray-600 lg:text-lg lg:leading-loose custom-md:max-w-none`。`custom-md` 以上では右の列（480px）に置き、下端をそろえる |

- h1 はページに1つ
- 見出しの上にパンくずなどの導線を置くページでは、囲みの上の余白を `pt-6 lg:pt-10` にする（著者ページ）
- 説明文は無くてもよい

### 項目の見出し（ページの中の大きなまとまりごと）

項目の間は線で区切り、左に見出し、右に中身を置く。`lg` 未満は縦に積む。

| 要素 | クラス |
|---|---|
| 項目 `<section>` | `grid grid-cols-1 gap-3.5 border-t border-gray-200 py-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-14 lg:py-[52px]` |
| 英字のラベル | `text-2xl leading-tight text-blue-500 lg:text-[28px]`、Rubik Doodle Shadow |
| h2 | `mt-2 text-[19px] font-bold lg:mt-2.5 lg:text-2xl` |

- 最後の項目は下の余白を付けない（`pb-0`）。その下はフッターの余白になる
- ページの見出しと最初の項目の間は `pt-12 lg:pt-24`

#### 上置き（幅の要る中身）

カードの一覧のように幅の要る中身では、`lg` 以上でも見出しを左の列に置かず、上に置く。左の列 280px を取ると、1024〜1279px でカードが約 250px まで細くなるため。

| 要素 | クラス |
|---|---|
| 項目 `<section>` | `grid grid-cols-1 gap-3.5 border-t border-gray-200 py-8 lg:gap-8 lg:py-[52px]` |
| 英字のラベル・h2 | 上と同じ |

- 見出しと中身の間は、狭い画面ではふつうの項目と同じ `gap-3.5`。`lg` 以上は `gap-8`

## 部品

### カード

| 要素 | クラス |
|---|---|
| 面 | `rounded-[14px] border border-gray-200 bg-white px-5 py-[22px] lg:px-7 lg:py-[26px]` |
| 小さな英字のラベル | `text-xs font-medium tracking-[0.16em] text-gray-500 lg:text-sm lg:tracking-[0.18em]` |
| タイトル | `text-[17px] font-bold lg:text-xl` |
| 補足 | `text-[13px] leading-[1.7] text-gray-500 lg:text-sm lg:leading-5` |

- カードを並べるときは `md` 以上で横並び（`md:flex-row md:gap-5`）、`md` 未満は縦に積む（`gap-4`）

### ボタン

| 種類 | クラス | 使う場面 |
|---|---|---|
| 入会申し込み | `h-[52px] rounded-full bg-[#F5BF48] px-7 text-base font-bold text-white`（影は `/contact` と同じ） | 入会申し込みだけ |
| 枠線のボタン | `inline-flex h-12 items-center gap-2 rounded-[10px] border border-blue-500 bg-white px-[18px] text-sm font-bold text-blue-700 hover:bg-blue-50 lg:h-11` | カードの中の操作・別ページへの移動 |

- 押せる部分の高さは 44px 以上
- 新しいタブで開くリンクには、そのことを `aria-label` でも伝える

### 外部サイトの記事の印

Zenn・Qiita など外部サイトの記事へのリンクに付ける（spec 008。トップの新着記事とブログ一覧）。部品は `src/components/blog/ExternalMark.astro`。ブログ一覧のカード（`NewsCard`、React）では、同じクラスでカードの中に書いている。

| 種類 | 置き場所 | クラス |
|---|---|---|
| 画像に重ねる（`overlay`） | 大きな画像の上。画像の囲みを `relative` にする | 左上（`left-3 top-3`）にサイトの名前：`rounded-full px-3 py-1 text-sm font-bold shadow-md` ＋ サイトの色。右上（`right-3 top-3`）に外部リンクのアイコン：`h-7 w-7` の丸（`shadow-md` ＋ サイトの色）に `h-4 w-4` のアイコン |
| 文字の行に置く（`inline`） | 小さな画像の行（88〜112px ほど）。著者名の後ろ。著者名を出さない行（著者ページ）では日付の後ろ | `・Zenn` と `h-3.5 w-3.5` のアイコン、`text-gray-500` |

- 名前は `Zenn`・`Qiita`・`外部サイト`（その他のサイト）
- サイトの色：Zenn は `bg-zenn-tint text-zenn`、Qiita は `bg-qiita-tint text-qiita`、その他は `bg-white text-gray-900`。ブランドの色（Zenn `#3EA8FF`・Qiita `#55C500`）そのままでは白地でコントラストが 4.5:1 に届かないので、同じ色味で濃くした色を文字に、ブランドの色を薄く混ぜた色を下地にする（どれも 4.5:1 以上）。クラスは `src/utils/post-card.ts` の `externalSiteBadgeClass()` で決める
- 印は `aria-hidden="true"`。リンクは新しいタブで開き、`aria-label` を「<タイトル>（Zenn の記事・新しいタブで開きます）」にする

### フッター

- 共通部品 `SiteFooter`（`src/components/SiteFooter.astro`）を `Layout` が `<main>` の後ろに出す。ページには書かない
- `mt-24 border-t border-gray-200 py-8`、`text-sm text-gray-500` で `© 2026 TND All Rights Reserved.`
