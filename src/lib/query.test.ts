import { describe, expect, it } from "vitest";
import { buildGalleryHtml } from "@/test/galleryHtml";
import { parseGallery } from "./gallery";
import {
  buildPageItems,
  formatQuery,
  parseQuery,
  selectEntries,
  type GalleryQuery,
} from "./query";

/** テスト用の掲載デザイン（古い順） */
const ENTRIES = parseGallery(
  buildGalleryHtml([
    { slug: "muji", name: "MUJI", font: "Noto Sans JP" },
    { slug: "abema", name: "ABEMA", category: "media", font: "Roboto" },
    { slug: "meiji-u", name: "明治大学 （Meiji University）", font: "Roboto" },
  ]),
);

/**
 * 条件に合うスラッグを返す。
 * @param patch 初期値から変える条件
 * @param favorites お気に入りのスラッグ
 * @returns {string[]} スラッグの並び
 */
function select(patch: Partial<GalleryQuery>, favorites: string[] = []) {
  return selectEntries(
    ENTRIES,
    { ...parseQuery(""), ...patch },
    new Set(favorites),
  ).map(({ slug }) => slug);
}

describe("selectEntries", () => {
  it("並び順を切り替える", () => {
    expect(select({})).toEqual(["meiji-u", "abema", "muji"]);
    expect(select({ sort: "oldest" })).toEqual(["muji", "abema", "meiji-u"]);
    expect(select({ sort: "name" }).slice(0, 2)).toEqual(["abema", "muji"]);
  });

  it("全角・半角と大文字・小文字を区別せず、すべての語を含むものに絞る", () => {
    expect(select({ search: "ｍｕｊｉ" })).toEqual(["muji"]);
    expect(select({ search: "　大学　ROBOTO " })).toEqual(["meiji-u"]);
    expect(select({ search: "muji roboto" })).toEqual([]);
  });

  it("大分類とお気に入りで絞り込む", () => {
    expect(select({ category: "media" })).toEqual(["abema"]);
    expect(select({ isFavoritesOnly: true }, ["muji", "gone"])).toEqual([
      "muji",
    ]);
  });
});

describe("parseQuery / formatQuery", () => {
  it("URL に書き出した条件を元に戻せる", () => {
    const query: GalleryQuery = {
      search: "大学 & Noto+",
      category: "media",
      sort: "name",
      isFavoritesOnly: true,
      page: 3,
    };
    expect(parseQuery(formatQuery(query))).toEqual(query);
  });

  it("初期値は URL に出さず、不正な値は初期値にする", () => {
    expect(formatQuery(parseQuery(""))).toBe("");
    expect(parseQuery("?category=x&sort=x&fav=x&page=-1")).toEqual(
      parseQuery(""),
    );
    expect(parseQuery("?page=1.5").page).toBe(1);
  });
});

describe("buildPageItems", () => {
  it("離れたページを省略する", () => {
    expect(buildPageItems(1, 1)).toEqual([1]);
    expect(buildPageItems(2, 3)).toEqual([1, 2, 3]);
    expect(buildPageItems(10, 31)).toEqual([1, null, 9, 10, 11, null, 31]);
  });
});
