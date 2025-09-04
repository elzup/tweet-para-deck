# Tweet Para Deck

X(Twitter) の公式埋め込みウィジェットを使って、指定アカウントのタイムラインをグリッド表示する Tauri + React 最小実装（API 不使用）。

## 必要環境

- Node.js 18+ / pnpm
- Rust / Cargo（Tauri デスクトップ起動・ビルド時）

## セットアップ

```sh
pnpm i
```

## 起動方法

- Web（開発サーバー）

  ```sh
  pnpm dev
  # http://localhost:5173 を開く
  ```

  - 埋め込みスクリプト（`https://platform.twitter.com/widgets.js`）を読み込みます。

- デスクトップ（Tauri 開発）
  ```sh
  pnpm tauri dev
  ```

## 初期設定（アプリ内）

1. 表示したいユーザー名をカンマ区切りで入力（例: `twitterdev, nasa`）
2. Save を押す（設定は `localStorage` に保存されます）

## ビルド

- Web ビルド
  ```sh
  pnpm build
  ```
- デスクトップビルド（バンドル）
  - 現在 `src-tauri/tauri.conf.json` の `bundle.active` は `false` です。バンドルしたい場合は `true` に変更してから:
    ```sh
    pnpm tauri build
    ```

## 仕様メモ（Embed 方針）

- 公式ウィジェット（`widgets.js`）でプロフィールタイムラインを埋め込み
- グリッドに各アカウントのタイムラインカードを配置
- 1 カードあたり最新 ~3 件が見えるように `tweetLimit` と高さで調整
- 10 分ごとにタイムラインを再生成して最新化
- 設定は `localStorage` に永続化（`usernames` のみ）

## ディレクトリ案内

- `src/App.tsx` … 画面・自動更新（埋め込みモード）
- `src/components/Settings.tsx` … 設定フォーム（ユーザー名のみ）
- `src/components/EmbeddedTimeline.tsx` … 公式タイムライン埋め込み
- `src-tauri/` … Tauri 設定/エントリ

## 補足

- 埋め込み iframe 内はクロスオリジンのため、内部 CSS の微調整（画像拡大など）は基本的に不可です。画像を大きく見せたい場合は、カード幅を広めに取るなど UI 側で調整してください。
- 429(Too Many Requests) が発生する場合は、アカウント数を減らすか、描画を間引いてください。本実装では各カードの読み込みを 600ms ごとに遅延しています（`EmbeddedTimeline.loadDelayMs`）。
