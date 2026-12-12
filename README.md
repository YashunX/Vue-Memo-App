# My Memo App

大学3年次の「オブジェクト指向技術」の最終課題で作ったメモアプリです。メモにタイトル、本文、カテゴリ、画像URLを設定でき、キーワード検索とカテゴリの絞り込みを組み合わせられます。

[公開版を開く](https://yashunx-vue-memo.vercel.app/)

## 授業で作ったもの

Vue 3 と Tailwind CSS で画面を作り、メモの一覧表示・追加・削除を実装しました。検索やカテゴリの絞り込みは Vue の算出プロパティで処理しています。メモを新しい順に並べ、カテゴリごとに色を付けました。

Docker Compose で Nginx と json-server を起動します。Nginx が画面を配信し、Vue から json-server の API を呼び出して、メモを `data/db.json` に保存する構成です。授業時点ではローカルで使う想定で、パスワード機能はありませんでした。

[授業時点の実装を見る](https://github.com/YashunX/Vue-Memo-App/tree/c82a5e4790733109e0fb54a1853e899e1150b94c)（このコミットのデータは公開用に差し替えたものです）

## 公開にあたって変更したこと

授業当時のメモを、どの端末からでも同じ内容で見られるようにしました。公開版では誰でも一覧を閲覧・検索できます。メモの追加・編集・削除を確定するときだけパスワードを入力します。保存した内容は全員に公開されます。

| 項目 | ローカル版 | Vercel 公開版 |
| --- | --- | --- |
| 画面 | Vue 3・Tailwind CSS | 同じ画面に編集ボタンとパスワード欄を追加 |
| 配信 | Nginx | Vercel |
| API | json-server | Vercel Functions |
| 保存先 | ローカルの `data/db.json` | Vercel Blob の共有ファイル |
| 操作 | 閲覧・検索・追加・削除 | 閲覧・検索は自由、追加・編集・削除にはパスワードが必要 |

公開時に `app/storage.js` を `demo/storage.js` に差し替えます。公開版の API は `api/memos.js` でパスワードを照合します。別の端末で更新されたメモを古い画面から上書きしないよう、保存時にファイルのバージョンも確認します。

## ローカルで動かす

Docker Compose が使える環境で以下を実行します。

```sh
docker compose up --build
```

[http://localhost:8080](http://localhost:8080) を開きます。API は `http://localhost:3000/memos` です。Vue 3 と Tailwind CSS は CDN から読み込みます。ローカルは空の一覧から始まり、公開版のデータには影響しません。

終了するときは同じディレクトリで `docker compose down` を実行します。

## 公開版の設定

Vercel プロジェクトに非公開の Blob ストアを接続し、初回のみ `memos.json` を `{"memos":[]}` で作成します。公開するファイルはビルド時に `dist/` に出力されます。実際のメモや認証情報はリポジトリに含めません。

- `BLOB_READ_WRITE_TOKEN` は Blob ストアとの接続に使います。
- `MEMO_PASSWORD_HASH` は、ランダムなソルトと Node.js の scrypt で生成した64バイトのハッシュを `ソルト文字列:ハッシュの16進表記` の形式で設定します。
