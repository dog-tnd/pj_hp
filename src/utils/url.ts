// サイト内の URL は末尾スラッシュありにそろえる（spec 009）。
// 本番（GitHub Pages）はスラッシュなしの URL をスラッシュありへリダイレクトするため、
// canonical やリンクがスラッシュなしだと、リダイレクトされる URL を正規の URL として伝えてしまう

const hasFileExtension = (pathname: string) =>
  /\.[a-zA-Z0-9]+$/.test(pathname.split("/").pop() ?? "");

/** サイト内のパス（`/` で始まる）の末尾を `/` にする。リンクの href 用。ファイル（`/logo.png`）は変えない */
export function withTrailingSlash(path: string): string {
  const cut = path.search(/[?#]/);
  const pathname = cut === -1 ? path : path.slice(0, cut);
  const rest = cut === -1 ? "" : path.slice(cut);
  if (pathname.endsWith("/") || hasFileExtension(pathname)) return path;
  return `${pathname}/${rest}`;
}

/** ブログ記事のパス */
export function blogPostPath(id: string): string {
  return `/blog/${id}/`;
}

/** 著者ページのパス。id は筆者アイコン（author_image）のコンテンツ ID（spec 010） */
export function authorPagePath(id: string): string {
  return `/blog/authors/${id}/`;
}

/**
 * canonical・og:url・構造化データ・共有用の絶対 URL。
 * 自サイトのパスか絶対 URL を受け取り、末尾を `/` にして、クエリとフラグメントを落とす
 */
export function canonicalUrl(pathOrUrl: string | URL, site: URL | undefined) {
  const url = new URL(pathOrUrl, site);
  url.search = "";
  url.hash = "";
  if (!url.pathname.endsWith("/") && !hasFileExtension(url.pathname)) {
    url.pathname += "/";
  }
  return url.href;
}
