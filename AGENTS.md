# eve vs Mastra: agent guide

The same research-assistant agent built twice, in `eve/` and `mastra/`, to compare the two frameworks. Read `README.md` for the purpose, scorecard and build notes. Each app has its own guide: `eve/AGENTS.md` and `mastra/AGENTS.md`. Read the one for the app you are changing.

## Rules

- **Keep the apps equivalent.** A change to a tool, the instructions, the model or the digest prompt in one app must be mirrored in the other. The comparison is only fair if behaviour matches. Framework-specific code is the only thing that may differ.
- **No shared code.** Each app is self-contained and has its own `package.json`, lockfile and `.gitignore`. Do not add a shared package or a root workspace.
- **Same model in both:** `gemini-3.5-flash-lite` through the Google Gemini API (`GOOGLE_GENERATIVE_AI_API_KEY`). Override it with `GEMINI_MODEL` (per app, in `.env.local`); the default lives in `eve/agent/agent.ts` and `mastra/src/mastra/agents/research-assistant.ts`, and the default must be changed in both places or neither. The free tier caps requests per model per day, so spend requests deliberately: no repeated test turns, one digest per app per run. The model was OpenRouter `nvidia/nemotron-3-ultra-550b-a55b:free` earlier; its daily free limit ran out during testing.
- **Record what you observe.** When a run surprises you (a bug, a gotcha, a framework difference), add it to the README's "Build notes". Don't claim anything in the scorecard that you didn't run.
- **Secrets stay local.** Keys live in each app's `.env.local` (ignored). `.env.example` documents them and is committed. Never print key values. `notes/` and `digests/` are ignored.

## Running things

- Install and run one heavy command at a time (typecheck, install, build). Scope it to one app.
- Typecheck: run `npm run typecheck` in the app you changed (CI does the same for both).
- Drive the apps without their UIs. Don't run `eve dev` bare, because it opens an interactive terminal UI.
  - eve: `npx eve dev --no-ui` (API at `http://127.0.0.1:2000`, ready line `[DEV] ready at`). Add `--resume` to recover paused sessions after a restart. Client SDK: `import { Client } from "eve/client"`.
  - Mastra: `npm run dev` (Studio `http://localhost:4111`, API `/api`). Chat via `POST /api/agents/researchAssistant/generate` or `/stream`, with `"memory":{"thread":"chat","resource":"owner"}`. Approve with `/approve-tool-call-generate` (`runId`, `toolCallId`).
- Dev servers never fire cron. Trigger the digest by hand (commands in `README.md`).
- Free-model rate limits show up as `MODEL_CALL_FAILED` or "rate-limited upstream". Wait, or switch to another free tool-capable model in both apps.

## Cleaning up

Stop dev servers before finishing. On Windows, `npm run dev` leaves wrapper processes: find the listener with `netstat -ano | grep :<port>` and kill the process tree with `taskkill //PID <pid> //T //F`. Mastra allows only one dev server per project, and a stale wrapper blocks the next start. Don't leave scratch scripts in the repo.

## Where to read the framework docs

- eve: `eve/node_modules/eve/docs` (start with `README.md`).
- Mastra: `mastra/node_modules/@mastra/core/dist/docs/references`, and `mastra/.agents/skills/mastra`.

## Commits

Fix lint, failing tests and flaky tests in their own commits. Keep the README's scorecard and notes in the same change as the behaviour they describe.
