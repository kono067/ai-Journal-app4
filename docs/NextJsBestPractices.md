# Next.js App Router Best Practices (2025)

本プロジェクトで遵守すべき Next.js App Router のベストプラクティスです。

## 1. Server Components をデフォルトにする
- すべてのコンポーネントをデフォルトで **Server Components** とします。
- `'use client'` は、クリックイベント、状態管理（useState/useEffect）、ブラウザAPIが必要な「末端のコンポーネント」にのみ限定して使用します。

## 2. データ取得の最適化
- **Server-side Fetching**: データ取得は可能な限り Server Components 内で行い、`fetch` や直接の DB クエリを使用します。
- **Parallel Fetching**: 依存関係のない複数のデータ取得は `Promise.all` 等で並列に実行し、ウォーターフォールを防ぎます。
- **Streaming & Suspense**: `loading.tsx` や `Suspense` を活用し、準備ができた部分から逐次的に UI を表示します。

## 3. ファイルのコロケーション（共配置）
- コンポーネント、テスト、スタイル、フックなどは、それを使用する `page` や `layout` と同じディレクトリ配下に置くか、機能ごとにグループ化します。
- `components/ui/` にはプロジェクト全体で再利用する汎用コンポーネントのみを配置します。

## 4. Server Actions の活用
- フォーム送信やデータの変更処理には **Server Actions** を使用します。
- 入力値のバリデーションには `zod` を使用し、エラーレスポンスは型安全に返却します。

## 5. ルーティングの整理
- **Route Groups**: `(auth)` や `(dashboard)` などのフォルダーを括弧で囲み、URL構造に影響を与えずにファイルを整理します。
- **Private Folders**: `_components` のようにアンダースコアで始まるフォルダーを使用し、ルーティングから除外します。

## 6. キャッシュ管理
- Next.js の `force-cache` や `revalidate` タグを適切に使い分け、不要な DB 負荷を軽減します。
- `revalidatePath` や `revalidateTag` を使用して、データの変更後にキャッシュをオンデマンドで更新します。
