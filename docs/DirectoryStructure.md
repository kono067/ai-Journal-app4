# Directory Structure

AI日記アプリのプロジェクト構成を以下に示します。

```
.
├── app/                    # Next.js App Router
│   ├── api/               # API Route Handlers (BFF)
│   │   ├── auth/          # Better Auth 認証エンドポイント
│   │   ├── diary/         # 日記 CRUD (一覧・作成・削除)
│   │   └── settings/      # APIキー登録・アカウント設定
│   ├── diary/             # 日記一覧・作成画面
│   ├── settings/          # 設定画面
│   ├── globals.css        # グローバルスタイル (Tailwind)
│   └── layout.tsx         # 共通レイアウト
├── components/            # React コンポーネント
│   └── ui/                # shadcn/ui コンポーネント
├── docs/                  # 技術ドキュメント (要件定義, API仕様等)
├── lib/                   # ユーティリティ・外部サービス連携
│   ├── auth.ts            # Better Auth 設定
│   ├── crypto.ts          # AES-256-GCM 暗号化ロジック
│   ├── db.ts              # Turso (libSQL) クライアント
│   └── gemini.ts          # Gemini AI クライアント & プロンプト
├── public/                # 静的資産 (画像など)
├── .env.example           # 環境変数テンプレート
├── next.config.ts         # Next.js 設定 (Turbopack root 等)
├── package.json           # 依存関係定義
└── tsconfig.json          # TypeScript 設定
```

### 主要ファイルの役割
- **`lib/crypto.ts`**: ユーザーのGemini APIキーを安全に保存するための暗号化/復号ロジック。
- **`lib/gemini.ts`**: AIのパーソナリティ（分析型）を定義するシステムプロンプトを含む。
- **`app/api/diary/route.ts`**: 日記投稿時にAI分析を実行し、DBに保存するメインロジック。
