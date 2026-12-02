# zenn-sims

Zenn の記事に埋め込むインタラクティブなシミュレーター置き場です。

- 一覧ページ: https://tetramiyazaki.github.io/zenn-sims/
- 各シミュレーターは `<記事>/<名前>/index.html` の 1 ファイルで完結しています（外部ライブラリなし）。

## 仕組み

Zenn は任意の iframe を埋め込めないため、Zenn が対応している StackBlitz を経由します。
StackBlitz は公開 GitHub リポジトリのフォルダをそのまま開けるので、このリポジトリに push するだけで埋め込み URL が有効になります。

```
@[stackblitz](https://stackblitz.com/github/TetraMiyazaki/zenn-sims/tree/main/<記事>/<名前>?embed=1&file=index.html&view=preview&hideExplorer=1&hideNavigation=1)
```

- 記事上では「Run」ボタンを押すと動き出します（Zenn がクリックで読み込む設定を強制するため）。
- 同じものは GitHub Pages（`https://tetramiyazaki.github.io/zenn-sims/<記事>/<名前>/`）でも単体で開けます。

## シミュレーターを追加する

1. `_template/` を `<記事>/<名前>/` にコピーして `index.html` を書く（`<title>` が一覧に出ます）
2. `main` に push する
3. `node scripts/build.mjs --list` で埋め込み行を表示し、記事に貼る（一覧ページの「コピー」ボタンでも可）

## ローカルで確認

```sh
node scripts/build.mjs && npx serve _site
```
