// 記事カードの項目を著者ごとにまとめる（著者ページ /blog/authors/<著者 ID>/ 用）。spec 010
// microCMS のクライアントは読み込まない（dev ページで固定のデータから使うため）
import type { PostCardItem } from "./post-card";
import { blogPostPath } from "./url";

export type Author = {
  // 筆者アイコン（author_image）のコンテンツ ID
  id: string;
  name: string;
  // 空文字のこともある
  role: string;
  image: string;
  // 自サイトと外部サイトの記事。公開日時の新しい順
  posts: PostCardItem[];
};

/**
 * 記事を著者ごとにまとめる。items は公開日時の新しい順で渡す（toPostCardItems の順）。
 * - 名前・役割は、いちばん新しい自サイトの記事のもの。外部サイトの記事の公開日時は
 *   microCMS に登録した日時で、昔の記事が「いちばん新しい」ことがあるため使わない
 * - 自サイトの記事が無い著者は外す（著者ページへの入口が自サイトの記事ページだけのため）
 */
export function groupPostsByAuthor(items: PostCardItem[]): Author[] {
  const postsByAuthor = new Map<string, PostCardItem[]>();
  for (const item of items) {
    const kind = item.external ? "外部サイトの記事" : "自サイトの記事";
    if (!item.external && item.id === "authors") {
      console.warn(
        `${kind} authors の URL（${blogPostPath(item.id)}）が、著者ページの URL の階層と紛らわしくなります。記事の ID を変えてください`,
      );
    }
    if (!item.authorId) {
      console.warn(
        `${kind} ${item.id} は筆者アイコンが無いため、著者ページに入れません`,
      );
      continue;
    }
    const posts = postsByAuthor.get(item.authorId);
    if (posts) posts.push(item);
    else postsByAuthor.set(item.authorId, [item]);
  }

  const authors: Author[] = [];
  for (const [id, posts] of postsByAuthor) {
    const latest = posts.find((post) => !post.external);
    if (!latest) continue;
    authors.push({
      id,
      name: latest.author,
      role: latest.role,
      image: latest.authorImage,
      posts,
    });
  }
  return authors;
}
