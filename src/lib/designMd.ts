import { fetchDesignMd } from "./gallery";

/**
 * DESIGN.md の本文をクリップボードにコピーする。
 * Safari は取得を待ったあとの書き込みを拒むため、押した直後に Promise のまま渡す。
 * @param slug スラッグ
 * @returns {Promise<void>} コピーが終わると解決する
 */
export async function copyDesignMd(slug: string): Promise<void> {
  await navigator.clipboard.write([
    new ClipboardItem({
      "text/plain": fetchDesignMd(slug).then(
        (text) => new Blob([text], { type: "text/plain" }),
      ),
    }),
  ]);
}

/**
 * DESIGN.md を DESIGN_<スラッグ>.md としてダウンロードする。
 * 別オリジンへのリンクでは download 属性のファイル名が効かないため、取得してから保存する。
 * @param slug スラッグ
 * @returns {Promise<void>} 保存を始めると解決する
 */
export async function downloadDesignMd(slug: string): Promise<void> {
  const text = await fetchDesignMd(slug);
  const url = URL.createObjectURL(new Blob([text], { type: "text/markdown" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `DESIGN_${slug}.md`;
  link.click();
  // click の直後に破棄すると保存に失敗するブラウザがあるため、次のタスクまで待つ
  setTimeout(() => URL.revokeObjectURL(url), 0);
}
