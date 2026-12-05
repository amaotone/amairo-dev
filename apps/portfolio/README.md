# Portfolio

リポジトリのルートで依存関係をインストールし、開発サーバーを起動します。

```sh
bun install --frozen-lockfile
bun run --filter portfolio dev
```

本番ビルドをローカルで確認するには、`apps/portfolio` で `bun run build` と
`bun run preview` を実行します。`bun run deploy --dry-run` で Cloudflare の設定も検証できます。

## Cloudflare Workers Builds

`amairo-dev` Worker に Git リポジトリを接続し、次の値を設定します。

| 項目 | 値 |
| --- | --- |
| Root directory | `apps/portfolio` |
| Build command | `(cd ../.. && bun install --frozen-lockfile) && bun run build` |
| Deploy command | `bun run deploy` |
| Build variable | `SKIP_DEPENDENCY_INSTALL=true` |
| Build variable | `BUN_VERSION=1.4.5` |
| Build variable | `NODE_VERSION=22.23.5` |

初回は `workers.dev` の URL で確認します。`www.amairo.dev` は設定に含めていません。
本番切替時に既存の DNS レコードと Vercel のドメイン設定を確認し、競合を解消してから
`wrangler.jsonc` に `{"pattern":"www.amairo.dev","custom_domain":true}` を `routes` の要素として追加します。
