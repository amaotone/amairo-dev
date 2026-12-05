# 一文一会

ひとことから広がるあなたの世界。

## 開発

リポジトリのルートで依存関係をインストールします。

```sh
bun install --frozen-lockfile
```

`apps/ichibunichie` で次のコマンドを実行できます。

```sh
bun run dev
bun run typecheck
bun run test
bun run build
bun run preview
```

ビルドには `data/phrases.json` の一文を使います。このファイルがない場合は `src/data/phrases.json` の見本を使います。

## Cloudflare Workers へのデプロイ

`apps/ichibunichie` で `bun run build` を実行します。`bun run deploy --dry-run` で、アップロードせずにビルド済みの成果物を検証できます。Cloudflare 認証済みの環境では `bun run deploy` で `ichibunichie.com` にデプロイします。

Workers Builds の設定は[リポジトリの README](../../README.md#cloudflare-workers-builds)を参照してください。
