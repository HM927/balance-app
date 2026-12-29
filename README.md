# 残高管理アプリ

基準残高・基準日と登録した収入・支出から、指定日時点の予想残高を確認するWebアプリです。
カレンダー・収支管理・設定の3画面を、ページ全体の再読み込みなしで切り替えます。

## 公開デモ

https://balance-app-eta.vercel.app/

ログイン不要で利用できます。

**現在は全利用者が同じデータを共有するデモです。**
登録した内容は他の利用者も閲覧・変更できるため、個人情報や実際の家計情報は入力せず、架空のデータでお試しください。

### 試し方

1. 「設定」で基準残高と基準日を保存します。
2. 「収支管理」で、基準日以降の収入・支出を登録します。
3. 「カレンダー」で日付を選択し、予想残高と当日の収支を確認します。
4. 収支の編集・削除や、種別・メモによる絞り込みも利用できます。

無料プランの制約により、しばらくアクセスがないとAPIサーバーが休止します。
初回のデータ取得に約1分かかる場合があります。

## 公開環境の構成

| 役割 | サービス・技術 |
|---|---|
| フロントエンド | Vercel／React・TypeScript・Vite |
| バックエンド | Render Free／Docker・Java 21・Spring Boot |
| データベース | Neon Free／PostgreSQL |
| 自動テスト | GitHub Actions |

ブラウザからHTTPSでSpring BootのREST APIを呼び出し、APIがPostgreSQLへアクセスします。
DB接続情報はバックエンド側の環境変数で管理します。

API接続先・CORS許可先・DB接続情報・ポートを環境変数で切り替え、
ローカル環境と公開環境で同じコードを使用します。

公開環境で、基準情報の保存、収支の追加・編集・削除、
再読み込み後のデータ保持、残高計算を確認済みです。

## 実装済み機能

- FullCalendarの月表示で日付を選択し、予想残高と選択日の収支一覧を表示
- 収入・支出の登録・編集・削除（種別・日付・金額・メモ）
- 通常時は収支一覧を全幅表示し、追加・編集時に共通フォームを表示
- 全期間の収支一覧と「すべて・収入・支出」の切り替え
- メモの部分一致検索と、種別による絞り込みの同時適用
- 検索結果の件数・0件メッセージの表示
- 追加・編集・削除後も、選択中の種別・検索語を維持して一覧を更新
- 基準残高・基準日の登録と更新
- Spring BootのREST APIとPostgreSQLによる永続化

基準情報と収支の保存先はPostgreSQLです。現在の画面はlocalStorageを保存先として使いません。

## 使用技術

| 区分 | 技術 |
|---|---|
| フロントエンド | React・TypeScript・HTML・CSS |
| 開発サーバー・ビルド | Vite |
| カレンダー | FullCalendar |
| バックエンド | Java 21・Spring Boot・Spring MVC |
| DBアクセス | Spring JDBC / JdbcTemplate |
| データベース | PostgreSQL |
| テスト | Node.js標準テストランナー・Playwright |
| Javaのビルド | Gradle Wrapper |

依存関係のバージョンは`package.json`・`package-lock.json`・`backend/build.gradle`を参照してください。

## 処理の構成

```text
ブラウザ
  index.html → src/main.tsx → App.tsx → 各画面
    ↓ src/api/からHTTP通信
Spring Boot
  Controller → Repository → JdbcTemplate
    ↓ SQL
PostgreSQL
```

`App.tsx` が表示中の画面を管理します。画面を切り替えても、収支管理の検索条件や入力中の内容は保持されます。
検索・種別による絞り込みはバックエンドで実行します。
残高計算と日別一覧の抽出は現在フロントエンドで行い、検索条件なしで取得した全収支を使います。
収支管理画面の検索条件は、残高計算に影響しません。

## 収支管理画面の操作

- 通常時は追加フォームを隠し、収支一覧を全幅表示します。
- 「＋収支を追加」を押すとフォームが開きます。PCでは左にフォーム、右に一覧を表示し、狭い画面では縦に並べます。
- 各収支の「編集」を押すと、同じフォームに現在値を表示します。
- フォームの保存ボタンは、追加時にはPOST、編集時には対象IDへのPUTを送信します。編集で収支IDや件数は増えません。
- 保存に成功するとフォームを閉じます。保存に失敗したときは画面にエラーを表示します。
- 未保存の変更がある状態でキャンセルしたり別の収支の編集を始めたりすると、変更を破棄するか確認します。
- 一覧の種別・メモ検索は、追加・編集・削除後も維持します。編集で条件に一致しなくなった収支は、検索結果から外れます。
- カレンダーで再度日付を選ぶと、変更後のデータから残高・日別一覧を表示します。

## ローカルでの起動

### 必要な環境

- Node.js 20.19以降の20系、または22.12以降とnpm
- Java 21
- PostgreSQLのサーバーと`psql`
- E2Eテストには、さらに`initdb`・`pg_ctl`とPlaywrightのブラウザ

以下のコマンドは、特記がなければプロジェクトのルートで実行します。

### 1. JavaScriptの依存関係を準備

```bash
npm ci
```

### 2. PostgreSQLを準備

PostgreSQLを起動してください。起動方法はインストール方法によって異なります。
現在の接続設定は次のとおりです。

| 設定 | 値 |
|---|---|
| ホスト・ポート | `localhost:5432` |
| DB名 | `balance_app` |
| DBユーザー | `balance_app_user` |

新しい環境では、DB作成権限のあるロールで接続して、ユーザーとDBを作成します。
既に作成済みなら、この操作は不要です。

```sql
CREATE USER balance_app_user WITH PASSWORD '任意のパスワード';
CREATE DATABASE balance_app OWNER balance_app_user;
```

続いて、作成したDBへ接続します。

```bash
psql -h localhost -U balance_app_user -d balance_app
```

初回のみ、次のテーブルを作成します。現在、自動マイグレーションは導入していません。

```sql
CREATE TABLE transactions (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    type VARCHAR(7) NOT NULL CHECK (type IN ('income', 'expense')),
    amount BIGINT NOT NULL CHECK (amount > 0),
    transaction_date DATE NOT NULL,
    memo TEXT NOT NULL CHECK (length(trim(memo)) > 0)
);

CREATE TABLE base_info (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    balance BIGINT NOT NULL,
    base_date DATE NOT NULL
);
```

`\q`でpsqlを終了できます。DB定義を変更した際は、テスト用の`scripts/e2e-schema.sql`も更新してください。

### 3. Spring Bootを起動

別のターミナルで、DB作成時に設定したパスワードを指定して起動します。
`SPRING_DATASOURCE_PASSWORD`は、設定ファイルのパスワード設定を上書きします。

```bash
cd backend
SPRING_DATASOURCE_PASSWORD='設定したDBパスワード' ./gradlew bootRun
```

APIは`http://localhost:8080`です。Javaコードを変更した場合は、停止してから再起動してください。
8080番が使用中の場合は、以前起動したSpring Bootが残っていないか確認します。

### 4. フロントエンドを起動

プロジェクトのルートにある別のターミナルで実行します。

```bash
npx vite frontend --port 5173 --strictPort
```

ブラウザで **http://localhost:5173** を開きます。
現在のCORS設定はこのオリジンを許可しているため、`127.0.0.1`や別ポートではなく`localhost:5173`を使用してください。

設定画面で基準情報を保存し、収支を登録してからカレンダーの日付を選択します。
サーバーの停止は、それぞれのターミナルで`Ctrl+C`です。

本番用のフロントエンドをビルドすると、`frontend/dist/`に出力されます。

```bash
npx vite build frontend
```

## REST API

| メソッド | パス | 処理 |
|---|---|---|
| GET | `/transactions` | 全収支を取得 |
| GET | `/transactions?type=income` | 収入だけ取得（支出は`expense`） |
| GET | `/transactions?keyword=給料` | メモの部分一致検索 |
| GET | `/transactions?type=income&keyword=給料` | 種別とメモの両方で絞り込み |
| POST | `/transactions` | 収支を登録。IDはDBが発行 |
| PUT | `/transactions/{id}` | 指定IDの収支を更新。成功204、対象なし404 |
| DELETE | `/transactions/{id}` | 指定IDの収支を削除 |
| GET | `/base-info` | 基準情報を取得。未登録なら404 |
| PUT | `/base-info` | 基準情報を登録・更新 |

検索結果は日付の古い順、同じ日付ではIDの小さい順です。一致する収支がなければ空配列を返します。
並び順を選ぶUIはありません。検索はSQLの`LIKE`を使い、現時点では`%`・`_`をワイルドカードとして扱います。

収支の登録・更新データ（更新対象IDはURLで指定）:

```json
{
  "type": "income",
  "amount": 3000,
  "date": "2026-11-25",
  "memo": "給料"
}
```

基準情報の保存データ:

```json
{
  "balance": 10000,
  "baseDate": "2026-11-10"
}
```

## 残高計算の仕様

基準残高に、基準日から選択日までの収入を加え、支出を引きます。基準日・選択日当日の収支も含みます。
日別一覧には、選択日と同じ日付の収支だけを表示します。
基準日より前の日付への逆算は未対応で、現在は基準残高をそのまま返します。

## ディレクトリ構成

```text
frontend/
  index.html
  vite.config.ts              ViteとReactの設定
  tsconfig.json               TypeScriptの設定
  css/                       見た目・画面ナビゲーションのスタイル
  js/
    balance.js               残高計算
    balance.d.ts             残高計算の型定義
  src/
    main.tsx                 Reactの起動
    App.tsx                  ナビゲーションと3画面の切り替え
    pages/                   カレンダー・収支管理・設定
    components/              フォーム・収支一覧・カレンダーなど
    hooks/                   基準情報と収支の取得・更新
    api/                     バックエンドへのHTTP通信
    types/                   基準情報と収支の型
backend/
  src/main/java/com/hm927/balanceapp/
    controller/              HTTPリクエスト・レスポンス
    repository/              SQLによるDB操作
    model/                   データのrecord
  src/main/resources/        Spring Bootの設定
tests/                       Node.jsの単体テスト
e2e/                         API・画面の結合テスト
scripts/                     一時DB・テスト用バックエンドの起動
```

## テスト

```bash
# 残高計算の単体テスト
npm test

# TypeScriptの型チェック
npx tsc -p frontend/tsconfig.json

# 初回のみ、Playwrightのブラウザを準備
npx playwright install

# API・画面の結合テスト
npm run test:e2e

# Chromiumだけ実行
npm run test:e2e -- --project=chromium
```

E2E実行時は、一時PostgreSQLと18080番のテスト用Spring Bootを自動起動します。
普段のDBは初期化せず、専用DBだけを各テストの前に初期化します。
終了時はテスト用サーバーを停止し、一時DBを削除します。

- 単体テスト: 残高計算の正常値・境界値など11件
- API・画面テスト: 検索・条件の組み合わせ・追加編集削除・基準情報の保存など27ケース
- PlaywrightはChromium・Firefox・WebKitの3プロジェクトで実行（計81件）

詳しい準備とテスト対象は[e2e/README.md](e2e/README.md)を参照してください。

## 現在の範囲と今後の予定

現在はユーザー認証・ユーザーごとのデータ分離がなく、基準情報は固定IDの1件で管理します。
今後は、フォームの状態管理・入力検証の改善、日付・金額範囲のフィルター、定期収支の設計・実装を検討しています。
