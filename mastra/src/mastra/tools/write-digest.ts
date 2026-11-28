import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { DIGESTS_DIR } from '../paths'


export const writeDigest = createTool({
  id: 'write_digest',
  description:
    "Write today's digest as markdown to digests/YYYY-MM-DD.md (local date), replacing any existing file for today. Needs no approval so scheduled runs can use it.",
  inputSchema: z.object({ content: z.string().min(1) }),
  execute: async ({ content }) => {
    const date = new Date().toLocaleDateString('sv-SE') // YYYY-MM-DD in local time
    await mkdir(DIGESTS_DIR, { recursive: true })
    const path = join(DIGESTS_DIR, `${date}.md`)
    await writeFile(path, `# Digest for ${date}\n\n${content}\n`, 'utf8')
    return { saved: path }
  },
})
