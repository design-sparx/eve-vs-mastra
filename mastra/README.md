# Mastra app

The [Mastra](https://mastra.ai) half of the [eve vs Mastra](../README.md) comparison: a personal research assistant with web search, page fetch, a GitHub tool, approval before saving notes, a daily digest and memory across days.

## Run it

Needs Node 22.13 or newer (see `.nvmrc`).

```bash
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local; then add your keys
npm install
npm run dev                  # Studio at http://localhost:4111, API at /api
```

Chat in Studio, or call the API, for example:

```bash
curl -X POST http://localhost:4111/api/agents/researchAssistant/generate \
  -H "content-type: application/json" \
  -d '{"messages":[{"role":"user","content":"What are the last 3 PRs on vercel/eve?"}],"memory":{"thread":"chat","resource":"owner"}}'
```

Dev never fires schedules on a timer, so trigger the digest by hand. List schedules with `GET /api/schedules`, then `POST /api/schedules/agent_daily-digest/run`.

Runtime data goes to the project root, not `src/mastra/public` (which `mastra build` copies into the deployable output): the database in `.data/mastra.db`, notes in `notes/`, digests in `digests/`. Set `APP_DATA_ROOT` to put them elsewhere.

## Production

```bash
npm run build
npm start          # serves on http://localhost:4111, runs the schedule on its timer
```

The API is open by default. Put authentication in front of it before exposing it.

## Where things are

| Piece | Location |
|---|---|
| Mastra instance, storage, digest schedule | `src/mastra/index.ts` |
| Agent: model (overridable with `GEMINI_MODEL`), instructions, tools, memory | `src/mastra/agents/research-assistant.ts` |
| Tools | `src/mastra/tools/`: `web-search`, `fetch-url`, `github-recent-prs`, `save-note` (needs approval), `write-digest` |

## Check your change

```bash
npm run typecheck
```

Keys, what they're for and the free-tier limits are in the [root README](../README.md#get-started). Working rules for contributors and agents are in [`AGENTS.md`](AGENTS.md) and the [root `AGENTS.md`](../AGENTS.md). This app must stay behaviourally equivalent to [`../eve`](../eve).
