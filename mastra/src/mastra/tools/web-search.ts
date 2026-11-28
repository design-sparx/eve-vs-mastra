import { createTool } from '@mastra/core/tools'
import { z } from 'zod'

export const webSearch = createTool({
  id: 'web_search',
  description: 'Search the web and return the top results (title, url, snippet).',
  inputSchema: z.object({
    query: z.string().min(1),
    maxResults: z.number().int().min(1).max(10).default(5),
  }),
  execute: async ({ query, maxResults }) => {
    const apiKey = process.env.TAVILY_API_KEY
    if (!apiKey) {
      return { query, error: 'TAVILY_API_KEY is not set' }
    }
    const res = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${apiKey}` },
      body: JSON.stringify({ query, max_results: maxResults }),
    })
    if (!res.ok) {
      return { query, error: `HTTP ${res.status}` }
    }
    const data = (await res.json()) as {
      results: { title: string; url: string; content: string }[]
    }
    return {
      query,
      results: data.results.map(({ title, url, content }) => ({ title, url, snippet: content })),
    }
  },
})
