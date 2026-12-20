# 著者ページ tasks

<!-- 1タスク ≒ 1コミット。各タスクの後に pnpm run build が通る順番にしてある -->
<!-- 見た目が変わるタスクは、変える前と後を 1440 / 375px で撮り、スクリーンショットで確認を得てからコミットする（CLAUDE.md） -->
<!-- 記事ページ（BlogArticleView）と docs/design/README.md は、別ブランチ fix/blog-code-display も変えている。先に main に入ったら取り込む -->

- [x] 1. spec（requirements / design / tasks）を追加
- [x] 2. 今の記事ページを 1440 / 375px で撮り、`dist` を残す（変える前の記録。コミットしない）
- [x] 3. `PostCardItem` に著者 ID を足し、記事を著者ごとにまとめる関数と、著者ページのパスを作る関数を作る（まだどこからも呼ばない）
- [x] 4. 著者ページの中身の部品と `/dev/author-page`（固定のデータ）を作る。デザインシステムの「適用状況」と、パンくずが入るときの余白を書き足す
- [x] 5. `/blog/authors/[id]` を作る（`<title>`・description・canonical・構造化データ）
- [x] 6. 記事ページの著者の2か所をリンクにし、`BlogPosting` の `author` に `url` を足す。`/dev/blog-article` を合わせる
- [x] 7. README に著者ページの仕組みと運用（筆者アイコンの差し替え方など）を書く
- [ ] 検証: `pnpm run build` がエラー0
- [ ] 検証: `/` と `/blog` の `dist` の HTML が変わっていないこと
- [ ] 検証: `dist/blog/authors/` のページの数と記事の数が合い、sitemap に載ること
- [ ] 検証: `/dev/author-page` の固定データが design のとおりにまとまり、警告がログに出ること
- [ ] 検証: 著者ページと記事ページを 320 / 375 / 768 / 1024 / 1280 / 1440px で表示し、横スクロールが無いこと
- [ ] 検証: 記事ページの著者の位置・大きさが変わらず、押せる高さが 44px 以上あること
- [ ] 検証: 下書きプレビュー（dev）では著者がリンクにならないこと
