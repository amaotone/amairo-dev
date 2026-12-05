# Portfolio

リポジトリのルートで依存関係をインストールし、開発サーバーを起動します。

```sh
bun install --frozen-lockfile
bun run --filter portfolio dev
```

`apps/portfolio` で `bun run build`、`bun run preview` の順に実行すると、本番ビルドを確認できます。`bun run deploy --dry-run` はビルド済みの成果物をアップロードせずに検証します。

Workers Builds の設定は[リポジトリの README](../../README.md#cloudflare-workers-builds)を参照してください。
