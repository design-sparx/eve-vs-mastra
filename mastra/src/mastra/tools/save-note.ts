import { mkdir, writeFile } from 'node:fs/promises'
import { join } from 'node:path'
import { createTool } from '@mastra/core/tools'
import { z } from 'zod'
import { NOTES_DIR } from '../paths'


const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 60) || 'note'

export const saveNote = createTool({
  id: 'save_note',
  description: 'Save a markdown note to the notes/ folder. The user is asked to approve every save.',
  inputSchema: z.object({
    title: z.string().min(1).max(120),
    content: z.string().min(1),
  }),
  requireApproval: true,
  execute: async ({ title, content }) => {
    await mkdir(NOTES_DIR, { recursive: true })
    const path = join(NOTES_DIR, `${slugify(title)}.md`)
    await writeFile(path, `# ${title}\n\n${content}\n`, 'utf8')
    return { saved: path }
  },
})
