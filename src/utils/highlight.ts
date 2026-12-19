import { createHighlighter, type Highlighter } from "shiki";

// microCMS のリッチエディタで指定され得る言語（js/ts などのエイリアスは Shiki 側が解決する）
const LANGS = [
  "javascript",
  "typescript",
  "jsx",
  "tsx",
  "html",
  "css",
  "scss",
  "json",
  "yaml",
  "markdown",
  "bash",
  "shell",
  "python",
  "java",
  "c",
  "cpp",
  "csharp",
  "go",
  "rust",
  "php",
  "ruby",
  "sql",
  "diff",
  "astro",
  "vue",
];

const THEME = "github-dark";
// 未対応・未指定の言語はハイライト無しで表示する
const FALLBACK_LANG = "plaintext";

// ハイライターの生成は重いので使い回す
let highlighterPromise: Promise<Highlighter> | null = null;

function getHighlighter(): Promise<Highlighter> {
  highlighterPromise ??= createHighlighter({ themes: [THEME], langs: LANGS });
  return highlighterPromise;
}

// <pre><code class="language-xxx">…</code></pre> 形式のコードブロック。
// ファイル名を指定したものは <div data-filename="…"> で包まれて届くので、包みごと置き換える
// （1〜3番目のグループがファイル名付き、4・5番目がファイル名なし）
const PRE_CODE = String.raw`<pre[^>]*>\s*<code([^>]*)>([\s\S]*?)<\/code>\s*<\/pre>`;
const CODE_BLOCK = new RegExp(
  String.raw`<div data-filename="([^"]*)">\s*${PRE_CODE}\s*<\/div>|${PRE_CODE}`,
  "gi",
);
const LANG_IN_CLASS = /class\s*=\s*["'][^"']*language-([\w+#.-]+)/i;

// HTML エンティティを元の文字列へ戻す（&amp; は二重デコードを避けるため最後）。目次の見出しでも使う
export function decodeEntities(text: string): string {
  return text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;|&#x27;/gi, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/**
 * 本文HTML内のコードブロックをシンタックスハイライト済みのHTMLへ置き換える。
 * Shiki はインラインstyleで色を付けるため、サニタイズ後に呼び出すこと。
 */
export async function highlightCodeBlocks(html: string): Promise<string> {
  const matches = [...html.matchAll(CODE_BLOCK)];
  if (matches.length === 0) return html;

  const highlighter = await getHighlighter();
  const loadedLangs = new Set(highlighter.getLoadedLanguages());

  let result = "";
  let cursor = 0;

  for (const match of matches) {
    const full = match[0];
    const filename = match[1];
    const attrs = match[2] ?? match[4];
    const rawCode = match[3] ?? match[5];
    const requested = LANG_IN_CLASS.exec(attrs)?.[1]?.toLowerCase() ?? "";
    const lang = loadedLangs.has(requested) ? requested : FALLBACK_LANG;
    const code = decodeEntities(rawCode).replace(/\n+$/, "");
    const highlighted = highlighter.codeToHtml(code, { lang, theme: THEME });

    result +=
      html.slice(cursor, match.index) +
      (filename
        ? // ファイル名は一度戻してから文字としてエスケープし直す（タグとして解釈させない）
          `<div class="code-block"><div class="code-block-filename">${escapeHtml(decodeEntities(filename))}</div>${highlighted}</div>`
        : highlighted);
    cursor = match.index + full.length;
  }

  return result + html.slice(cursor);
}
