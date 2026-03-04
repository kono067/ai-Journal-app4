This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

## 🌐 デプロイ (Vercel)

1. GitHub にリポジトリを push します。
2. Vercel で新しいプロジェクトを作成し、GitHub リポジトリを選択。
3. 環境変数を全て設定します。
   - `NEXT_PUBLIC_BETTER_AUTH_URL` はサイトの URL（例: `https://your-app.vercel.app`）に設定。
4. デプロイ完了後、初回のみ `init-db.ts` を実行して本番 DB を初期化する必要があります。

## 📄 ライセンス

MIT License
