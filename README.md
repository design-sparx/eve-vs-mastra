# eve vs Mastra

The same AI agent built twice, once with [eve](https://github.com/vercel/eve) and once with [Mastra](https://mastra.ai), so you can compare what each framework takes to build and run it.

This is a comparison, not a benchmark of model quality and not a verdict. Both versions use the same free model, the same instructions and the same tool logic. Only the framework code differs.

> **Status:** both versions were run live (chat, all four tools, approval, restart, digest, memory) against the free model, driven through each framework's HTTP API. Not yet tested: the interactive UIs (eve's terminal UI, Mastra Studio), production builds, deployment, and Telegram/Slack.

## The agent

A personal research assistant:

1. Chats in a terminal or web UI.
2. Tools: web search (Tavily), read a URL, list recent pull requests of a public GitHub repo.
3. Asks for your approval before saving a note to `notes/`.
4. Writes a daily digest to `digests/YYYY-MM-DD.md` on a schedule (8am).
5. Remembers followed topics and already-reported URLs across days, so digests don't repeat items.

Planned next: a Telegram or Slack channel.

## Layout

| Folder | Framework | Chat interface |
|---|---|---|
| [`eve/`](eve) | eve | Terminal UI (`npm run dev`) |
| [`mastra/`](mastra) | Mastra | Mastra Studio in the browser (`npm run dev`) |

The two projects share no code. Each is self-contained.

## Run it

You need Node 22+ and three things:

- `OPENROUTER_API_KEY`: a free OpenRouter key. Both use the free model `nvidia/nemotron-3-ultra-550b-a55b:free`, which is rate-limited and may be swapped for another free tool-capable model.
- `TAVILY_API_KEY`: a free Tavily key, for web search.
- GitHub: no key needed; the tool uses the public API.

Each app has a `.env.example` that explains what each key is for. Copy it to `.env.local`, fill it in, then:

```bash
cd eve      # or: cd mastra
cp .env.example .env.local   # then edit .env.local
npm install
npm run dev
```

Neither dev server fires schedules on a timer. Trigger the digest by hand:

- eve: `curl -X POST http://localhost:2000/eve/v1/dev/schedules/daily-digest`
- Mastra: `curl http://localhost:4111/api/schedules` to find the id, then `curl -X POST http://localhost:4111/api/schedules/<id>/run`

## Scorecard

From one live run of each, driven through the HTTP APIs, dev servers only.

| Criterion | eve | Mastra |
|---|---|---|
| Time to first working version | not measured | not measured |
| Lines of code written (agent files, tools, schedule, memory) | ~204 | ~246 |
| Approval pause works | Yes. Custom prompt shown, nothing written until approved | Yes. Generic prompt (tool name and args), nothing written until approved |
| Survives kill/restart while paused | Yes, but only when restarted with `eve dev --resume` | Yes. Approve after restart; the pending run persisted in the local SQLite file |
| Scheduled digest | Yes, fired via the dev route | Yes, after fixing a bug (see below), fired via the schedules API |
| Memory across sessions | Yes. Topics and reported URLs saved; 2nd run chose different sources | Yes. Topic followed in chat used by the digest; 2nd run mostly chose different sources |
| Debugging / tracing | not compared | not compared |
| Deploy steps | not tested | not tested |

## Build notes so far

Observed while building, not benchmarks:

- **Setup:** eve worked right after `init`. Mastra needed a storage package (`@mastra/libsql`) and a memory package before approval and memory would work.
- **Chat UI:** eve ships a terminal UI. Mastra's chat is the web Studio.
- **Registration:** eve finds the agent, tools and schedule from folders. Mastra needs the agent registered in code, and the schedule created at startup for a code-defined agent.
- **Other models:** eve needed `modelContextWindowTokens` set for an OpenRouter model, because its catalog is the Vercel AI Gateway. Mastra took an `openrouter/...` model string with no extra provider package.
- **Approval:** one flag on the tool in Mastra (`requireApproval`), a policy helper in eve (`approval: always()`).
- **Memory in schedules:** eve's `byPrincipal` memory scope turns memory off for scheduled runs, so a fixed scope is needed. Mastra's scheduled run needs a thread and resource ID to get any memory.

Found by running it:

- **Mastra threaded schedules need the thread to exist.** The first manual fire failed with `thread "daily-digest" not found`. Fix: create the thread at startup before registering the schedule.
- **Mastra doesn't know today's date.** The first digest was headed 2025-12-19 and returned stale news. Fix: build the instructions with the current date. eve's agent ran its built-in `date` command instead.
- **Mastra dev runs from `src/mastra/public`.** Relative paths (`notes/`, `digests/`, `mastra.db`) land there, not in the project root. They are git-ignored and not served over HTTP in dev, but that folder is copied into the build output, so use absolute paths before deploying.
- **eve has built-in tools** (`bash`, `web_fetch`) that overlap with some custom ones. The model sometimes used `web_fetch` instead of `fetch_url`.
- **Digest quality is limited by the free model and search:** the "AI agent frameworks" topic returned security news in one eve run, and Mastra's second run reused the `blog.rust-lang.org` index URL, whose content changes, so URL-based dedupe is imperfect.
- **eve restart:** without `--resume`, a session from an earlier `eve dev` run stays dormant (per its docs). I only tested with the flag.
- **Not verified:** whether Mastra Studio keeps the shared `owner` memory ID. All Mastra tests passed the ID explicitly through the API.

## Caveats

- Versions tested: eve 1.5.0, `@mastra/core` 1.86.0. Both frameworks move fast, so results apply to those versions.
- Written from each framework's docs and first-time use. If either would be written differently by its maintainers, corrections are welcome as issues or pull requests.
- Free models are rate-limited and vary in tool-calling quality, which can look like a framework problem when it isn't.

## License

MIT
