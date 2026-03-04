# API Specification

本アプリの主要な API エンドポイントの仕様です。

## 1. 日記管理

### `POST /api/diary`
日記を投稿し、AI分析結果を取得・保存します。

- **Auth**: Required
- **Body Content**:
  ```json
  { "content": "今日の内容..." }
  ```
- **Response (200 OK)**:
  ```json
  {
    "id": "uuid",
    "aiResponse": "AIによる分析・質問の内容..."
  }
  ```

### `GET /api/diary`
ログインユーザーの過去の日記履歴を取得します。

- **Auth**: Required
- **Response (200 OK)**:
  ```json
  [
    {
      "id": "uuid",
      "content": "日記内容",
      "ai_response": "AIからの質問",
      "created_at": "timestamp"
    }
  ]
  ```

### `DELETE /api/diary/[id]`
指定した日記を削除します（所有者のみ）。

- **Auth**: Required
- **Response (200 OK)**:
  ```json
  { "success": true }
  ```

## 2. 設定管理

### `POST /api/settings/apikey`
ユーザー個別の Gemini API キーを暗号化して保存します。

- **Auth**: Required
- **Body Content**:
  ```json
  { "apiKey": "AIzaSy..." }
  ```
- **Response (200 OK)**:
  ```json
  { "success": true }
  ```

---

## 認証 (Better Auth)
認証は `better-auth` によって自動処理されます。
- `POST /api/auth/signin/google`: Googleログイン開始
- `GET /api/auth/session`: セッション状態の確認
