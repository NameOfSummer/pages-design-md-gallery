# DESIGN.md Gallery

[awesome-design-md-jp](https://github.com/kzhrknt/awesome-design-md-jp) に載っている DESIGN.md を、検索・並べ替えしながら探せる非公式のページです。

## できること

- キーワードで検索する（名前・業種・フォント・タグ・フォルダ名）
- 大分類（SaaS / Media / Consumer / Agency）で絞り込む
- 新着順・古い順・名前順に並べ替える
- プレビューを一覧で見る。押すと拡大し、別タブでも開ける
- DESIGN.md をコピーする、または `DESIGN_<フォルダ名>.md` としてダウンロードする
- お気に入りを付け、それだけを表示する
- 検索や並べ替えの条件を URL に残し、あとで同じ結果を開く

## 導入方法

インストールは不要です。ブラウザで次の URL を開きます。

https://nameofsummer.github.io/pages-design-md-gallery/

### 手元で動かす

Node.js 26 以上が必要です。

```bash
npm ci
npm run dev
```

表示された URL をブラウザで開きます。

## 使い方

- 検索語を空白で区切ると、すべてを含むものに絞り込みます（例: `大学 Noto`）。大文字・小文字と全角・半角は区別しません。
- DESIGN.md の本文は検索できません。
- 新着順は、元のギャラリーの掲載順を逆にしたものです。実際の追加順とわずかに前後することがあります。
- 名前順では、漢字は五十音順になりません（読みがなの情報がないため）。

## データの扱い

- 一覧・プレビュー・DESIGN.md は、開くたびに元のギャラリー（kzhrknt.github.io）から読み込みます。元のギャラリーの形式が変わると、表示できなくなることがあります。
- お気に入りはブラウザ（localStorage）にだけ保存します。ほかの端末とは共有されません。

## 権利について

掲載内容は各社の公式資料ではありません。サービス名・商標は各社に帰属します。データの出どころの awesome-design-md-jp は MIT License で公開されています。

## 開発

開発の規約は [CLAUDE.md](CLAUDE.md)、言葉の定義は [GLOSSARY.md](GLOSSARY.md)、デザインの決まりは [DESIGN.md](DESIGN.md) にまとめています。
