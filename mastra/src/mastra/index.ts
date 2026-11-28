import { Mastra } from '@mastra/core/mastra'
import { LibSQLStore } from '@mastra/libsql'
import { OWNER_RESOURCE_ID, researchAssistant } from './agents/research-assistant'
import { DB_URL } from './paths'

export const mastra = new Mastra({
  agents: { researchAssistant },
  // Needed for tool-approval snapshots, memory and schedules. Local file, survives restarts.
  storage: new LibSQLStore({ id: 'mastra-storage', url: DB_URL }),
})

const DIGEST_SCHEDULE_ID = 'daily-digest'
const DIGEST_THREAD_ID = 'daily-digest'

const DIGEST_PROMPT = `Create today's digest.

1. Your working memory is already in your context. Followed topics are the "Followed topics" list in it. Never look for memory with shell commands.
2. For each topic, call web_search once (maxResults 3) for news from the last day or two, then read at most one result per topic with fetch_url. Make independent tool calls together in the same step, because each step costs one model request.
3. Skip any item whose URL is listed under "Already reported in digests". Those were in an earlier digest.
4. Call write_digest exactly once with markdown that has one section per topic. Each item is a bullet with a one-line summary and its source URL. If a topic has nothing new, say so in its section. Do not invent items.
5. Add one line per URL you reported to "Already reported in digests", in the form "YYYY-MM-DD <url>". Remove lines older than 14 days.`

// Mastra has no file convention for code-defined agents, so register the schedule at startup.
// Idempotent: skipped when the stored schedule already exists.
async function ensureDigestSchedule() {
  // A threaded schedule fails with `thread "..." not found` unless the thread exists.
  const memory = await researchAssistant.getMemory()
  if (memory && !(await memory.getThreadById({ threadId: DIGEST_THREAD_ID }))) {
    await memory.createThread({
      threadId: DIGEST_THREAD_ID,
      resourceId: OWNER_RESOURCE_ID,
      title: 'Daily digest',
    })
  }

  // Keep the stored prompt in sync with this file; a stored schedule is not re-read from code.
  const existing = await mastra.schedules.get(DIGEST_SCHEDULE_ID)
  if (existing) {
    if (!('prompt' in existing) || existing.prompt !== DIGEST_PROMPT) {
      await mastra.schedules.update(DIGEST_SCHEDULE_ID, { prompt: DIGEST_PROMPT })
    }
    return
  }
  await mastra.schedules.create({
    id: DIGEST_SCHEDULE_ID,
    agentId: 'researchAssistant',
    cron: '0 8 * * *',
    prompt: DIGEST_PROMPT,
    name: 'Daily digest',
    // Threaded so the run reads and writes the same working memory as chat.
    threadId: DIGEST_THREAD_ID,
    resourceId: OWNER_RESOURCE_ID,
  })
}

ensureDigestSchedule().catch((error) => console.error('Failed to register digest schedule', error))
