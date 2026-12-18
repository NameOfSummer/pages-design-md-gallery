import { ChevronLeftIcon, ChevronRightIcon } from "@heroicons/react/24/outline";
import { BUTTON_CLASS, ROUND_CLASS } from "@/lib/buttonClass";
import { buildPageItems } from "@/lib/query";
import { cn } from "@/lib/utils";

/** ページ送りの props */
type Props = {
  /** 今のページ番号 */
  page: number;
  /** 全ページ数 */
  pageCount: number;
  /** ページを選んだときに呼ぶ関数 */
  onPageChange: (page: number) => void;
};

/**
 * ページ送り。
 * @param props ページ送りの props
 * @returns {JSX.Element} ページ送り
 */
export function Pager({ page, pageCount, onPageChange }: Props) {
  const roundClass = cn(BUTTON_CLASS, ROUND_CLASS);
  return (
    <nav
      aria-label="ページ送り"
      className="flex flex-wrap items-center justify-center gap-2.5"
    >
      <button
        type="button"
        aria-label="前のページ"
        disabled={page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={roundClass}
      >
        <ChevronLeftIcon aria-hidden="true" className="size-4" />
      </button>
      {buildPageItems(page, pageCount).map((item, index) =>
        item === null ? (
          // 省略の印は最大 2 つで位置が決まっているため、index を key にしてよい
          <span key={`gap-${index}`} aria-hidden="true" className="text-sub">
            …
          </span>
        ) : (
          <button
            key={item}
            type="button"
            aria-label={`${item} ページ`}
            aria-current={item === page ? "page" : undefined}
            onClick={() => onPageChange(item)}
            className={cn(
              roundClass,
              item === page && "text-ink shadow-inset-sm",
            )}
          >
            {item}
          </button>
        ),
      )}
      <button
        type="button"
        aria-label="次のページ"
        disabled={page >= pageCount}
        onClick={() => onPageChange(page + 1)}
        className={roundClass}
      >
        <ChevronRightIcon aria-hidden="true" className="size-4" />
      </button>
    </nav>
  );
}
