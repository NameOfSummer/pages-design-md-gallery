/** 凸の pill のボタン（リンクにも使う）。ベタ塗りはせず影で押せることを示し、押下中は凹にする */
export const BUTTON_CLASS =
  "inline-flex min-h-[30px] cursor-pointer items-center justify-center gap-1.5 rounded-full border-none bg-bg px-4 py-1 text-control text-sub shadow-raised-sm transition-[box-shadow,color] duration-150 hover:text-ink active:shadow-inset-sm disabled:cursor-default disabled:text-faint disabled:shadow-none";

/** 文言のない丸いアイコンボタン（リンクにも使う）。BUTTON_CLASS に cn() で重ねる */
export const ROUND_CLASS = "size-[30px] flex-none p-0";
