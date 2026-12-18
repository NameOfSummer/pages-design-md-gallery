import { beforeEach, describe, expect, it } from "vitest";
import {
  FAVORITES_STORAGE_KEY,
  loadFavorites,
  saveFavorites,
} from "./favorites";

describe("favorites", () => {
  beforeEach(() => localStorage.clear());

  it("保存したものを読み込める", () => {
    expect(saveFavorites(new Set(["muji", "abema"]))).toBe(true);
    expect([...loadFavorites()]).toEqual(["muji", "abema"]);
  });

  it.each(["{", '{"a":1}', "null", '[1,null,"../x"]'])(
    "壊れた保存データ %s は無視する",
    (raw) => {
      localStorage.setItem(FAVORITES_STORAGE_KEY, raw);
      expect(loadFavorites().size).toBe(0);
    },
  );
});
