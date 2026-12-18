import { useEffect, useState } from "react";
import {
  ArrowDownTrayIcon,
  ArrowTopRightOnSquareIcon,
  ClipboardDocumentIcon,
  StarIcon,
} from "@heroicons/react/24/outline";
import { StarIcon as StarSolidIcon } from "@heroicons/react/24/solid";
import { BUTTON_CLASS, ROUND_CLASS } from "@/lib/buttonClass";
import { copyDesignMd, downloadDesignMd } from "@/lib/designMd";
import { buildPreviewUrl, type Entry } from "@/lib/gallery";
import { cn } from "@/lib/utils";

/** 結果の文言を消すまでの時間（ミリ秒） */
const MESSAGE_DURATION_MS = 2500;

/** 操作ボタンの props */
type Props = {
  /** 対象の掲載デザイン */
  entry: Entry;
  /** お気に入りか */
  isFavorite: boolean;
  /** お気に入りを付け外しする関数 */
  onToggleFavorite: (slug: string) => void;
};

/**
 * 掲載デザイン 1 件への操作（お気に入り・コピー・ダウンロード・別タブ）。
 * @param props 操作ボタンの props
 * @returns {JSX.Element} 操作ボタンの並び
 */
export function EntryActions({ entry, isFavorite, onToggleFavorite }: Props) {
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (message === "") return;
    const timer = setTimeout(() => setMessage(""), MESSAGE_DURATION_MS);
    return () => clearTimeout(timer);
  }, [message]);

  const run = async (
    action: (slug: string) => Promise<void>,
    doneMessage: string,
    failedMessage: string,
  ): Promise<void> => {
    setIsBusy(true);
    setMessage("");
    try {
      await action(entry.slug);
      setMessage(doneMessage);
    } catch {
      setMessage(failedMessage);
    } finally {
      setIsBusy(false);
    }
  };

  const roundClass = cn(BUTTON_CLASS, ROUND_CLASS);
  const FavoriteIcon = isFavorite ? StarSolidIcon : StarIcon;
  return (
    <div className="flex flex-wrap items-center gap-2.5">
      <button
        type="button"
        aria-label={`${entry.name} をお気に入りに入れる`}
        aria-pressed={isFavorite}
        title={isFavorite ? "お気に入りから外す" : "お気に入りに入れる"}
        onClick={() => onToggleFavorite(entry.slug)}
        className={cn(roundClass, isFavorite && "text-on hover:text-on")}
      >
        <FavoriteIcon aria-hidden="true" className="size-4" />
      </button>
      <button
        type="button"
        aria-label={`${entry.name} の DESIGN.md をコピー`}
        title="DESIGN.md をコピー"
        disabled={isBusy}
        onClick={() =>
          run(copyDesignMd, "コピーしました", "コピーできませんでした")
        }
        className={roundClass}
      >
        <ClipboardDocumentIcon aria-hidden="true" className="size-4" />
      </button>
      <button
        type="button"
        aria-label={`${entry.name} の DESIGN.md をダウンロード`}
        title="DESIGN.md をダウンロード"
        disabled={isBusy}
        onClick={() =>
          run(
            downloadDesignMd,
            "ダウンロードしました",
            "ダウンロードできませんでした",
          )
        }
        className={roundClass}
      >
        <ArrowDownTrayIcon aria-hidden="true" className="size-4" />
      </button>
      <a
        href={buildPreviewUrl(entry.slug)}
        target="_blank"
        rel="noreferrer"
        aria-label={`${entry.name} のプレビューを別タブで開く`}
        title="プレビューを別タブで開く"
        className={roundClass}
      >
        <ArrowTopRightOnSquareIcon aria-hidden="true" className="size-4" />
      </a>
      <span role="status" className="text-caption text-sub">
        {message}
      </span>
    </div>
  );
}
