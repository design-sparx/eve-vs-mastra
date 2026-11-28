# Mastra app: agent guide

This is the Mastra half of the eve vs Mastra comparison. Read the root `AGENTS.md` first. This app must stay behaviourally equivalent to `../eve`.

## Layout

```text
src/mastra/
├── index.ts                    # Mastra instance, storage, digest schedule + thread setup
├── agents/research-assistant.ts # agent: model, instructions, tools, memory
└── tools/                      # web-search, fetch-url, github-recent-prs, save-note, write-digest
```

## Facts that are easy to get wrong

- **The agent is registered in code** (`new Mastra({ agents })`), and the digest schedule is created at startup in `index.ts` through `mastra.schedules`. A threaded schedule needs its thread to exist first, which `ensureDigestSchedule` creates. A schedule that already exists is not updated, so after changing the digest prompt, delete the stored schedule (or `mastra.db`).
- **Memory only works with a thread and resource.** The agent pins resource `owner` in `defaultOptions.memory`, and the schedule uses the same resource. A call with no thread gets no memory. Pass `memory: { thread, resource: "owner" }` when calling the API.
- **Instructions are a function** so the model gets today's date. Don't turn them back into a plain string.
- **Approval:** `save_note` has `requireApproval: true`. Approvals need the storage adapter in `index.ts` (snapshot state). `write_digest` has no approval on purpose, because it runs unattended.
- **File paths:** never use relative paths for runtime data. `mastra dev` runs from `src/mastra/public` and `mastra build` copies that folder into the deployable output, so data written there ships with the build. `src/mastra/paths.ts` resolves `notes/`, `digests/` and `.data/mastra.db` from the project root; use it for any new file output.
- **The model** is the string `google/gemini-3.5-flash-lite`; it reads `GOOGLE_GENERATIVE_AI_API_KEY` from `.env.local`.
- TypeScript here has `"types": ["node"]` in `tsconfig.json` because TypeScript 6 no longer includes Node types automatically.

## Docs and skills

- Mastra docs ship in `node_modules/@mastra/core/dist/docs/references`. Trust them over memory; the API changes quickly.
- `.agents/skills/` and `.claude/skills/` hold the Mastra skills installed by the scaffold. Keep them; they are agent documentation for this app.

## Check your change

Run `npx tsc --noEmit`. For behaviour, start `npm run dev`, call the API as the root guide describes, and stop the server afterwards.
