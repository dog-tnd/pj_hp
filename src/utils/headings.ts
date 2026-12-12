// 記事本文（microCMS のリッチエディタの HTML）の見出しのレベルをそろえる（#85）。
// ページのタイトルが h1 なので、本文の見出しは h2 から始まるようにする。
// 記事ごとに本文の中でいちばん大きい見出しを h2 にし、ほかの見出しも同じ段数だけずらす。
// 見出し2から書いた記事（既存の記事）は変わらない

const OPEN_TAG = /<h([1-6])(?=[\s>])/gi;
const CLOSE_TAG = /<\/h([1-6])\s*>/gi;
const TOP_LEVEL = 2;
const MAX_LEVEL = 6;

export type NormalizedHeadings = {
  html: string;
  // ビルドのログに出す注意（記事の ID は呼び出す側で付ける）
  warnings: string[];
};

function headingLevels(html: string): number[] {
  return [...html.matchAll(OPEN_TAG)].map((match) => Number(match[1]));
}

/**
 * 本文の見出しのレベルを、いちばん大きい見出しが h2 になるようにずらす。
 * 開始タグと終了タグの両方を変え、id などの属性は残す。h6 より下には下げない。
 * サニタイズ後の HTML を渡すこと（コードの中の「<h1>」は文字参照になっているので変わらない）
 */
export function normalizeHeadings(html: string): NormalizedHeadings {
  const levels = headingLevels(html);
  if (levels.length === 0) return { html, warnings: [] };

  const warnings: string[] = [];
  const h1Count = levels.filter((level) => level === 1).length;
  const h2Count = levels.filter((level) => level === 2).length;
  if (h1Count === 1 && h2Count >= 2) {
    warnings.push(
      `見出し1が1つだけで、見出し2が${h2Count}個あります。見出し1があるので記事全体を1段下げます。大見出しは見出し1か見出し2のどちらかにそろえてください`,
    );
  }

  const shift = Math.min(...levels) - TOP_LEVEL;
  const toLevel = (level: string) => Math.min(Number(level) - shift, MAX_LEVEL);
  const result =
    shift === 0
      ? html
      : html
          .replace(OPEN_TAG, (_, level: string) => `<h${toLevel(level)}`)
          .replace(CLOSE_TAG, (_, level: string) => `</h${toLevel(level)}>`);

  // そろえた後の見出しのレベルの飛び（h2 の次に h4 など）
  const jumps = new Set<string>();
  const normalized = headingLevels(result);
  for (let i = 1; i < normalized.length; i++) {
    if (normalized[i] - normalized[i - 1] > 1) {
      jumps.add(`h${normalized[i - 1]} の次に h${normalized[i]}`);
    }
  }
  if (jumps.size > 0) {
    warnings.push(`見出しのレベルが飛んでいます（${[...jumps].join("、")}）`);
  }

  return { html: result, warnings };
}
