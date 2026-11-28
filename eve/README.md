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

Keys, what they're for and the free-tier limits are in the [root README](../README.md#get-started). Working rules for contributors and agents are in [`AGENTS.md`](AGENTS.md) and the [root `AGENTS.md`](../AGENTS.md). This app must stay behaviourally equivalent to [`../mastra`](../mastra).
