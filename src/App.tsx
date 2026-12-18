import { useCallback, useMemo, useRef, useState } from "react";
import { EntryActions } from "@/components/EntryActions";
import { EntryCard } from "@/components/EntryCard";
import { OptionGroup } from "@/components/OptionGroup";
import { Pager } from "@/components/Pager";
import { PreviewModal } from "@/components/PreviewModal";
import { SearchBox } from "@/components/SearchBox";
import { useFavorites } from "@/hooks/useFavorites";
import { useGallery } from "@/hooks/useGallery";
import { useGalleryQuery } from "@/hooks/useGalleryQuery";
import { BUTTON_CLASS } from "@/lib/buttonClass";
import {
  SOURCE_GALLERY_URL,
  SOURCE_REPOSITORY_URL,
  type Entry,
} from "@/lib/gallery";
import {
  CATEGORY_OPTIONS,
  PAGE_SIZE,
  selectEntries,
  SORT_OPTIONS,
} from "@/lib/query";
import { cn } from "@/lib/utils";

/** 読み込めなかった理由ごとの説明 */
const ERROR_MESSAGES = {
  network:
    "元のギャラリーを取得できませんでした。通信の状態を確かめて、もう一度お試しください。",
  structure:
    "元のギャラリーの形式が変わったため、一覧を読み取れませんでした。元のギャラリーを直接ご覧ください。",
} as const;

/** 読み込み前の一覧。再描画のたびに参照が変わらないように定数にする */
const NO_ENTRIES: readonly Entry[] = [];

/**
 * アプリ全体のルートコンポーネント。
 * @returns {JSX.Element} アプリのルート要素
 */
export function App() {
  const { gallery, retry } = useGallery();
  const { query, updateQuery } = useGalleryQuery();
  const { favorites, toggleFavorite, hasSaveFailed } = useFavorites();
  const [openedEntry, setOpenedEntry] = useState<Entry | null>(null);
  const resultsRef = useRef<HTMLParagraphElement>(null);
  const handleSearch = useCallback(
    (search: string) => updateQuery({ search }),
    [updateQuery],
  );

  const entries = gallery.status === "ready" ? gallery.entries : NO_ENTRIES;
  const selected = useMemo(
    () => selectEntries(entries, query, favorites),
    [entries, query, favorites],
  );
  const pageCount = Math.max(1, Math.ceil(selected.length / PAGE_SIZE));
  // URL のページ番号が範囲を超えていたら、最後のページを出す
  const page = Math.min(query.page, pageCount);
  const shown = selected.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const renderActions = (entry: Entry) => (
    <EntryActions
      entry={entry}
      isFavorite={favorites.has(entry.slug)}
      onToggleFavorite={toggleFavorite}
    />
  );

  return (
    <div className="mx-auto flex min-h-full max-w-[1600px] flex-col gap-6 px-6 py-6">
      <header>
        <h1 className="font-heading text-app-title font-bold">
          DESIGN.md Gallery
        </h1>
        <p className="text-caption text-sub">
          <a href={SOURCE_REPOSITORY_URL} className="underline">
            awesome-design-md-jp
          </a>{" "}
          の DESIGN.md を検索・並べ替えできる非公式のページです。
        </p>
      </header>

      <main className="flex flex-1 flex-col gap-6">
        <div className="flex flex-col gap-4">
          <SearchBox value={query.search} onSearch={handleSearch} />
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <OptionGroup
              label="大分類"
              options={CATEGORY_OPTIONS}
              value={query.category}
              onValueChange={(category) => updateQuery({ category })}
            />
            <OptionGroup
              label="並び順"
              options={SORT_OPTIONS}
              value={query.sort}
              onValueChange={(sort) => updateQuery({ sort })}
            />
            <button
              type="button"
              aria-pressed={query.isFavoritesOnly}
              onClick={() =>
                updateQuery({ isFavoritesOnly: !query.isFavoritesOnly })
              }
              className={cn(
                BUTTON_CLASS,
                query.isFavoritesOnly &&
                  "text-ink shadow-inset-sm hover:text-ink",
              )}
            >
              {query.isFavoritesOnly ? "★" : "☆"} お気に入りだけ
            </button>
          </div>
          {hasSaveFailed && (
            <p role="alert" className="text-caption text-error">
              お気に入りを保存できません。このページを閉じると消えます。
            </p>
          )}
        </div>

        {gallery.status === "loading" && (
          <p role="status" className="py-16 text-center text-sub">
            読み込み中…
          </p>
        )}

        {gallery.status === "error" && (
          <div
            role="alert"
            className="flex flex-col items-center gap-4 py-16 text-center"
          >
            <p>{ERROR_MESSAGES[gallery.reason]}</p>
            <div className="flex flex-wrap justify-center gap-4">
              <button type="button" onClick={retry} className={BUTTON_CLASS}>
                もう一度読み込む
              </button>
              <a href={SOURCE_GALLERY_URL} className={BUTTON_CLASS}>
                元のギャラリーを開く
              </a>
            </div>
          </div>
        )}

        {gallery.status === "ready" && (
          <>
            <p
              ref={resultsRef}
              role="status"
              tabIndex={-1}
              className="scroll-mt-6 text-control text-sub"
            >
              {selected.length === 0
                ? "条件に合うデザインはありません。"
                : `${selected.length} 件中 ${(page - 1) * PAGE_SIZE + 1}〜${(page - 1) * PAGE_SIZE + shown.length} 件`}
            </p>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(320px,100%),1fr))] gap-7">
              {shown.map((entry) => (
                <EntryCard
                  key={entry.slug}
                  entry={entry}
                  onOpen={setOpenedEntry}
                >
                  {renderActions(entry)}
                </EntryCard>
              ))}
            </ul>
            {pageCount > 1 && (
              <Pager
                page={page}
                pageCount={pageCount}
                onPageChange={(nextPage) => {
                  updateQuery({ page: nextPage });
                  // 一覧の先頭へ戻す。フォーカスも移し、キーボードでも先頭から続けられるようにする
                  resultsRef.current?.focus();
                }}
              />
            )}
          </>
        )}
      </main>

      <footer className="text-caption text-sub">
        <p>
          掲載内容は各社の公式資料ではありません。サービス名・商標は各社に帰属します。
        </p>
        <p>
          データ:{" "}
          <a href={SOURCE_REPOSITORY_URL} className="underline">
            kzhrknt/awesome-design-md-jp
          </a>
          （MIT License）
        </p>
      </footer>

      {openedEntry && (
        <PreviewModal
          key={openedEntry.slug}
          entry={openedEntry}
          onClose={() => setOpenedEntry(null)}
        >
          {renderActions(openedEntry)}
        </PreviewModal>
      )}
    </div>
  );
}
