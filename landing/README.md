# Loom landing page

Static site (Vite + React + TypeScript) plus a Cloudflare Pages Function that opens Loom desktop deep links.

## Develop

```bash
cd landing
bun install
bun run dev        # Vite dev server (page only, no /o function)
bun run build      # typecheck + static build into dist/
bun run test       # unit tests for the redirect logic
bun run preview    # wrangler pages dev dist: page AND the /o function, http://127.0.0.1:8788
```

## Deep-link redirect

`GET /o?objectId=<id>&spaceId=<id>` (alias `/object`) serves a page that opens `loom://object?objectId=<id>&spaceId=<id>`, with an "Open Loom" button and a Download fallback. Both ids must match `[A-Za-z0-9._-]{1,128}`; otherwise a 400 error page is shown and nothing redirects. Only the `loom://` scheme is ever emitted. Code: `functions/_lib/redirect.ts`.

Browsers do not report a failed custom-scheme launch, so the page keeps the manual button and Download link visible.

## Auto-update feed

`/update/*` is the feed the desktop app reads (electron-updater `generic` provider, `UPDATE_FEED_URL` in `electron/ts/lib/updateChannel.ts`). Pages cannot host installers (25 MB per file), so:

- `GET /update/latest*.yml` (also `alpha*`/`beta*`): finds the newest non-draft GitHub release (pre-releases included) and returns its manifest. Cached about 5 minutes in the edge Cache API; if GitHub fails the last cached copy is served, otherwise 502.
- `GET /update/<file>` (installers, `.blockmap`): 302 to `https://github.com/hoangtrung1801/loom/releases/download/<tag>/<file>` for the same tag. Only a single plain file name with an allowlisted extension is accepted; anything else is 404.

GitHub releases stay the source of truth, CI is unchanged. Code: `functions/_lib/updateFeed.ts`. Note: macOS cannot install unsigned updates, which is an existing limitation.

## Deploy (owner runs this)

Not deployed from CI. Log in once (`bunx wrangler login`), then:

```bash
cd landing
bun install && bun run build
bunx wrangler pages deploy dist --project-name loom-landing
```

`wrangler.toml` sets `pages_build_output_dir = "./dist"`; the `functions/` folder is picked up automatically. Alternatively connect the repo in the Cloudflare dashboard with root directory `landing`, build command `bun run build`, output `dist`.
