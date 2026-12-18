import { useEffect, useState } from "react";
import { MagnifyingGlassIcon, XMarkIcon } from "@heroicons/react/24/outline";
import { MAX_SEARCH_LENGTH } from "@/lib/query";

/** 入力が止まってから検索するまでの時間（ミリ秒）。1 文字ごとに iframe を読み直さないようにする */
const SEARCH_DELAY_MS = 250;

/** 検索欄の props */
type Props = {
  /** 検索に使っている値 */
  value: string;
  /** 検索語が決まったときに呼ぶ関数（参照を変えないこと） */
  onSearch: (value: string) => void;
};

/**
 * 検索欄。入力が少し止まったら検索する。
 * @param props 検索欄の props
 * @returns {JSX.Element} 検索欄
 */
export function SearchBox({ value, onSearch }: Props) {
  /** まだ検索に使っていない入力（なければ null） */
  const [draft, setDraft] = useState<string | null>(null);

  useEffect(() => {
    if (draft === null) return;
    const timer = setTimeout(() => {
      onSearch(draft);
      setDraft(null);
    }, SEARCH_DELAY_MS);
    return () => clearTimeout(timer);
  }, [draft, onSearch]);

  const text = draft ?? value;
  return (
    <div className="flex h-10 w-full items-center gap-2 rounded-full px-4 shadow-inset focus-within:shadow-inset-focus">
      <MagnifyingGlassIcon
        aria-hidden="true"
        className="size-4 flex-none text-faint"
      />
      <input
        type="text"
        role="searchbox"
        aria-label="キーワード検索"
        placeholder="名前・業種・フォント・タグで検索（空白区切りで絞り込み）"
        maxLength={MAX_SEARCH_LENGTH}
        value={text}
        onChange={(event) => setDraft(event.target.value)}
        // フォーカスは受け皿の光る枠で示す
        className="min-w-0 flex-1 border-none bg-transparent text-body focus-visible:outline-none"
      />
      {text !== "" && (
        <button
          type="button"
          aria-label="検索語を消す"
          title="検索語を消す"
          onClick={() => {
            setDraft(null);
            onSearch("");
          }}
          className="inline-flex size-6 flex-none cursor-pointer items-center justify-center rounded-full text-sub hover:text-ink"
        >
          <XMarkIcon aria-hidden="true" className="size-4" />
        </button>
      )}
    </div>
  );
}
