/** テスト用のカードの内容 */
type CardFixture = {
  /** スラッグ */
  slug: string;
  /** 名前（HTML として埋め込む） */
  name: string;
  /** 大分類 */
  category?: string;
  /** 業種 */
  industry?: string;
  /** フォント */
  font?: string;
  /** タグ部分の HTML */
  tagsHtml?: string;
};

/**
 * 元ギャラリーと同じ構造の HTML を作る（2026-12-19 の gallery.html に合わせた）。
 * @param cards カードの内容（古い順）
 * @returns {string} HTML
 */
export function buildGalleryHtml(cards: readonly CardFixture[]): string {
  const body = cards.map(
    ({
      slug,
      name,
      category = "consumer",
      industry = "Retail",
      font = "Noto Sans JP",
      tagsHtml = "",
    }) => `
  <div class="card" data-category="${category}">
    <div class="card-preview" onclick="openModal('x', 'design-md/${slug}/preview.html')">
      <iframe src="design-md/${slug}/preview.html" loading="lazy"></iframe>
      <div class="card-preview-overlay"><span>Preview</span></div>
    </div>
    <div class="card-info">
      <div><div class="card-name">${name}</div><div class="card-category">${industry}</div></div>
      <div class="card-meta">
        <div class="card-font">${font}</div>
        <div class="card-tags">${tagsHtml}</div>
      </div>
    </div>
  </div>`,
  );
  return `<!DOCTYPE html><html><body><div class="grid" id="grid">${body.join("")}</div></body></html>`;
}
