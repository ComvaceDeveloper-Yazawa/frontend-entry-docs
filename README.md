# フロントエンドエントリーコース資料

Comvaceのフロントエンドエントリーコースについての資料です。VitePressで作っています。

## 見る

```sh
npm install
npm run docs:dev      # http://localhost:5173
```

## 構成

```
docs/
  index.md        はじめに（資料と元データの説明）
  purpose.md      教育の目的
  curriculum.md   カリキュラムまとめ
  issues.md       問題点（事実まとめ）
  .vitepress/config.mts
source/           オンクラスから書き出した記事本文（行番号の参照先）
  images/         本文中の画像（[画像 N] の N が3桁のファイル名）
```

ページを追加したら、`docs/.vitepress/config.mts` の `sidebar` にも追加してください。

## 注意

社内向けの情報（Figma、課題リポジトリ、Discord）を含むので、公開しないでください。
