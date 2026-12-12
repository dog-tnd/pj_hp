# 末尾スラッシュの統一 design

## 情報構造の追加・変更（OOUX）
- なし

## UI
- 画面の見た目は変えない。変えるのは `<head>`・リンクの `href`・JSON-LD と、転送用のページの追加だけ

## 設定（`astro.config.mjs`）
- `trailingSlash: "always"` を足す。`site`（`https://tus-tnd.com/`）と `base` は変えない
- `redirects` を足す

  ```js
  redirects: {
    "/blog/2026-3-16-TND&WILL-hackathon": "/blog/2026-3-16-TNDxWILL-hackathon/",
  },
  ```

  - 静的ビルドでは `dist/blog/2026-3-16-TND&WILL-hackathon/index.html`（即時の meta refresh ＋ 転送先への canonical ＋ `noindex`）が出る。中身は Astro の決まった雛形で、変えられない。`noindex` は旧 URL を検索結果から外す向きに働くので、そのままでよい
  - キーの末尾のスラッシュの有無は結果に関係しない。転送用のページはサイトマップに載らない（`@astrojs/sitemap` はページだけを載せる）
  - 転送先は記事の ID を直書きする。記事が microCMS から消えると転送先が 404 になるが、ビルドは落とさない（旧 URL の救済が目的で、記事の有無を縛るものではないため）
- `trailingSlash: "always"` にすると、dev サーバーと Vercel の SSR では、スラッシュなしの URL が 404 かリダイレクトになる。影響するのは下の2つ

### 下書きプレビュー（`/blog/preview`）
- ルートの注入（`pattern: "/blog/preview"`）は変えない。`trailingSlash` に従って `/blog/preview/` で応答する
- `src/blog-preview.astro` の canonical は `/blog/<記事ID>/`・`/blog/` にする（noindex のページだが、そろえておく）
- README の URL の例を `/blog/preview/?contentId=...` に直す
- SSR では、スラッシュなしの `/blog/preview?...` は、Astro がクエリを保ったまま `/blog/preview/?...` へ 301 でリダイレクトする（Astro の `trailing-slash-handler`。Vercel のアダプタも `trailingSlash` を Vercel のルートに渡す）。microCMS の「画面プレビュー」の URL は変えなくても開ける見込みだが、実機では確かめられないので「準備（人が行う）」で確かめる
- `redirects` は Vercel のビルドでも処理される。`&` を含む転送元で Vercel のビルドが落ちないかも、同じときに確かめる

### 確認用ページ（`/dev/*`）
- dev サーバーは、スラッシュなしの URL に 404（不一致の案内ページ）を返す。リダイレクトはしない
- `src/dev-pages/` の中のリンク（`/dev/<名前>`、`/dev/blog-article?case=...`）をスラッシュありにする。dev のときだけのページで、本番には出ない
- README の `/dev`・`/dev/<名前>` の URL をすべてスラッシュありに直す。特に OG 画像を撮るコマンド（`http://localhost:4321/dev/og-image`）は、直さないと 404 のページを撮ってしまう

## canonical・`og:url`
- `Layout.astro` の既定値を、`Astro.url.href` から「`Astro.url.pathname` を `Astro.site` で解決し、パスが `/` で終わるようにした URL」に変える。クエリとフラグメントは付けない
  - 今は `Astro.url.href` がビルド時にスラッシュありになるので結果は同じだが、設定や呼び出し方に左右されないよう、`Layout` の中で保証する
- `canonicalURL` を渡された場合も、同じ関数（下の `canonicalUrl`）を通してスラッシュありにする（渡す側の書き忘れを防ぐ）。渡される値は `https://tus-tnd.com/...` の絶対 URL
- 記事（`src/pages/blog/[slug].astro`・`BlogArticleView.astro`）は、記事の URL を作る関数（下）を使う
- 404（`dist/404.html`）は対象外。canonical は今のまま（`https://tus-tnd.com/404/`）

## URL を作る場所を1つにする（`src/utils/url.ts`、新規）
スラッシュの付け忘れが1か所ずつ起きないよう、関数にまとめる。

| 関数 | 返すもの |
|---|---|
| `withTrailingSlash(path)` | `/` で始まるサイト内のパスの末尾を `/` にする。クエリ・フラグメントがあれば、その手前に `/` を入れる。最後の区切りに拡張子があるもの（`/logo.png`）は変えない。リンクの `href` 用 |
| `blogPostPath(id)` | `/blog/<id>/` |
| `canonicalUrl(pathOrUrl, site)` | パスか絶対 URL を `site` で解決し、パスの末尾を `/` にして、クエリ・フラグメントを落とした絶対 URL。canonical・`og:url`・JSON-LD・共有用の URL に使う。渡すのは自サイトの URL だけ（外部の URL は渡さない） |

## サイト内リンク
`href` を直書きしている場所を、スラッシュありに直す。

| ファイル | 直すもの |
|---|---|
| `src/components/HeaderDesktop.astro`・`HeaderMobile.astro` | ナビの `href`（`/about/`・`/blog/`・`/faq/`・`/contact/`）。現在地の判定は、`href`・`pathname` の両方の末尾の `/` を外して比べる。`/blog/` は前方一致のまま |
| `src/pages/404.astro`・`src/utils/not-found-commands.ts` | リンクとターミナルのコマンドの移動先 |
| `src/pages/index.astro` | `postUrl`（→ `blogPostPath`）、`/blog/` へのリンク |
| `src/pages/blog/index.astro` | カードの `postUrl`（→ `blogPostPath`） |
| `src/pages/blog/[slug].astro` | 前後の記事・関連記事の `url`、canonical |
| `src/components/BlogArticleView.astro` | `/blog/` へのリンク（パンくず・「一覧へ」）、共有用の URL |
| `src/components/faq/FaqMoreQuestions.astro`・`src/pages/about/index.astro` | `/contact/` へのリンク |
| `src/blog-preview.astro`・`src/dev-pages/*` | 上の「設定」のとおり |

- ブランドのリンク（`href="/"`）・ファイル（`/logo.png`）・ページ内リンクはそのまま
- 404 のターミナル（`src/scripts/not-found-terminal.ts`）は `location.pathname` を表示に使うだけなので、変えない
- spec 008（`feature/blog-external-posts`）の `src/utils/post-card.ts` は、サイト内の記事の `url` を `/blog/${post.id}` で作っている。あとからマージするほうで `blogPostPath` に合わせる（D1）

## 構造化データ
| 場所 | 今 | 変更 |
|---|---|---|
| `Layout.astro` の `Organization.url`・`WebSite.url` | `https://tus-tnd.com/` | 変更なし（すでにスラッシュあり） |
| `[slug].astro` の `BlogPosting` の `mainEntityOfPage.@id` | `https://tus-tnd.com/blog/<id>` | `https://tus-tnd.com/blog/<id>/` |
| `faq/index.astro` の `FAQPage` | URL を持たない | 変更なし |
| `@id` がフラグメントのもの（`/#organization`）・画像の URL | | 変更なし |

## meta description の補完（`src/utils/meta-description.ts`、新規）
`buildMetaDescription(description, bodyHtml)` を作り、`[slug].astro` から `Layout` の `description` に渡す。`BlogArticleView` に渡す `post.description`（画面の説明文）と `BlogPosting.description` は変えない。

1. 説明の前後の空白を落とす。80 字以上なら、そのまま返す
2. 本文（HTML）から文を取り出す
   - 段落・箇条書き・改行の終わり（`</p>`・`</li>`・`<br>`）を改行に置き換える（タグを外したときに前後の文がつながらないようにする）
   - `sanitize-html`（既存の依存）で、`allowedTags` を空にしてタグを外す。`nonTextTags` に `pre`・`figure`・`table`・`iframe`・見出し（`h1`〜`h6`）・`script`・`style` を指定し、これらは中身ごと落とす。文中の `code`（インライン）は文字を残す（「`npm install` を実行します。」が欠けないように）
   - `sanitize-html` が出す文字参照（`&amp;`・`&lt;`・`&gt;`・`&quot;`）を戻す。依存は足さず、この4つを戻す小さな関数を書く
   - 行ごとに、連続する空白を1つにまとめ、文の終わり（`。`・`！`・`？`・`!`・`?`）で文に分ける
   - 文の終わりの記号で終わらない切れ端（句点の無い箇条書きの項目など）は使わない
3. 説明の末尾が文の終わりの記号・`…`・`」`・`）` で終わっていなければ「。」を足し、文を1つずつ後ろに足す。全体が 120 字を超える文の手前で止める
   - 説明に含まれる文、説明を含む文（本文の冒頭が説明と同じ場合）は足さずに飛ばす
4. 3 の結果が 80 字未満で、入らなかった次の文がある場合は、その文を途中まで入れ、末尾を「…」にして全体をちょうど 120 字にする
5. 本文から足せる文が無ければ、説明をそのまま返す。足しても 80 字に届かないまま本文が尽きたら、届かないままで返す（短い記事。受け入れ条件の「80〜120 字」の例外）

- 字数は文字数（`Array.from(str).length`）で数える
- 80・120 は定数にする
- 下書きプレビュー（`src/blog-preview.astro`）は noindex なので、補完しない
- リポジトリにテストの仕組みが無く、このために足すこともしない。代表的な入力（説明が長い・本文が空・本文の冒頭が説明と同じ・コードブロックで始まる・句点の無い箇条書き・次の文が長い）は、検証のスクリプトから関数を呼んで確かめる

## 既存コードとの関係
| ファイル | 変更 | 他 PR との関係 |
|---|---|---|
| `astro.config.mjs` | `trailingSlash`・`redirects` | なし |
| `src/layouts/Layout.astro` | canonical の既定値と正規化 | なし |
| `src/pages/index.astro`・`src/pages/blog/index.astro` | 記事の URL | spec 008 と近い行。マージ時に合わせる（D1） |
| `src/pages/about/index.astro` | `/contact/` へのリンク1か所 | `feature/about-redesign` と1行衝突しうる |
| `src/utils/url.ts`・`src/utils/meta-description.ts` | 新規 | なし |
| README | プレビューの URL の例、末尾スラッシュの決まり | なし |

## 検証
- `pnpm run build`（`astro check` を含む）
- `dist` の全 HTML を読むスクリプト（リポジトリには入れない）で、次を確かめる
  - canonical・`og:url` が `https://tus-tnd.com` で始まり `/` で終わる（404 を除く）
  - `a[href]` のうち、`/` で始まるサイト内リンク・`https://tus-tnd.com` で始まるリンクが、`/` で終わるか、拡張子のあるファイルか、`/` の後ろが `#`・`?` である
  - `a[href]` 以外に出る自サイトの URL も見る：共有ボタンの `data-url`、共有リンクの中の `encodeURIComponent` 済みの URL（`https%3A%2F%2Ftus-tnd.com...`）。HTML 全体から `tus-tnd.com` を含む文字列を拾って確かめる
  - JSON-LD を `JSON.parse` し、`https://tus-tnd.com` で始まる文字列（画像・フラグメント付きを除く）が `/` で終わる
  - 記事の meta description の字数の一覧（80〜120 字か、説明のままか、本文が短くて届かないか）と、補完した文の目視
  - microCMS の本文の中のスラッシュなしのサイト内リンクの数（Open questions）
- `dist/blog/2026-3-16-TND&WILL-hackathon/index.html` があり、転送先がスラッシュありの新 URL である
- `dist/sitemap-0.xml` の URL がすべてスラッシュありで、旧 URL が載っていない
- 変更前（develop）と変更後の `dist` を比べ、HTML の差が意図したものだけであること。`_astro/` のファイル名のハッシュ（404 のターミナルの移動先を変えるので変わる）と、ビルドの間に microCMS の内容が変わった分は除いて見る
- 404 のターミナルの移動先は JS が作る（`location.assign`）ので `dist` の HTML からは拾えない。`pnpm run dev` でコマンドを打って、スラッシュありの URL へ移動することを確かめる
- `pnpm run dev` で、ヘッダーの現在地の表示と、ナビ・カードのリンクで移動できること（見た目は変えないので、スクリーンショットは撮らない）

## 設計レビューの反映
サブエージェントが実装担当の立場でレビューした（2026-11-16）。Astro 7.4.0・@astrojs/sitemap 3.7.4・@astrojs/vercel 11.0.15 の実装を読んで確かめたもの。

反映した指摘
- `withTrailingSlash` が「外部の URL は変えない」のに canonical（絶対 URL）にも使うことになっていた → canonical 用の `canonicalUrl` を分けた
- meta description：中身ごと落とすには `nonTextTags` が要る／文字参照を戻す手段が無い／インラインの `code` まで落とすと文が欠ける／段落の境目で文がつながる／80 字に届かないまま本文が尽きる場合・切り詰めの字数・「句点など」・「同じ文」が未定義 → 手順を書き直した
- dev はスラッシュなしが 404 になる。README の `/dev` の URL（OG 画像を撮るコマンドを含む）が直す対象に無かった → 足した
- `/blog/preview` の SSR は 404 ではなく 301 のリダイレクト（クエリを保つ）→ 書き直した。実機の確認は「準備（人が行う）」に残す
- 転送用のページには `noindex` が付く → 明記した
- `BlogPosting` に `url` は無い、`FAQPage` は URL を持たない → 表を直した
- 検証が `a[href]` だけで、共有ボタンの `data-url`・共有リンクの中の URL・404 のターミナルを拾えない → 検証に足した
- 「差は head・href・JSON-LD・転送ページだけ」は `_astro` のハッシュが変わるので厳密には満たせない → 条件を HTML の差に絞った

反映しなかった指摘
- 純粋な関数なのにテストが無い → テストの仕組み（依存）を足すのは、この spec の範囲を超える。検証のスクリプトから代表的な入力で確かめる。仕組みを入れるかは別に決める

確かめられていないこと（推測のまま）
- GitHub Pages が `&` を含むディレクトリ（`%26` でのアクセスを含む）を配信するか。デプロイ後に旧 URL を開いて確かめる
- Vercel のビルドが `&` を含む `redirects` で落ちないか、Vercel 上でスラッシュなしのプレビュー URL がクエリを保ってリダイレクトされるか
