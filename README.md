# eve vs Mastra

The same AI agent built twice, once with [eve](https://github.com/vercel/eve) and once with [Mastra](https://mastra.ai), so you can compare what each framework takes to build and run it.

## Purpose

Most framework comparisons are feature tables. This repo is a working side-by-side build with a scorecard from real runs, including what broke.

It is for:

- **Developers choosing between eve and Mastra** who want to read the code and see the friction points.
- **Anyone who wants a small, complete agent to copy:** tools, human approval, a scheduled job and memory across days.
- **The framework teams,** as first-time-user feedback. Issues and corrections are welcome.

It is not a benchmark of model quality and not a verdict. Both versions use the same free model, the same instructions and the same tool logic. Only the framework code differs, and the two apps share no code.

> **Status:** both versions were run live (chat, all four tools, approval, restart, digest, memory) against free models, first OpenRouter and then Gemini, driven through each framework's HTTP API, and both production builds were built and run locally. Not yet tested: the interactive UIs (eve's terminal UI, Mastra Studio), a real deployment, and Telegram/Slack.

## The agent

A personal research assistant:

1. Chats in a terminal or web UI.
2. Tools: web search (Tavily), read a URL, list recent pull requests of a public GitHub repo.
3. Asks for your approval before saving a note to `notes/`.
4. Writes a daily digest to `digests/YYYY-MM-DD.md` on a schedule (8am).
5. Remembers followed topics and already-reported URLs across days, so digests don't repeat items.

Planned next: a Telegram or Slack channel.

## Layout

| Folder | Framework | Chat interface | Needs |
|---|---|---|---|
| [`eve/`](eve) | eve 1.5 | Terminal UI | Node 26 |
| [`mastra/`](mastra) | Mastra 1.x | Mastra Studio in the browser | Node 22.13+ |

Where the same piece lives in each app:

| Piece | eve | Mastra |
|---|---|---|
| Model and agent | `eve/agent/agent.ts` | `mastra/src/mastra/agents/research-assistant.ts` |
| Instructions | `eve/agent/instructions.md` | inside the agent file |
| Tools | `eve/agent/tools/` | `mastra/src/mastra/tools/` |
| Daily digest schedule | `eve/agent/schedules/daily-digest.md` | `mastra/src/mastra/index.ts` |
| Memory | `eve/agent/memory/file.ts` | inside the agent file |

## Get started

You need three things:

| Variable | Why | Where to get it |
|---|---|---|
| `GOOGLE_GENERATIVE_AI_API_KEY` | The model. Both apps use `gemini-3.5-flash-lite` through the Google Gemini API. The free tier is rate-limited per minute and per day. | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) |
| `TAVILY_API_KEY` | The `web_search` tool. A model can't search the web itself, and the digest needs it to find news. | [tavily.com](https://tavily.com) (free tier) |
| none for GitHub | The GitHub tool uses the public API (about 60 requests an hour per IP address). | |

Each app has a `.env.example` that explains these, and an `.nvmrc` (`nvm use` picks the right Node). Pick one app and run:

```bash
cd eve      # or: cd mastra
cp .env.example .env.local   # PowerShell: Copy-Item .env.example .env.local; then add your keys
npm install
npm run dev
```

- **eve:** opens its terminal UI. For scripts, `npx eve dev --no-ui` serves the HTTP API at `http://127.0.0.1:2000`.
- **Mastra:** serves Studio at `http://localhost:4111` and the API at `/api`.

### Staying on the free tier

The repo is meant to run for free, and free tiers are tight:

- **Gemini limits requests per minute, tokens per minute and requests per day, separately for each model** (for example `GenerateRequestsPerDayPerProjectPerModel-FreeTier`). Every model step is one request, and a tool-using turn is several. A digest takes about 5 to 7 requests in each app.
- **Limits differ a lot between models.** When this was tested (November 2026), the full Flash models allowed roughly 20 requests a day and 5 a minute, and the Flash Lite models roughly 500 a day and 15 a minute, with about 250K tokens a minute on both. That is why the default is a lite model. On lite, tokens per minute can become the limit first, because the digest feeds fetched pages back to the model.
- **Treat those numbers as a snapshot, not a promise.** Google changes free-tier limits, and they can differ by account and project. Check your own at [aistudio.google.com/rate-limit](https://aistudio.google.com/rate-limit), which shows each model's peak usage against its limits.
- **When a model runs out,** set `GEMINI_MODEL` in `.env.local` to another model (each model has its own count). The `.env.example` shows how to list the models your key can use. Use the same model in both apps when comparing.
- **Some models are busy or closed to new users** (`high demand`, `no longer available to new users`). Try another one.
- **Lite models** have more free quota but follow instructions less reliably, for example skipping tool calls.
- **Spend fewer requests:** trigger the digest once per app per day, and avoid repeated test turns.

### Try it

- "What are the last 3 pull requests on vercel/eve?" uses the GitHub tool.
- "Summarize https://github.com/vercel/eve" uses the fetch tool.
- "What's new with Next.js this week?" uses search, then fetch, with citations.
- "Save a note titled test with the content hello" pauses and asks you to approve.
- "Follow the topic Rust language" updates memory; the next digest includes it.

### Run the digest by hand

Neither dev server fires schedules on a timer (a built server, `eve start` or `mastra start`, does). Trigger it yourself:

- eve: `curl -X POST http://localhost:2000/eve/v1/dev/schedules/daily-digest`
- Mastra: `curl http://localhost:4111/api/schedules` to find the id, then `curl -X POST http://localhost:4111/api/schedules/<id>/run`

The digest appears in `digests/` (in Mastra's case under `src/mastra/public/`, see the build notes).

### Test the restart behaviour

Ask either agent to save a note, leave the approval unanswered, kill the server and start it again, then approve. eve needs `eve dev --resume` for this.

## Scorecard

Measured first on an OpenRouter free model, then the digest, memory and approval rows were repeated on `gemini-3.5-flash-lite` with the same outcomes (eve approval and restart on `gemini-3.6-flash`). Driven through the HTTP APIs, dev servers only.

| Criterion | eve | Mastra |
|---|---|---|
| Time to first working version | not measured | not measured |
| Lines of code written (agent files, tools, schedule, memory, production wiring) | ~278 | ~280 |
| Approval pause works | Yes. Custom prompt shown, nothing written until approved | Yes. Generic prompt (tool name and args), nothing written until approved |
| Survives kill/restart while paused | Yes, but only when restarted with `eve dev --resume` | Yes. Approve after restart; the pending run persisted in the local SQLite file |
| Scheduled digest | Yes, fired via the dev route | Yes, after fixing a bug (see below), fired via the schedules API |
| Memory across sessions | Yes. Topics and reported URLs saved; 2nd run chose different sources | Yes. Topic followed in chat used by the digest; 2nd run mostly chose different sources |
| Debugging / tracing | not compared | not compared |
| Production build and run (`build` then `start`, self-hosted, no Vercel) | Works. Needed: a login (production is closed by default) and a custom memory storage backend. Schedule compiled in; timer not waited on | Works. Needed: nothing for it to run, but the build shipped my dev database until I moved data paths out of `public/`. API is open by default |

## Build notes so far

Observed while building, not benchmarks:

- **Setup:** eve worked right after `init`. Mastra needed a storage package (`@mastra/libsql`) and a memory package before approval and memory would work.
- **Chat UI:** eve ships a terminal UI. Mastra's chat is the web Studio.
- **Registration:** eve finds the agent, tools and schedule from folders. Mastra needs the agent registered in code, and the schedule created at startup for a code-defined agent.
- **Non-gateway models:** eve needed `modelContextWindowTokens` set and the `@ai-sdk/google` package, because its model catalog is the Vercel AI Gateway. Mastra took a `google/gemini-3.5-flash-lite` model string with no extra package.
- **Approval:** one flag on the tool in Mastra (`requireApproval`), a policy helper in eve (`approval: always()`).
- **Memory in schedules:** eve's `byPrincipal` memory scope turns memory off for scheduled runs, so a fixed scope is needed. Mastra's scheduled run needs a thread and resource ID to get any memory.

Found by running it:

- **Mastra threaded schedules need the thread to exist.** The first manual fire failed with `thread "daily-digest" not found`. Fix: create the thread at startup before registering the schedule.
- **The model doesn't know today's date.** Mastra's first digest was headed 2025-12-19 and returned stale news; fix: build the instructions with the current date. eve's agent ran its built-in `date` command with a stronger model, but the lite Gemini model guessed "June 7, 2026" in two digests, so eve now has `agent/instructions/today.ts` (a `defineDynamic` instruction). After that the lite model searched for the right month.
- **The lite model sometimes skips tools.** In one Mastra digest run it replied "Done" without calling any tool, because the shared `daily-digest` thread already held an earlier digest. The next run called every tool. A digest costs about 5 to 7 model requests in eve and about the same in Mastra.
- **Lite digests are thin.** The items are often evergreen articles rather than news, and index pages such as `nextjs.org/blog` can be recorded as "reported", which then blocks them as a source.
- **Mastra copies `src/mastra/public` into the build, and `mastra dev` runs from there.** Relative paths (`notes/`, `digests/`, `mastra.db`) landed in that folder, so `mastra build` shipped my dev database, notes and digests inside `.mastra/output`. Fix: `src/mastra/paths.ts` resolves data from the project root (`APP_DATA_ROOT` overrides it), and `public/` stays empty. Check your build output for stray data before deploying any app.
- **eve production is closed by default.** `eve start` returned 401 to every request until an authenticator was set. `agent/channels/eve.ts` now accepts an optional shared username and password (`EVE_BASIC_AUTH_USER`, `EVE_BASIC_AUTH_PASSWORD`); with them unset, production stays closed. Mastra's API answered `GET /api/schedules` with no credentials, so put auth in front of it before exposing it.
- **eve file memory needs a storage backend outside Vercel and `eve dev`.** Dev uses in-memory storage (lost on restart), and `eve start` failed the turn with `fileMemory() requires an explicit backend`. `agent/lib/local-file-backend.ts` (about 50 lines) stores the memory document in `.data/memory`, so memory survives restarts in dev and production. Mastra's local SQLite storage needed no equivalent.
- **eve dev and eve start share one local store** (`.eve/.workflow-data`). Starting the production server replayed old dev sessions and logged errors for them; deleting the folder fixed it.
- **Both production servers kept state across a restart:** an approval left pending was approved after killing and restarting, and eve's memory was still there. The digest ran on the built Mastra server; for eve the cron `0 8 * * *` is compiled into the build, but I did not wait for the timer.
- **eve has built-in tools** (`bash`, `web_fetch`) that overlap with some custom ones. The model sometimes used `web_fetch` instead of `fetch_url`.
- **Digest quality is limited by the free model and search:** the "AI agent frameworks" topic returned security news in one eve run, and Mastra's second run reused the `blog.rust-lang.org` index URL, whose content changes, so URL-based dedupe is imperfect.
- **eve restart:** without `--resume`, a session from an earlier `eve dev` run stays dormant (per its docs). I only tested with the flag.
- **Not verified:** whether Mastra Studio keeps the shared `owner` memory ID. All Mastra tests passed the ID explicitly through the API.

## Roadmap

- Telegram (or Slack) channel in both apps.
- A real deploy for each (Vercel for eve, Mastra platform or a container), to extend the deploy row beyond a local `build` and `start`.
- Test the interactive UIs and measure time to first working version.
- Move the digest topics out of the prompt into config.

## Contributing

Issues and pull requests are welcome, especially corrections where a framework would normally be used differently. Keep the two apps behaviourally equivalent: a change to a tool or the instructions in one app should be mirrored in the other. Run `npm run typecheck` in the app you changed (CI runs it for both). See [`AGENTS.md`](AGENTS.md) for the working rules, and each app's own README for where things live.

## Caveats

- Versions tested: eve 1.5.0, `@mastra/core` 1.86.0. Both frameworks move fast, so results apply to those versions.
- Written from each framework's docs and first-time use. If either would be written differently by its maintainers, corrections are welcome.
- Free tiers are rate-limited and models vary in tool-calling quality, which can look like a framework problem when it isn't. The first live runs used an OpenRouter free model, and testing both apps exhausted its daily free limit within a day, so the repo now uses Gemini. Gemini's free tier caps requests per model per day (`GenerateRequestsPerDayPerProjectPerModel-FreeTier`), so `gemini-3.6-flash` and `gemini-3.5-flash` ran out during testing, and `gemini-3.8-flash` and `gemini-3.7-flash` were overloaded. The default is now `gemini-3.5-flash-lite`. On it: eve ran three digests, the second skipped URLs from the first; Mastra ran a digest, kept its memory across restarts and resumed an approval after a restart. Not re-run on Gemini: eve approval on the lite model, and Mastra's chat tools.

## License

MIT
