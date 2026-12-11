# map-demo

MapConductor Studio から書き出した MapConductor のサンプルです。`src/App.tsx` の中身は Studio で書いたコードそのままで、まわりのファイルはそれを動かすためのプロジェクト一式です。

サンプル「はじめの地図」から書き出しました。

## MapConductor とは

MapConductor は、たくさんの地図エンジンの上にかぶせた 1 つの地図 API です。同じコードが MapLibre、Google Maps、Mapbox、HERE、ArcGIS、TomTom、MapTiler などの上で地図を描きます。プロバイダの変更は依存関係の差し替えであって、書き直しではありません。

Web（React）、Android（Jetpack Compose）、iOS（SwiftUI）の 3 つにあり、考え方は同じ、名前もほとんど同じです。地図はどこでも 3 つの部品でできています — state と、カメラと、state を渡すビューです。

## 必要なもの

- Node.js 20 以上（npm 同梱）。
- ブラウザ。最近のものなら何でも構いません。

## インストールと実行

1. 依存パッケージを入れます。

   ```sh
   npm install
   ```

2. 開発サーバーを起動し、表示された URL（http://localhost:5173）を開きます。

   ```sh
   npm run dev
   ```

3. 配布用にビルドします。出力は `dist/` に入ります。

   ```sh
   npm run build
   ```

## 中身

```
.github/workflows/deploy.yml
.gitignore
README.md
docs/app/App.js
docs/index.css
docs/index.html
docs/kit/…
docs/main.js
index.html
mapconductor-studio.json
package.json
src/App.tsx
src/index.css
src/main.tsx
tsconfig.json
vite.config.ts
```

`src/App.tsx` が Studio で書いたコードです。ほかはふつうのプロジェクト設定なので、好きに書き換えて構いません。

`mapconductor-studio.json` は、このプロジェクトを MapConductor Studio でもう一度開くためのファイルです。フォルダを zip にして Studio の「インポート」から読み込めます。プロジェクトをコピーするときは、このファイルも一緒にコピーしてください。

サンプルが最初に使うデザインは公開の OpenStreetMap スタイルなので、API キーなしで地図が出ます。公開するときは自前のタイルか、キーを持っているプロバイダにデザインを向け直し、そのプロバイダの利用条件を確認してください。

## 地図を公開する

- **git を使わない GitHub Pages**: `docs/` はこの地図をビルド済みにしたもので、React、MapConductor、`src/` のコードが入っています。github.com でリポジトリを作り、「uploading an existing file」からこのフォルダの中身をドロップしてコミットします。あとは Settings → Pages で「Deploy from a branch」、`main`、`/docs` を選ぶだけです。`docs/` は書き出した時点のものなので、`src/` を変えたら Studio からもう一度書き出し、新しい `docs/` をアップロードしてください。Cesium を使う地図では、Cesium は jsDelivr から読み込まれます。
- **GitHub Pages**: このフォルダを GitHub のリポジトリに push し、Settings → Pages で Source を「GitHub Actions」にします。以後 `main` に push するたびに `.github/workflows/deploy.yml` が動き、サイトをビルドして公開します。

公開した地図は誰でも見られ、タイルの読み込みもそこから行われます。公開する前に、上のタイルについての注意を読んでください。

## 地図エンジンを変える

`package.json` の `@mapconductor/react-for-maplibre` を `@mapconductor/react-for-googlemaps`、`-mapbox`、`-here`、`-arcgis`、`-tomtom`、`-maptiler` … に差し替え、import も合わせます。`MapLibre*` という名前が新しいプロバイダの接頭辞に変わるだけで、state・カメラ・マーカーといった残りはそのままです。

## リンク

- [MapConductor — ドキュメントとセットアップ手順](https://mapconductor.com/ja/)
- [MapConductor Studio — このプロジェクトの出どころ](https://studio.mapconductor.com/)
- [React SDK 本体と、その README](https://github.com/MapConductor/react-sdk)
