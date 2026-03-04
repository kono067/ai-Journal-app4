# Security Design

本アプリのセキュリティ設計、特に機密情報（Gemini APIキー）の保護と認証フローについて記述します。

## 1. ユーザーAPIキーの保護 (AES-256-GCM)

ユーザーが入力した Gemini API キーは、以下の手順で安全に保存・使用されます。

### 暗号化プロセス (`encrypt` in `lib/crypto.ts`)
1. **Algorithm**: `aes-256-gcm`
2. **Key**: 環境変数 `ENCRYPTION_KEY` (32バイトの16進数) から生成。
3. **IV**: 実行ごとにランダムな 12バイトの IV を生成。
4. **Auth Tag**: 暗号化結果の改ざん検知のため 16バイトのタグを取得。
5. **Storage Format**: `iv:authTag:encryptedContent` の形式で DB (`user_settings.gemini_api_key`) に保存。

### 復号プロセス (`decrypt` in `lib/crypto.ts`)
1. 保存された文字列を `:` で分割し、IV、Auth Tag、暗号文を抽出。
2. `ENCRYPTION_KEY` と IV を用いて復号。
3. Auth Tag によりデータの完全性を検証。一致しない場合はエラーを送出。

## 2. 認証フロー (Better Auth)

- **Provider**: Google OAuth 2.0
- **Session**: サーバーサイドセッション管理。
- **Client Handling**: `@better-auth/client` を使用し、ブラウザ側でセッション状態を確認。
- **Protection**: `app/api/` 以下のエンドポイントは、必ず `auth.api.getSession` を呼び出し、セッションの有効性と `user_id` を検証した上で処理を続行する。

## 3. データ分離

- すべての日記データ (`diary_entries` テーブル) は `user_id` カラムを持ち、クエリ実行時に必ずログイン中のユーザーIDでフィルタリングを行う。
- これにより、他人の日記へのアクセスを物理的に遮断する。
