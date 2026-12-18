import { useState } from "react";
import { loadFavorites, saveFavorites } from "@/lib/favorites";

/** useFavorites の戻り値 */
type FavoritesState = {
  /** お気に入りのスラッグ */
  favorites: ReadonlySet<string>;
  /** お気に入りを付け外しする */
  toggleFavorite: (slug: string) => void;
  /** 保存に失敗したか */
  hasSaveFailed: boolean;
};

/**
 * お気に入りを端末内に保存しながら管理する。保存できない環境でも、開いているあいだは使える。
 * @returns {FavoritesState} お気に入りと、付け外しする関数
 */
export function useFavorites(): FavoritesState {
  const [favorites, setFavorites] =
    useState<ReadonlySet<string>>(loadFavorites);
  const [hasSaveFailed, setHasSaveFailed] = useState(false);

  const toggleFavorite = (slug: string): void => {
    // 別のタブで付けたお気に入りを上書きで消さないように、保存済みの内容を読み直してから変える
    const next = new Set(hasSaveFailed ? favorites : loadFavorites());
    if (favorites.has(slug)) next.delete(slug);
    else next.add(slug);
    if (!saveFavorites(next)) setHasSaveFailed(true);
    setFavorites(next);
  };

  return { favorites, toggleFavorite, hasSaveFailed };
}
