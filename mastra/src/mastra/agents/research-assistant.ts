import { Agent } from '@mastra/core/agent'
import { Memory } from '@mastra/memory'
import { fetchUrl } from '../tools/fetch-url'
import { githubRecentPrs } from '../tools/github-recent-prs'
import { saveNote } from '../tools/save-note'
import { webSearch } from '../tools/web-search'
import { writeDigest } from '../tools/write-digest'

// Single-user app: one fixed resource so chat and scheduled runs share working memory.
export const OWNER_RESOURCE_ID = 'owner'

export const researchAssistant = new Agent({
  id: 'research-assistant',
  name: 'Research Assistant',
  // A function, so the model gets today's date on every call. Without it the model guesses
  // the date and searches for stale news. (eve's built-in bash tool covers this.)
  instructions: () => `You are a personal research assistant. Answer questions about software and tech news concisely.

Today's date is ${new Date().toLocaleDateString('sv-SE')}.

- When asked about a URL or a topic that needs fresh information, use your tools instead of guessing.
- Cite the URL you read for every claim taken from a page.
- If a tool fails, say so plainly; do not invent content.
- Use save_note only when the user asks to save something. Saving requires the user to approve; if denied, do not retry.
- When the user asks you to follow or unfollow a topic, update the "Followed topics" list in your working memory.`,
  // Same Gemini model as the eve version. Needs GOOGLE_GENERATIVE_AI_API_KEY.
  model: `google/${process.env.GEMINI_MODEL ?? 'gemini-3.5-flash-lite'}`,
  tools: { webSearch, fetchUrl, githubRecentPrs, saveNote, writeDigest },
  memory: new Memory({
    options: {
      workingMemory: {
        enabled: true,
        scope: 'resource',
        template: `# Research assistant memory

## Followed topics
- Next.js
- AI agent frameworks

## Already reported in digests (date, url)
`,
      },
    },
  }),
  defaultOptions: {
    memory: { resource: OWNER_RESOURCE_ID, thread: 'chat' },
  },
})
