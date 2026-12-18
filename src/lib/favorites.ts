import { isSlug } from "./gallery";

/** お気に入りの保存キー */
export const FAVORITES_STORAGE_KEY = "design-md-gallery:favorites:v1";

/** 読み込むお気に入りの上限。壊れたデータで重くならないようにする */
const MAX_FAVORITES = 10_000;

/**
 * お気に入りを読み込む。なければ・壊れていれば・localStorage が使えなければ空にする。
 * @returns {Set<string>} お気に入りのスラッグ
 */
export function loadFavorites(): Set<string> {
  try {
    const value: unknown = JSON.parse(
      window.localStorage.getItem(FAVORITES_STORAGE_KEY) ?? "[]",
    );
    if (!Array.isArray(value)) return new Set();
    return new Set(value.filter(isSlug).slice(0, MAX_FAVORITES));
  } catch {
    return new Set();
  }
}

/**
 * お気に入りを保存する。
 * @param favorites お気に入りのスラッグ
 * @returns {boolean} 保存できたら true
 */
export function saveFavorites(favorites: ReadonlySet<string>): boolean {
  try {
    window.localStorage.setItem(
      FAVORITES_STORAGE_KEY,
      JSON.stringify([...favorites]),
    );
    return true;
  } catch {
    return false;
  }
}
