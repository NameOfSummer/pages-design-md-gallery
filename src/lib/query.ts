import { normalizeForSearch, type Entry } from "./gallery";

/** 1 ページに出す件数。iframe の数を抑えるための上限でもある */
export const PAGE_SIZE = 24;

/** 検索語の最大文字数 */
export const MAX_SEARCH_LENGTH = 100;

/** 大分類の選択肢（値は元ギャラリーの data-category） */
export const CATEGORY_OPTIONS = [
  { value: "all", label: "すべて" },
  { value: "saas", label: "SaaS" },
  { value: "media", label: "Media" },
  { value: "consumer", label: "Consumer" },
  { value: "agency", label: "Agency" },
] as const;

/** 並び順の選択肢 */
export const SORT_OPTIONS = [
  { value: "newest", label: "新着順" },
  { value: "oldest", label: "古い順" },
  { value: "name", label: "名前順" },
] as const;

/** 大分類の絞り込み */
export type CategoryFilter = (typeof CATEGORY_OPTIONS)[number]["value"];

/** 並び順 */
export type SortOrder = (typeof SORT_OPTIONS)[number]["value"];

/** 一覧の条件。URL に残す */
export type GalleryQuery = {
  /** 検索欄の値 */
  search: string;
  /** 大分類の絞り込み */
  category: CategoryFilter;
  /** 並び順 */
  sort: SortOrder;
  /** お気に入りだけを出すか */
  isFavoritesOnly: boolean;
  /** ページ番号（1 から） */
  page: number;
};

/** 名前順の比較（漢字は読みのデータがないため五十音順にはならない） */
const nameCollator = new Intl.Collator("ja", { numeric: true });

/**
 * URL の検索文字列から一覧の条件を読む。不正な値は初期値にする。
 * @param urlSearch location.search の値
 * @returns {GalleryQuery} 一覧の条件
 */
export function parseQuery(urlSearch: string): GalleryQuery {
  const params = new URLSearchParams(urlSearch);
  const page = Number(params.get("page"));
  return {
    search: (params.get("q") ?? "").slice(0, MAX_SEARCH_LENGTH),
    category:
      CATEGORY_OPTIONS.find(({ value }) => value === params.get("category"))
        ?.value ?? "all",
    sort:
      SORT_OPTIONS.find(({ value }) => value === params.get("sort"))?.value ??
      "newest",
    isFavoritesOnly: params.get("fav") === "1",
    page: Number.isSafeInteger(page) && page > 0 ? page : 1,
  };
}

/**
 * 一覧の条件を URL の検索文字列にする。初期値の項目は省く。
 * @param query 一覧の条件
 * @returns {string} 先頭に ? の付いた文字列（すべて初期値なら空文字）
 */
export function formatQuery(query: GalleryQuery): string {
  const params = new URLSearchParams();
  if (query.search !== "") params.set("q", query.search);
  if (query.category !== "all") params.set("category", query.category);
  if (query.sort !== "newest") params.set("sort", query.sort);
  if (query.isFavoritesOnly) params.set("fav", "1");
  if (query.page > 1) params.set("page", String(query.page));
  return params.size === 0 ? "" : `?${params}`;
}

/**
 * 条件に合う掲載デザインを、指定の並び順で返す。検索語は空白で区切り、すべてを含むものに絞る。
 * @param entries 掲載デザインの一覧（古い順）
 * @param query 一覧の条件
 * @param favorites お気に入りのスラッグ
 * @returns {Entry[]} 条件に合う掲載デザイン（全ページ分）
 */
export function selectEntries(
  entries: readonly Entry[],
  query: Omit<GalleryQuery, "page">,
  favorites: ReadonlySet<string>,
): Entry[] {
  const words = normalizeForSearch(query.search).split(/\s+/).filter(Boolean);
  const selected = entries.filter(
    (entry) =>
      (query.category === "all" || entry.category === query.category) &&
      (!query.isFavoritesOnly || favorites.has(entry.slug)) &&
      words.every((word) => entry.searchText.includes(word)),
  );
  if (query.sort === "newest") selected.reverse();
  if (query.sort === "name") {
    selected.sort((a, b) => nameCollator.compare(a.name, b.name));
  }
  return selected;
}

/**
 * ページ送りに並べる番号を作る。最初・最後・今のページの前後だけを残し、飛ばしたところは null にする。
 * @param page 今のページ番号
 * @param pageCount 全ページ数
 * @returns {Array<number | null>} ページ番号の並び（null は省略の印）
 */
export function buildPageItems(
  page: number,
  pageCount: number,
): Array<number | null> {
  const items: Array<number | null> = [];
  let previous = 0;
  for (let number = 1; number <= pageCount; number += 1) {
    const isShown =
      number === 1 || number === pageCount || Math.abs(number - page) <= 1;
    if (!isShown) continue;
    if (number - previous > 1) items.push(null);
    items.push(number);
    previous = number;
  }
  return items;
}
