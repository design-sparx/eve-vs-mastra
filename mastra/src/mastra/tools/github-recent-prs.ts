import { createTool } from '@mastra/core/tools'
import { z } from 'zod'

const repoPart = z.string().regex(/^[\w.-]+$/)

export const githubRecentPrs = createTool({
  id: 'github_recent_prs',
  description: 'List the most recently updated pull requests of a public GitHub repository (read-only).',
  inputSchema: z.object({
    owner: repoPart,
    repo: repoPart,
    limit: z.number().int().min(1).max(30).default(10),
  }),
  execute: async ({ owner, repo, limit }) => {
    const url = `https://api.github.com/repos/${owner}/${repo}/pulls?state=all&sort=updated&direction=desc&per_page=${limit}`
    const res = await fetch(url, {
      headers: { accept: 'application/vnd.github+json', 'user-agent': 'research-assistant' },
    })
    if (!res.ok) {
      return { owner, repo, error: `HTTP ${res.status}` }
    }
    const prs = (await res.json()) as {
      number: number
      title: string
      state: string
      draft: boolean
      merged_at: string | null
      updated_at: string
      html_url: string
      user: { login: string } | null
    }[]
    return {
      owner,
      repo,
      pullRequests: prs.map((pr) => ({
        number: pr.number,
        title: pr.title,
        state: pr.merged_at ? 'merged' : pr.state,
        draft: pr.draft,
        author: pr.user?.login ?? null,
        updatedAt: pr.updated_at,
        url: pr.html_url,
      })),
    }
  },
})
