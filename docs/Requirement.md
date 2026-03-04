# AI日記アプリ MVP 技術要件定義書

## 1. プロジェクト概要
ユーザーが日々の出来事を記録し、AI（Gemini）がその内容を分析・深掘りすることで、自己理解を助ける日記アプリケーション。

---

## 2. システム構成 (BFF構成)
- **Frontend/Backend**: Next.js (App Router / Route Handlers)
- **Communications**: クライアントから外部API（Gemini等）への直接アクセスを禁止し、必ずサーバー経由で通信を行う。

### 技術スタック
- **Framework**: Next.js (TypeScript)
- **Styling**: Tailwind CSS
- **UI Components**: shadcn/ui
- **State Management**: React (useState / useContext)
- **Data Fetching**: Fetch API
- **Execution Environment**: Node.js (LTS)
- **Database**: Turso (libSQL / SQLite互換)
- **Auth**: Better Auth (Google OAuth)
- **AI**: Google Gemini API (`gemini-1.5-flash`)
- **Hosting**: Vercel

---

## 3. データベース設計 (Turso)

### `users` テーブル
Better Authにより自動管理。
- `id` (primary key)
- `email`, `name`, `image` 等

### `diary_entries` テーブル
- `id`: uuid (Primary Key)
- `user_id`: uuid (Foreign Key -> users.id)
- `content`: text (ユーザー入力内容)
- `ai_response`: text (AIによる分析レスポンス)
- `created_at`: timestamp
- `updated_at`: timestamp

---

## 4. AI連携・プロンプト設計

### 使用モデル
- 優先モデル: `gemini-1.5-flash`
- 構成: 環境変数（`GEMINI_MODEL`）により他モデルへの切り替えを容易にする。

### AI役割 (Persona)
- **性格**: 分析的・客観的。単なる「励まし」ではなく、論理的な深掘りを行う。
- **質問形式**:
    - 「事実・行動・選択」にフォーカスして質問する。
    - 感情は否定せず受け入れるが、その理由・背景・再現性を掘り下げる。
    - 曖昧な回答に対しては、追加の問いかけを行う。
    - 1回のレスポンスにつき1つの質問を基本とする。

---

## 5. セキュリティ・暗号化
- **APIキー管理**: ユーザーが入力したAPIキーをサーバーサイドで暗号化してDBに保存。
- **暗号化方式**: AES-256-GCM (Node.js `crypto` モジュールを使用)
- **秘密鍵**: 32バイトのランダム値を環境変数（`ENCRYPTION_KEY`）で管理。
- **アクセス制御**: 全てのDBアクセスは `user_id` によるフィルタリングを必須とする。

---

## 6. MVP 機能範囲

1.  **認証システム**
    - Google OAuthログイン
    - プロフィール表示
    - アカウント削除機能（退会処理）
2.  **設定画面**
    - Gemini APIキーの登録・更新（暗号化保存）
3.  **日記機能**
    - 新規作成（テキスト入力）
    - AIによる自動分析レスポンス生成
    - 日記一覧表示（日付順）
    - 日記詳細表示
    - 日記削除
4.  **画面要件**
    - レスポンス改善：PC/モバイル両対応のレスポンシブデザイン

---

## 7. デプロイ構成
- **Frontend/Backend**: Vercel
- **Database**: Turso (Remote)
- **Security**: サーバーサイド環境変数による機密情報管理
