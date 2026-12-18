import { useCallback, useEffect, useState } from "react";
import { formatQuery, parseQuery, type GalleryQuery } from "@/lib/query";

/** useGalleryQuery の戻り値 */
type GalleryQueryState = {
  /** 一覧の条件 */
  query: GalleryQuery;
  /** 条件の一部を変える。ページ番号を渡さなければ 1 ページ目に戻す */
  updateQuery: (patch: Partial<GalleryQuery>) => void;
};

/**
 * 一覧の条件を URL と同期して管理する。ブラウザの戻る・進むにも追従する。
 * @returns {GalleryQueryState} 一覧の条件と、変える関数
 */
export function useGalleryQuery(): GalleryQueryState {
  const [query, setQuery] = useState(() => parseQuery(window.location.search));

  useEffect(() => {
    const handlePopState = (): void =>
      setQuery(parseQuery(window.location.search));
    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, []);

  const updateQuery = useCallback((patch: Partial<GalleryQuery>) => {
    const next = {
      ...parseQuery(window.location.search),
      page: 1,
      ...patch,
    };
    const url = `${window.location.pathname}${formatQuery(next)}`;
    // 入力の途中が履歴に並ばないように、検索語の変更は履歴を増やさない
    if (patch.search === undefined) window.history.pushState(null, "", url);
    else window.history.replaceState(null, "", url);
    setQuery(next);
  }, []);

  return { query, updateQuery };
}
