# eve vs Mastra

The same AI agent built twice, once with [eve](https://github.com/vercel/eve) and once with [Mastra](https://mastra.ai), so you can compare what each framework takes to build and run it.

This is a comparison, not a benchmark of model quality and not a verdict. Both versions use the same free model, the same instructions and the same tool logic. Only the framework code differs.

> **Status:** both versions build and typecheck. Neither has been run end to end against a live model yet, so the scorecard below is empty on purpose. Results will be filled in from real runs.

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

To be filled from real runs.

| Criterion | eve | Mastra |
|---|---|---|
| Time to first working version | | |
| Lines of code written | | |
| Approval pause works | | |
| Survives kill/restart while paused | | |
| Scheduled digest | | |
| Memory across sessions | | |
| Debugging / tracing | | |
| Deploy steps | | |

## Build notes so far

Observed while building, not benchmarks:

- **Setup:** eve worked right after `init`. Mastra needed a storage package (`@mastra/libsql`) and a memory package before approval and memory would work.
- **Chat UI:** eve ships a terminal UI. Mastra's chat is the web Studio.
- **Registration:** eve finds the agent, tools and schedule from folders. Mastra needs the agent registered in code, and the schedule created at startup for a code-defined agent.
- **Other models:** eve needed `modelContextWindowTokens` set for an OpenRouter model, because its catalog is the Vercel AI Gateway. Mastra took an `openrouter/...` model string with no extra provider package.
- **Approval:** one flag on the tool in Mastra (`requireApproval`), a policy helper in eve (`approval: always()`).
- **Memory in schedules:** eve's `byPrincipal` memory scope turns memory off for scheduled runs, so a fixed scope is needed. Mastra's scheduled run needs a thread and resource ID to get any memory.

## Caveats

- Versions tested: eve 1.5.0, `@mastra/core` 1.86.0. Both frameworks move fast, so results apply to those versions.
- Written from each framework's docs and first-time use. If either would be written differently by its maintainers, corrections are welcome as issues or pull requests.
- Free models are rate-limited and vary in tool-calling quality, which can look like a framework problem when it isn't.

## License

MIT
