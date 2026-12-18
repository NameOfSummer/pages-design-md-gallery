# CLAUDE.md

awesome-design-md-jp の DESIGN.md を検索・並べ替えできる、ブラウザだけで動くギャラリー。

- 言葉の正: `GLOSSARY.md`
- データの取り方とその理由: `docs/adr/0001-parse-source-gallery-at-runtime.md`
- デザインの正: `DESIGN.md`（ツール UI の項）

## 守ること

- 元ギャラリーの HTML は信用しない。`DOMParser` で読み、文字と検証済みのスラッグだけを取り出す。画面に HTML として埋め込まない。
- プレビューの iframe は `sandbox=""` のままにする（他サイトの HTML のため）。
- 一覧の iframe は 1 ページ 24 個（`PAGE_SIZE`）まで。「もっと見る」のように増え続ける形にしない。
- 元ギャラリーの HTML の構造が変わったら、`src/lib/gallery.ts` と `src/test/galleryHtml.ts` を一緒に直す。

## 規約

- 1 ファイルにつき 1 コンポーネントとし、ファイル名は export 名と同じにする。
- アイコンは Heroicons（`@heroicons/react/24/outline`）。お気に入りの ON だけ solid を使う。

## 共通ルールからの例外

- shadcn/ui は使っていない。モーダルは標準の `<dialog>` で足りるため（`components.json` は雛形のまま置いている）。
- 共通ルールの「外部へ送らない」は守るが、一覧とプレビューは kzhrknt.github.io から読み込む。プレビューの中では Google Fonts なども読み込まれる。
