/** 元ギャラリーの公開 URL（末尾の / まで） */
export const SOURCE_BASE_URL =
  "https://kzhrknt.github.io/awesome-design-md-jp/";

/** 元ギャラリーのページ */
export const SOURCE_GALLERY_URL = `${SOURCE_BASE_URL}gallery.html`;

/** 元リポジトリ */
export const SOURCE_REPOSITORY_URL =
  "https://github.com/kzhrknt/awesome-design-md-jp";

/** 取得を諦めるまでの時間（ミリ秒） */
const FETCH_TIMEOUT_MS = 20_000;

/** スラッグとして認める形。URL とファイル名に使うため、パスの区切りや記号を通さない */
const SLUG_PATTERN = /^[a-z0-9][a-z0-9_-]*$/i;

/** カード内のプレビューの URL からスラッグを取り出す形 */
const PREVIEW_PATH_PATTERN = /^design-md\/([^/]+)\/preview\.html$/;

/** 掲載デザイン 1 件 */
export type Entry = {
  /** 元リポジトリのフォルダ名。一意な ID として使う */
  slug: string;
  /** サービスや企業の名前 */
  name: string;
  /** 大分類（saas / media / consumer / agency） */
  category: string;
  /** 業種（例: Food / Manufacturing） */
  industry: string;
  /** フォントの説明 */
  font: string;
  /** 特徴のタグ（ないものもある） */
  tags: string[];
  /** 検索用に正規化した文字列 */
  searchText: string;
};

/**
 * 検索用に文字列を正規化する（全角・半角と大文字・小文字を区別しない）。
 * @param value 対象の文字列
 * @returns {string} 正規化した文字列
 */
export function normalizeForSearch(value: string): string {
  return value.normalize("NFKC").toLowerCase();
}

/**
 * スラッグとして使える値かを判定する。
 * @param value 判定する値
 * @returns {boolean} 使えるなら true
 */
export function isSlug(value: unknown): value is string {
  return typeof value === "string" && SLUG_PATTERN.test(value);
}

/**
 * カードの中の要素の文字を取り出す。
 * @param card カードの要素
 * @param selector 取り出す要素のセレクタ
 * @returns {string} 前後の空白を除いた文字（なければ空文字）
 */
function readText(card: Element, selector: string): string {
  return card.querySelector(selector)?.textContent.trim() ?? "";
}

/**
 * カード 1 枚を掲載デザインに変換する。
 * @param card カードの要素
 * @returns {Entry | null} 掲載デザイン（スラッグか名前が読めなければ null）
 */
function parseCard(card: Element): Entry | null {
  const src = card.querySelector("iframe")?.getAttribute("src") ?? "";
  const slug = PREVIEW_PATH_PATTERN.exec(src)?.[1];
  const name = readText(card, ".card-name");
  if (!isSlug(slug) || name === "") return null;
  const industry = readText(card, ".card-category");
  const font = readText(card, ".card-font");
  const tags = Array.from(card.querySelectorAll(".tag"), (tag) =>
    tag.textContent.trim(),
  );
  return {
    slug,
    name,
    category: card.getAttribute("data-category") ?? "",
    industry,
    font,
    tags,
    searchText: normalizeForSearch(
      [slug, name, industry, font, ...tags].join("\n"),
    ),
  };
}

/**
 * 元ギャラリーの HTML から掲載デザインを取り出す。並びは HTML のまま（古い順）。
 * DOMParser の文書ではスクリプトも iframe も動かず、文字だけを取り出すので、HTML を画面に埋め込むことはない。
 * @param html 元ギャラリーの HTML
 * @returns {Entry[]} 掲載デザインの一覧（HTML の構造が変わって読めなければ空）
 */
export function parseGallery(html: string): Entry[] {
  const document = new DOMParser().parseFromString(html, "text/html");
  const entries = new Map<string, Entry>();
  for (const card of document.querySelectorAll(".card")) {
    const entry = parseCard(card);
    if (entry) entries.set(entry.slug, entry);
  }
  return [...entries.values()];
}

/**
 * 元サイトのファイルを取得する。
 * @param url 取得する URL
 * @param signal 中断用のシグナル
 * @returns {Promise<string>} ファイルの中身
 */
async function fetchText(url: string, signal?: AbortSignal): Promise<string> {
  const timeout = AbortSignal.timeout(FETCH_TIMEOUT_MS);
  const response = await fetch(url, {
    // 毎回更新を確かめる（変わっていなければ 304 で済む）
    cache: "no-cache",
    signal: signal ? AbortSignal.any([signal, timeout]) : timeout,
  });
  if (!response.ok) throw new Error(`Failed to fetch: ${response.status}`);
  return response.text();
}

/**
 * 元ギャラリーを取得して、掲載デザインを取り出す。
 * @param signal 中断用のシグナル
 * @returns {Promise<Entry[]>} 掲載デザインの一覧（古い順）
 */
export async function fetchGallery(signal: AbortSignal): Promise<Entry[]> {
  return parseGallery(await fetchText(SOURCE_GALLERY_URL, signal));
}

/**
 * プレビューの URL を作る。
 * @param slug スラッグ
 * @returns {string} preview.html の URL
 */
export function buildPreviewUrl(slug: string): string {
  return `${SOURCE_BASE_URL}design-md/${slug}/preview.html`;
}

/**
 * DESIGN.md の本文を取得する。
 * @param slug スラッグ
 * @returns {Promise<string>} DESIGN.md の本文
 */
export function fetchDesignMd(slug: string): Promise<string> {
  return fetchText(`${SOURCE_BASE_URL}design-md/${slug}/DESIGN.md`);
}
