# My Memo App

大学3年次の「オブジェクト指向技術」の最終課題で作ったメモアプリです。タイトル、本文、カテゴリを入力してメモを作成できます。画像のURLを指定すると、写真も一緒に表示します。

タイトルと本文のキーワード検索と、カテゴリの絞り込みを組み合わせられます。例えば「大学」を選んで「発表」と入力すると、発表に関するメモだけが残ります。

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
