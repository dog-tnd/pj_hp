# 末尾スラッシュの統一 requirements

## 目的
tus-tnd.com のページが Google にインデックスされない状態を直す。原因は URL の末尾スラッシュの不一致。

- 本番（GitHub Pages）は、スラッシュありの URL が 200、スラッシュなしはスラッシュありへリダイレクトされる
- 一方、ブログ記事の canonical・`og:url`、サイト内のリンクは、スラッシュなしの URL を指している。Google から見ると「正規の URL」がリダイレクトされる URL になっている

サイトが出力する自分自身の URL を、すべてスラッシュありにそろえる。あわせて、記事の旧 URL からの転送と、短すぎる meta description の補完を行う。

## 前提
- 本番は GitHub Pages。サーバー側のリダイレクト（HTTP 301）は設定できない
- 下書きプレビュー（`/blog/preview`）は Vercel の SSR。本番のビルドには含まれない
- 記事の説明（microCMS の `description`）は 55 字以内の決まり（`CLAUDE.md`）。全記事に入っている
- 測る指標は Search Console の「ページのインデックス登録」（登録済み・未登録の件数と理由）。数字は部内資料に置く

## Non-goals
- テストの仕組み（テストランナー）の導入。補完の関数は、検証のスクリプトで確かめる
- 画面の見た目を変えること。変えるのは `<head>`・リンクの `href`・JSON-LD・転送用のページだけ
- 記事の説明（microCMS の `description`）そのものと、カード・記事ページに表示される説明文
- 記事の構造化データ（`BlogPosting`）の `description`。記事の説明のままにする
- microCMS の記事の本文に書かれたサイト内リンクの書き換え。ビルド後の検証で見つかったら報告し、対応は別に決める（Open questions）
- HTTP 301 での転送（GitHub Pages ではできない。D2）
- 外部サイトの記事（spec 008）のリンク。外部の URL はそのまま使う
- Search Console での再クロールの依頼・サイトマップの再送信（人が行う）
- 記事の説明を書き直す運用の整備

## ユーザーストーリー
- TND を検索で探す人として、TND のページ・記事が検索結果に出てほしい。なぜなら、インデックスされていないページは見つけられないから。
- TND の広報担当として、記事の URL が1つに決まっていてほしい。なぜなら、スラッシュの有無で評価が割れたり、未登録になったりするから。
- 旧 URL（`TND&WILL`）のリンクを踏んだ人として、今の記事にたどり着きたい。

## 受け入れ条件

### 設定
- [ ] システムは、`astro.config.mjs` で `trailingSlash: "always"` を明示する。`site` は `https://tus-tnd.com/` のまま

### canonical・`og:url`
- [ ] システムは、ビルドした全ページ（404 を除く）の `<link rel="canonical">` と `og:url` を、`https://tus-tnd.com` で始まり `/` で終わる URL で出力する
- [ ] システムは、ブログ記事の canonical・`og:url` を `https://tus-tnd.com/blog/<記事ID>/` にする
- [ ] システムは、`canonicalURL` を渡さないページでも、スラッシュありの canonical を出力する

### サイト内リンク
- [ ] システムは、サイト内のページへのリンク（ヘッダー・スマホのメニュー・フッター・404 のリンクとターミナル・トップ・記事カード・記事ページの「一覧へ」・前後の記事・関連記事・パンくず）の `href` を、すべて `/` で終わる形で出力する（`/about/`、`/blog/<記事ID>/`）
- [ ] システムは、ファイルへのリンク（`/logo.png` など拡張子のあるもの）とページ内リンク（`#...`）は変えない
- [ ] ヘッダー・スマホのメニューは、これまでどおり今いるページの項目を現在地として示す
- [ ] 記事ページの共有ボタンは、スラッシュありの記事 URL を共有する

### 構造化データ
- [ ] システムは、JSON-LD の中のサイト内のページの URL（`url`・`@id`・`mainEntityOfPage`・`item` など）を、スラッシュありで出力する。`https://tus-tnd.com/#organization` のようなフラグメント付きの `@id` と、画像の URL は変えない

### 旧 URL の転送
- [ ] 人が `/blog/2026-3-16-TND&WILL-hackathon/` を開いたとき、システムは `/blog/2026-3-16-TNDxWILL-hackathon/` へ転送する（Astro の `redirects`。即時の meta refresh と canonical を持つ HTML。D2）
- [ ] システムは、転送用のページをサイトマップに載せない

### meta description の補完
- [ ] ブログ記事の説明が 80 字未満のとき、システムは、説明の後ろに本文の冒頭を足して、80〜120 字の meta description を作る（D3）
- [ ] 説明が 80 字以上のとき、システムは、説明をそのまま使う
- [ ] 本文が短く、足しても 80 字に届かないとき、システムは、届かないままの文を使う
- [ ] 本文から足せる文が無い（本文が空・画像だけなど）とき、システムは、説明をそのまま使う
- [ ] システムは、補完した文を `meta description`・`og:description`・`twitter:description` に使い、画面に表示される説明文・カード・`BlogPosting` の `description` には使わない
- [ ] システムは、補完した文に HTML のタグ・コードブロック（`pre`）・表・図・見出しの中身・改行を含めない。文中のコード（インライン）の文字は残す

### 共通
- [ ] `pnpm run build`（`astro check` を含む）が成功する
- [ ] ビルド後の `dist` の HTML に、スラッシュなしのサイト内 URL を指す canonical・`og:url`・`a[href]`・JSON-LD の URL が残っていない（スクリプトで確かめる）
- [ ] 変更前後のビルド結果の HTML の差が、`<head>` の canonical・`og:url`・description、`href`、共有用の URL、JSON-LD の URL、転送用のページの追加だけである（`_astro/` のファイル名のハッシュと、microCMS の内容の変化は除く）
- [ ] `sitemap` の URL がすべてスラッシュありである

## 決定事項（2026-11-16、人間）
- D1：ブランチは develop から `fix/trailing-slash` を切る。外部サイトの記事（spec 008、`feature/blog-external-posts`）とは分ける。spec 008 を先に develop へマージし、このブランチを後からマージする（2026-11-16 追記）。008 のマージ後、このブランチに develop を取り込み、`src/utils/post-card.ts` のサイト内の記事の URL を `blogPostPath()` に合わせる
- D2：旧 URL の転送は Astro の `redirects` で行う。GitHub Pages では HTTP 301 を返せないため、転送用の HTML（即時の meta refresh ＋ canonical ＋ `noindex`。Astro の決まった雛形）で代える。Google は即時の meta refresh を恒久的なリダイレクトとして扱う
- D3：meta description は「記事の説明 ＋ 本文の冒頭」で補う。説明が 80 字未満のときだけ、120 字以内で足す。書いた人の説明を先頭に残すため

## 準備（人が行う）
- マージ・デプロイ後、Search Console でサイトマップを再送信し、未登録だった URL の再クロールを依頼する
- Vercel のプレビューで、ビルドが通ること（`&` を含む `redirects`）と、microCMS の「画面プレビュー」が今の URL（`/blog/preview?...`、スラッシュなし）のままで開けることを確かめる。開けなければ `/blog/preview/?...` に変える（design「下書きプレビュー」）
- デプロイ後、旧 URL（`/blog/2026-3-16-TND&WILL-hackathon/`）を開いて、新しい URL へ転送されることを確かめる

## Open questions
- なし（microCMS の記事の本文に、スラッシュなしのサイト内リンクは無かった。2026-11-16 のビルドで確認）
