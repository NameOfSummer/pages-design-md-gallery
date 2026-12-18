import { useEffect, useRef, type ReactNode } from "react";
import { XMarkIcon } from "@heroicons/react/24/outline";
import { BUTTON_CLASS, ROUND_CLASS } from "@/lib/buttonClass";
import { buildPreviewUrl, type Entry } from "@/lib/gallery";
import { cn } from "@/lib/utils";

/** モーダルの props */
type Props = {
  /** 表示する掲載デザイン */
  entry: Entry;
  /** 閉じたあとに呼ぶ関数 */
  onClose: () => void;
  /** 操作ボタン */
  children: ReactNode;
};

/**
 * プレビューを拡大して見せるモーダル。Esc・背景のクリック・× ボタンで閉じる。
 * @param props モーダルの props
 * @returns {JSX.Element} モーダル
 */
export function PreviewModal({ entry, onClose, children }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  // 先に close() を呼ぶと、ブラウザが元のボタンへフォーカスを戻す
  const close = (): void => dialogRef.current?.close();
  return (
    <dialog
      ref={dialogRef}
      aria-label={`${entry.name} のプレビュー`}
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
      className="m-auto h-[92dvh] max-h-none w-[min(1280px,94vw)] max-w-none overflow-hidden rounded-[30px] border-none bg-bg p-0 text-ink backdrop:bg-black/75"
    >
      <div className="flex h-full flex-col">
        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 px-6 py-3">
          <h2 className="mr-auto text-section-title font-bold">{entry.name}</h2>
          {children}
          <button
            type="button"
            aria-label="閉じる"
            title="閉じる"
            onClick={close}
            className={cn(BUTTON_CLASS, ROUND_CLASS)}
          >
            <XMarkIcon aria-hidden="true" className="size-4" />
          </button>
        </div>
        <iframe
          src={buildPreviewUrl(entry.slug)}
          title={`${entry.name} のプレビュー（拡大）`}
          sandbox=""
          className="min-h-0 w-full flex-1 border-none bg-white"
        />
      </div>
    </dialog>
  );
}
