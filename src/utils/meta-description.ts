import sanitizeHtml from "sanitize-html";

// ブログ記事の meta description を、記事の説明＋本文の冒頭で作る（spec 009）。
// 記事の説明（55字以内の決まり）だけでは検索結果の説明文として短いため。
// 画面に出す説明文・カード・BlogPosting の description には使わない
const MIN_LENGTH = 80;
const MAX_LENGTH = 120;

const SENTENCE_END = "。！？!?";
// 説明の末尾がこれらで終わっていれば「。」を足さない
const DESCRIPTION_END = `${SENTENCE_END}…」）)`;

const length = (text: string) => Array.from(text).length;

// sanitize-html が出力する文字参照だけを戻す（&amp; は最後）
const decodeEntities = (text: string) =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&");

/** 本文（HTML）から、文の終わりの記号で終わる文だけを順に取り出す */
function extractSentences(bodyHtml: string): string[] {
  // タグを外したときに前後の文がつながらないよう、ブロックの境目を改行にする
  const separated = bodyHtml.replace(
    /<\/(p|li|div|blockquote)>|<br\s*\/?>/gi,
    "$&\n",
  );
  const text = decodeEntities(
    sanitizeHtml(separated, {
      allowedTags: [],
      allowedAttributes: {},
      // コードブロック・表・図・見出しなどは中身ごと落とす。文中の code は文字を残す
      nonTextTags: [
        "pre",
        "figure",
        "table",
        "iframe",
        "h1",
        "h2",
        "h3",
        "h4",
        "h5",
        "h6",
        "script",
        "style",
        "textarea",
        "option",
        "noscript",
      ],
    }),
  );

  const pattern = new RegExp(`[^${SENTENCE_END}]+[${SENTENCE_END}]+`, "g");
  return text
    .split("\n")
    .map((line) => line.replace(/\s+/g, " ").trim())
    .flatMap((line) => line.match(pattern) ?? [])
    .map((sentence) => sentence.trim())
    .filter((sentence) => sentence.length > 0);
}

export function buildMetaDescription(
  description: string | undefined,
  bodyHtml: string | undefined,
): string {
  const base = (description ?? "").replace(/\s+/g, " ").trim();
  if (length(base) >= MIN_LENGTH || !bodyHtml) return base;

  let result = base;
  if (result && !DESCRIPTION_END.includes(Array.from(result).at(-1)!)) {
    result += "。";
  }
  const head = result;

  for (const sentence of extractSentences(bodyHtml)) {
    // 本文の冒頭が説明と同じ文なら飛ばす
    if (base && (base.includes(sentence) || sentence.includes(base))) continue;

    if (length(result) + length(sentence) <= MAX_LENGTH) {
      result += sentence;
      continue;
    }
    // 次の文が入りきらない。80字に届いていなければ、途中まで入れて「…」で終える
    if (length(result) < MIN_LENGTH) {
      const room = MAX_LENGTH - length(result) - 1;
      result += `${Array.from(sentence).slice(0, room).join("")}…`;
    }
    break;
  }

  // 本文から何も足せなかったときは、説明をそのまま返す（足した「。」も付けない）
  return result === head ? base : result;
}
