// @ts-check
import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { defineConfig, passthroughImageService } from "astro/config";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import vercel from "@astrojs/vercel";
import tailwindcss from "@tailwindcss/vite";

// Vercel ビルド時のみ SSR プレビュー（/blog/preview）を有効化する。
// 本番（GitHub Pages）の静的ビルドには影響しない。
const ssrPreview = process.env.BUILD_TARGET === "vercel";

// /blog/preview（下書きSSRプレビュー）を、Vercelビルド時とローカルdev時のみ
// ルートとして注入する。本番(Pages)の静的ビルドには注入しないため、
// prerender=false のページが存在せずアダプタも不要になる。
function blogPreviewRoute() {
  return {
    name: "blog-preview-route",
    hooks: {
      "astro:config:setup": ({ command, injectRoute }) => {
        if (command === "dev" || ssrPreview) {
          injectRoute({
            pattern: "/blog/preview",
            entrypoint: "./src/blog-preview.astro",
          });
        }
      },
    },
  };
}

// src/dev-pages/*.astro を /dev/<ファイル名> として dev 時のみ注入する開発用テスト環境。
// dev 限定なので本番(Pages)にも Vercel にも一切含まれない。
// 確認用ページを増やしたいときは src/dev-pages/ に .astro を置くだけでよい。
function devPagesRoutes() {
  return {
    name: "dev-pages-routes",
    hooks: {
      "astro:config:setup": ({ command, injectRoute }) => {
        if (command !== "dev") return;

        const dir = fileURLToPath(new URL("./src/dev-pages/", import.meta.url));
        if (!existsSync(dir)) return;

        for (const file of readdirSync(dir)) {
          if (!file.endsWith(".astro")) continue;
          const name = file.replace(/\.astro$/, "");
          injectRoute({
            // index.astro は /dev を一覧ページにする
            pattern: name === "index" ? "/dev" : `/dev/${name}`,
            entrypoint: `./src/dev-pages/${file}`,
          });
        }
      },
    },
  };
}

// https://astro.build/config
export default defineConfig({
  integrations: [
    react(),
    blogPreviewRoute(),
    devPagesRoutes(),
    // ビルドされた全ページ（microCMS の記事を含む）から sitemap を自動生成する
    sitemap({
      // 本番に存在しないルート（SSRプレビュー・dev限定ページ）は載せない
      filter: (page) =>
        !page.includes("/blog/preview") && !page.includes("/dev/"),
    }),
  ],
  // astro:assets の画像変換は使っていないため、sharp を通さない passthrough にする。
  // Vercel の SSR ビルドに含まれる /_image から、sharp の脆弱性を突かれないようにするため
  // （画像変換を使うことにしたら、この設定を外し、sharp が修正版であることを確かめる）
  image: {
    service: passthroughImageService(),
  },
  output: "static",
  // Astro 7 の既定（"jsx"）はインライン要素の間の空白を消すため、6 までの扱いに固定する
  compressHTML: true,
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Vite 8 の既定（Lightning CSS）は animation と animation-timeline を一括指定にまとめ、
      // ブラウザが無効として捨てるため（ヘッダーのスクロール連動が効かなくなる）、Vite 7 までの esbuild で圧縮する
      cssMinify: "esbuild",
    },
  },
  site: "https://tus-tnd.com/",
  // 本番（GitHub Pages）はスラッシュありの URL が 200 で、スラッシュなしはリダイレクトされる。
  // canonical・リンクもスラッシュありにそろえる（spec 009）
  trailingSlash: "always",
  redirects: {
    // 記事の ID を変えたときの旧 URL。GitHub Pages は 301 を返せないので、転送用の HTML が出力される
    "/blog/2026-3-16-TND&WILL-hackathon": "/blog/2026-3-16-TNDxWILL-hackathon/",
  },
  base: "",
  adapter: ssrPreview ? vercel() : undefined,
});
