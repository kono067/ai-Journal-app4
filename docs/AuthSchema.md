# Better Auth Database Schema (LibSQL/SQLite)

Better Auth を使用する際に必要なデータベーススキーマの定義です。本プロジェクト（Turso/LibSQL）において、新規ユーザー作成やセッション管理を正しく行うために遵守してください。

## 1. User テーブル
ユーザーの基本情報を保持します。

```sql
CREATE TABLE user (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    emailVerified BOOLEAN NOT NULL,
    image TEXT,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL
);
```

## 2. Session テーブル
ログイン中のセッション情報を管理します。

```sql
CREATE TABLE session (
    id TEXT PRIMARY KEY,
    expiresAt DATETIME NOT NULL,
    token TEXT NOT NULL UNIQUE,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL,
    ipAddress TEXT,
    userAgent TEXT,
    userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE
);
```

## 3. Account テーブル
Google OAuth などの外部プロバイダー連携情報を保持します。

```sql
CREATE TABLE account (
    id TEXT PRIMARY KEY,
    accountId TEXT NOT NULL,
    providerId TEXT NOT NULL,
    userId TEXT NOT NULL REFERENCES user(id) ON DELETE CASCADE,
    accessToken TEXT,
    refreshToken TEXT,
    idToken TEXT,
    accessTokenExpiresAt DATETIME,
    refreshTokenExpiresAt DATETIME,
    scope TEXT,
    password TEXT,
    createdAt DATETIME NOT NULL,
    updatedAt DATETIME NOT NULL
);
```

## 4. Verification テーブル
メール認証やパスワードリセット用のトークンを管理します。

```sql
CREATE TABLE verification (
    id TEXT PRIMARY KEY,
    identifier TEXT NOT NULL,
    value TEXT NOT NULL,
    expiresAt DATETIME NOT NULL,
    createdAt DATETIME,
    updatedAt DATETIME
);
```

## 注意点
- **ID型**: 全て `TEXT` (UUID/ULID) を使用します。
- **リレーション**: `userId` には必ず `ON DELETE CASCADE` を設定し、ユーザー退会時にセッションやアカウント情報が自動削除されるようにします。
- **フィールド名**: better-auth のデフォルト設定に合わせてキャメルケース（`emailVerified` など）を使用しています。
