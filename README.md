# My Memo App

大学3年次の「オブジェクト指向技術」の最終課題で作ったメモアプリです。タイトル、本文、カテゴリを入力してメモを作成できます。画像のURLを指定すると、写真も一緒に表示します。

タイトルと本文のキーワード検索と、カテゴリの絞り込みを組み合わせられます。例えば「大学」を選んで「発表」と入力すると、発表に関するメモだけが残ります。

## ブラウザで試す

[デモを開く](https://yashunx-vue-memo.vercel.app/)

初回はサンプルメモが表示されます。追加したメモや削除した結果は、このブラウザの localStorage に保存されます。別の端末やブラウザには同期されず、サイトデータを消すとサンプルに戻ります。

## ローカルで動かす

Docker Compose が使える環境で、リポジトリのルートから起動します。

```sh
docker compose up --build
```

[http://localhost:8080](http://localhost:8080) を開きます。Vue 3 と Tailwind CSS は CDN から読み込むため、インターネット接続が必要です。

Nginx が `app/` を配信し、Vue から `http://localhost:3000/memos` の json-server にアクセスします。追加や削除は `data/db.json` に保存されます。リポジトリにはサンプルメモを入れています。

終了するときは別のターミナルから同じディレクトリで次を実行します。

```sh
docker compose down
```

## 公開版と授業版の違い

画面とメモの操作は共通です。Docker では `app/storage.js` が授業で使った json-server と通信します。Vercel ではビルド時にこのファイルを `demo/storage.js` に差し替え、ブラウザ内で保存します。授業当時の実装は[最初のコミット](https://github.com/YashunX/Vue-Memo-App/tree/c82a5e4790733109e0fb54a1853e899e1150b94c)に残しています。

`data/db.json` の内容はデモの初期データとして公開されます。ローカルで追加した個人的なメモはコミットしないでください。
