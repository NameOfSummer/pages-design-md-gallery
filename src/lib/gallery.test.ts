import { describe, expect, it } from "vitest";
import { buildGalleryHtml } from "@/test/galleryHtml";
import { parseGallery } from "./gallery";

describe("parseGallery", () => {
  it("カードの情報を HTML の並びのまま取り出す", () => {
    const entries = parseGallery(
      buildGalleryHtml([
        {
          slug: "muji",
          name: "MUJI",
          industry: "Food &amp; Beverage",
          tagsHtml:
            '<tag class="tag">lh:1.6</tag><tag class="tag">kinari</tag>',
        },
        {
          slug: "showa-sangyo",
          name: "昭和産業 （SHOWA SANGYO）",
          category: "saas",
          tagsHtml: '<span class="tag">palt 0件</span>',
        },
      ]),
    );
    expect(entries.map(({ slug }) => slug)).toEqual(["muji", "showa-sangyo"]);
    expect(entries[0]).toMatchObject({
      name: "MUJI",
      category: "consumer",
      industry: "Food & Beverage",
      font: "Noto Sans JP",
      tags: ["lh:1.6", "kinari"],
    });
    expect(entries[1]).toMatchObject({ category: "saas", tags: ["palt 0件"] });
  });

  it("スラッグが不正なカード・名前のないカード・重複を除く", () => {
    const entries = parseGallery(
      buildGalleryHtml([
        { slug: "..", name: "不正" },
        { slug: "a?b", name: "不正" },
        { slug: "empty", name: "" },
        { slug: "ok", name: "OK" },
        { slug: "ok", name: "OK" },
      ]),
    );
    expect(entries.map(({ slug }) => slug)).toEqual(["ok"]);
  });

  it("構造の違う HTML からは何も取り出さない", () => {
    expect(parseGallery("<p>メンテナンス中</p>")).toEqual([]);
  });
});
