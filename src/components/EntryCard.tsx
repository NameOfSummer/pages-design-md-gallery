import { type ReactNode } from "react";
import { buildPreviewUrl, type Entry } from "@/lib/gallery";

/** カードの props */
type Props = {
  /** 掲載デザイン */
  entry: Entry;
  /** プレビューを押したときに呼ぶ関数 */
  onOpen: (entry: Entry) => void;
  /** 操作ボタン */
  children: ReactNode;
};

/**
 * 一覧のカード。プレビューは画面に近づいたときだけ読み込み、4 分の 1 に縮めて見せる。
 * @param props カードの props
 * @returns {JSX.Element} カード
 */
export function EntryCard({ entry, onOpen, children }: Props) {
  return (
    <li className="flex flex-col overflow-hidden rounded-[30px] shadow-card">
      <div className="relative aspect-[16/10] overflow-hidden">
        <iframe
          src={buildPreviewUrl(entry.slug)}
          title={`${entry.name} のプレビュー`}
          loading="lazy"
          // 他サイトの HTML なので、スクリプトもこのページへの操作もすべて禁じる
          sandbox=""
          tabIndex={-1}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 size-[400%] origin-top-left scale-25 border-none bg-white"
        />
        <button
          type="button"
          aria-label={`${entry.name} のプレビューを拡大`}
          onClick={() => onOpen(entry)}
          className="absolute inset-0 cursor-zoom-in border-none bg-transparent focus-visible:-outline-offset-4"
        />
      </div>
      <div className="flex flex-1 flex-col gap-2 px-6 pt-4 pb-5">
        <div>
          <h2 className="text-section-title font-bold">{entry.name}</h2>
          <p className="text-caption text-sub">{entry.industry}</p>
        </div>
        <p className="text-control">{entry.font}</p>
        {entry.tags.length > 0 && (
          <p className="text-caption text-sub">{entry.tags.join(" ・ ")}</p>
        )}
        <div className="mt-auto pt-2">{children}</div>
      </div>
    </li>
  );
}
