# amairo-dev

## apps

- `portfolio`: ポートフォリオサイト
- `letter`: Web上で手紙を書いて画像として保存できるアプリ
- `ichibunichie`: 本の一文から次に読む本と出会うサイト

## tech stack

- [Turborepo](https://turborepo.org/) - モノレポ管理
- [Biome](https://biomejs.dev/) - コードフォーマッティング
- [Renovate](https://docs.renovatebot.com/) - 依存関係の自動更新

## development

```bash
bun install --frozen-lockfile
bun run dev
```

## Cloudflare Workers Builds

同じ Git リポジトリを各 Worker に接続し、[Workers Builds の設定](https://developers.cloudflare.com/workers/ci-cd/builds/configuration/#build-settings)に次の値を指定します。

| Worker | `root_directory` | `build_command` | `deploy_command` |
| --- | --- | --- | --- |
| `amairo-dev` | `apps/portfolio` | `(cd ../.. && bun install --frozen-lockfile) && bun run build` | `bun run deploy` |
| `ichibunichie` | `apps/ichibunichie` | `(cd ../.. && bun install --frozen-lockfile) && bun run build` | `bun run deploy` |

両方の Worker のビルド環境変数に `SKIP_DEPENDENCY_INSTALL=true`、`BUN_VERSION=1.4.5`、`NODE_VERSION=22.23.5` を設定します。デプロイ認証には Workers Builds の API トークン設定を使います。アプリのランタイム環境変数は不要です。

`amairo-dev` は `amairo.dev` と `www.amairo.dev`、`ichibunichie` は `ichibunichie.com` に `dist/` の静的アセットを配信します。`letter` は引き続き `apps/letter/vercel.json` で Vercel にデプロイします。

`bun run build` は Vite の `static` モードで `dist/` を生成します。`bun run deploy` はそのディレクトリを再ビルドせずに配信します。アプリのディレクトリで `cf deploy --dry-run` を直接実行すると、Cloudflare Vite プラグインを使うビルド経路も検証できます。
