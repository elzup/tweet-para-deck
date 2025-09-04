# Tweet Para Deck

Twitter の画像付き最新ツイートをグリッド表示する Tauri + React 最小実装。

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

  - 注意: ブラウザ環境では Twitter API への直接アクセスが CORS でブロックされる場合があります。

- デスクトップ（Tauri 開発）
  ```sh
  pnpm tauri dev
  ```

## 初期設定（アプリ内）

1. 画面上部の設定で Bearer Token を入力
2. 表示したいユーザー名をカンマ区切りで入力（例: `twitterdev, nasa`）
3. Save を押す（設定は `localStorage` に保存されます）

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

## 仕様メモ（最低限）

- 各アカウントの最新ツイートから画像付きのみ表示、各 2 件に絞り込み
- 10 分ごとに自動更新
- 設定は `localStorage` に永続化

## ディレクトリ案内

- `src/App.tsx` … 画面・自動更新
- `src/components/Settings.tsx` … 設定フォーム
- `src/components/TweetCard.tsx` … ツイート表示
- `src/lib/twitter.ts` … Twitter API クライアント（最小）
- `src-tauri/` … Tauri 設定/エントリ

## 補足

- CORS 回避が必要な場合は、Tauri の `@tauri-apps/api/http` 利用へ差し替えを検討してください（現状はブラウザの `fetch` を使用）。
