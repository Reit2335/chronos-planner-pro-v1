# Chronos Planner Pro

AIを活用したクイック入力とカレンダー連携を備えた、高度なデイリースケジュール管理ツールです。

## 概要

自然言語処理（Gemini API）を使用して、日本語や英語の入力からスケジュールを自動的に解析し、カレンダーに登録します。Google TasksやGoogle Calendarとの連携機能を備えています。

## セットアップ

このプロジェクトを自分の環境で動かすための手順です。

### 1. リポジトリのクローン
```bash
git clone <your-repository-url>
cd chronos-planner-pro
```

### 2. 依存関係のインストール
```bash
npm install
```

### 3. 環境変数の設定
`.env.example` を `.env` にコピーし、必要な情報を入力してください。

```bash
cp .env.example .env
```

- `GEMINI_API_KEY`: Google AI Studioから取得したAPIキーを設定します。
- `VITE_FIREBASE_*`: Firebaseコンソールから取得したプロジェクトの設定値を設定します。

### 4. 実行

開発モードでの起動：
```bash
npm run dev
```

ビルドと本番モードでの起動：
```bash
npm run build
npm start
```

## セキュリティについて

- **API Key**: Gemini APIキーはサーバーサイド（Express）で管理され、クライアント側には露出しない設計になっています。
- **Firebase**: クライアント側の設定が必要ですが、認証ルール（Firestore Rules）を適切に設定して運用してください。

## ライセンス

Apache-2.0
