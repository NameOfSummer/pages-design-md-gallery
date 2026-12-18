import { cn } from "@/lib/utils";

/** 切り替えの props */
type Props<T extends string> = {
  /** 支援技術向けの名前 */
  label: string;
  /** 選択肢 */
  options: ReadonlyArray<{ value: T; label: string }>;
  /** 選んでいる値 */
  value: T;
  /** 選び直したときに呼ぶ関数 */
  onValueChange: (value: T) => void;
};

/**
 * 1 つを選ぶ切り替え。凹の溝の中で、選んだものだけを凸にする。
 * @param props 切り替えの props
 * @returns {JSX.Element} 切り替え
 */
export function OptionGroup<T extends string>({
  label,
  options,
  value,
  onValueChange,
}: Props<T>) {
  return (
    <div
      role="group"
      aria-label={label}
      className="inline-flex flex-wrap gap-0.5 rounded-[18px] p-[3px] shadow-inset-sm"
    >
      {options.map((option) => {
        const isSelected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "inline-flex h-[30px] cursor-pointer items-center rounded-full border-none bg-transparent px-3 text-control transition-[box-shadow,color] duration-150 hover:text-ink",
              isSelected ? "text-ink shadow-raised-sm" : "text-sub",
            )}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
