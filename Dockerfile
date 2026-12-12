# Dockerfile
# json-serverを動作させるためのコンテナをビルドします。

# ベースイメージとしてNode.jsのバージョン20を指定
FROM node:20

# コンテナ内での作業ディレクトリを設定
WORKDIR /app

# json-serverの特定のバージョンをグローバルにインストール
# バージョンを固定することで、予期せぬ仕様変更を防ぎます
RUN npm install -g json-server@0.17.4

# プロジェクトのファイルをコンテナの作業ディレクトリにコピー
COPY . .

# コンテナの3000番ポートを公開
EXPOSE 3000

# コンテナ起動時に実行されるコマンド
# data/db.jsonを監視し、ポート3000でAPIサーバーを起動します
# --host 0.0.0.0 は、どのIPアドレスからのアクセスも許可するための設定です
CMD ["json-server", "--watch", "data/db.json", "--port", "3000", "--host", "0.0.0.0"]