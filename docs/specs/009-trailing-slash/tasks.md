# 末尾スラッシュの統一 tasks

<!-- 1タスク ≒ 1コミット。各タスクの後に pnpm build が通る順番にしてある -->

- [x] 1. spec（requirements / design / tasks）を追加
- [x] 2. `astro.config.mjs` に `trailingSlash: "always"` を足し、確認用ページ（`/dev/*`）のリンクと README の `/dev`・プレビューの URL をスラッシュありにする
- [x] 3. `src/utils/url.ts` を作り、canonical・`og:url`・共有用の URL・`BlogPosting` の `@id` をスラッシュありにする（`Layout`・記事ページ・下書きプレビュー）
- [x] 4. サイト内リンク（ヘッダー・スマホのメニュー・404・トップ・ブログ一覧・記事ページ・よくある質問・about）をスラッシュありにする
- [x] 5. 旧 URL（`TND&WILL`）からの転送を `redirects` に足す
- [x] 6. `src/utils/meta-description.ts` を作り、記事の meta description を本文の冒頭で補う
- [x] 7. README に URL の決まり（末尾スラッシュ）を足す
- [x] 8. spec 008（`feature/blog-external-posts`）が develop に入ったら、develop を取り込み、`src/utils/post-card.ts` のサイト内の記事の URL を `blogPostPath()` に合わせる。取り込んだ後に、ビルドと `dist` の検証をやり直す
- [x] 検証: `pnpm run build` がエラー0
- [x] 検証: `dist` の canonical・`og:url`・`a[href]`・共有用の URL・JSON-LD に、スラッシュなしのサイト内 URL が残っていないこと（スクリプト）
- [x] 検証: 転送用のページがあり、サイトマップに載っていないこと。サイトマップの URL がすべてスラッシュありであること
- [x] 検証: 記事の meta description の字数と文。補完の関数の代表的な入力
- [x] 検証: 変更前（develop）と変更後の `dist` の HTML の差が意図したものだけであること
- [x] 検証: `pnpm run dev` で、ヘッダーの現在地の表示、ナビ・カードでの移動、404 のターミナルでの移動
- [ ] 検証（人間）: Vercel のプレビューでビルドが通り、microCMS の「画面プレビュー」が開けること
- [ ] 検証（人間）: デプロイ後、旧 URL を開いて新しい URL へ転送されること
