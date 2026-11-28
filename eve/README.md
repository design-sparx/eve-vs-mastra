# eve app

The [eve](https://eve.dev) half of the [eve vs Mastra](../README.md) comparison: a personal research assistant with web search, page fetch, a GitHub tool, approval before saving notes, a daily digest and memory across days.

## Run it

Needs Node 26 (see `.nvmrc`).

```bash
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local; then add your keys
npm install
npm run dev                  # opens eve's terminal UI
```

For scripts and tests, run `npx eve dev --no-ui` and call the HTTP API at `http://127.0.0.1:2000`. Dev never fires schedules on a timer, so trigger the digest by hand:

```bash
curl -X POST http://localhost:2000/eve/v1/dev/schedules/daily-digest
```

The built-in sandbox tools (`bash`, file tools) need Docker. The first start builds a sandbox image, which takes a moment.

## Where things are

| Piece | Location |
|---|---|
| Model and runtime config | `agent/agent.ts` (model overridable with `GEMINI_MODEL`) |
| Instructions | `agent/instructions.md`, plus `agent/instructions/today.ts` for today's date |
| Tools | `agent/tools/`: `web_search`, `fetch_url`, `github_recent_prs`, `save_note` (needs approval), `write_digest` |
| Daily digest | `agent/schedules/daily-digest.md` |
| Memory | `agent/memory/file.ts` (fixed `owner` scope so scheduled runs get memory too) |

## Check your change

```bash
npm run typecheck
```

## Production

```bash
npm run build
EVE_BASIC_AUTH_USER=me EVE_BASIC_AUTH_PASSWORD=choose-one PORT=3100 npx eve start --host 127.0.0.1
```

- Production rejects every request unless an authenticator accepts it. `agent/channels/eve.ts` accepts a shared username and password from `EVE_BASIC_AUTH_USER` and `EVE_BASIC_AUTH_PASSWORD`; unset, it stays closed. Clients send HTTP Basic credentials (`new Client({ baseUrl, auth: { basic: { username, password } } })`).
- Memory is stored in `.data/memory` by `agent/lib/local-file-backend.ts`, because eve only provides Vercel Blob and in-memory storage. `EVE_MEMORY_DIR` changes the folder. On Vercel the default Blob storage is used instead.
- `eve start` runs the schedule on its timer (cron `0 8 * * *`). Dev does not.
- `eve dev` and `eve start` share `.eve/.workflow-data`. If starting production logs errors about old sessions, stop the server and delete that folder.

Keys, what they're for and the free-tier limits are in the [root README](../README.md#get-started). Working rules for contributors and agents are in [`AGENTS.md`](AGENTS.md) and the [root `AGENTS.md`](../AGENTS.md). This app must stay behaviourally equivalent to [`../mastra`](../mastra).
