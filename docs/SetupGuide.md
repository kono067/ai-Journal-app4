# Setup Guide

本プロジェクトをローカル環境で起動・開発するための手順です。

## 1. 依存関係のインストール

```bash
npm install
```

## 2. 環境変数の設定

`.env.example` をコピーして `.env` を作成し、各値を設定してください。

```bash
cp .env.example .env
```

### 必須の環境変数
- `TURSO_CONNECTION_URL`: Turso データベースのURL
- `TURSO_AUTH_TOKEN`: Turso 認証トークン
- `GOOGLE_CLIENT_ID`: Google Cloud Console で取得
- `GOOGLE_CLIENT_SECRET`: Google Cloud Console で取得
- `ENCRYPTION_KEY`: 32バイト (64文字) の 16進数文字列（APIキー暗号化用）
- `BETTER_AUTH_SECRET`: セッション署名用のランダムな文字列
- `BETTER_AUTH_URL`: 開発時は `http://localhost:3000`
- `GEMINI_API_KEY`: システム共通または初期化用（省略可能だが推奨）

## 3. 開発サーバーの起動

```bash
npm run dev
```

## 4. ビルドと検証

```bash
npm run build
```

---

## デプロイ (Vercel)

1. Vercel にリポジトリを接続。
2. 上記の環境変数を Vercel のプロジェクト設定に追加。
3. `next build` が走る際に、環境変数が欠落していてもビルドが通るよう設計されていますが、実行時には必須です。
