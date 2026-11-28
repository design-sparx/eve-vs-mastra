---
cron: "0 8 * * *"
---

Create today's digest.

1. Your memory is recalled for you at the start of this run. Followed topics are the entries starting "topic:". If there are none, save "topic: Next.js" and "topic: AI agent frameworks" with save_memory, then use those. Never look for memory in the sandbox or with shell commands.
2. For each topic, call web_search once (maxResults 3) for news from the last day or two, then read at most one result per topic with fetch_url. Make independent tool calls together in the same step, because each step costs one model request.
3. Skip any item whose URL appears in an entry starting "reported:". Those were in an earlier digest.
4. Call write_digest exactly once with markdown that has one section per topic. Each item is a bullet with a one-line summary and its source URL. If a topic has nothing new, say so in its section. Do not invent items.
5. Save one memory entry per URL you reported, in the form "reported: YYYY-MM-DD <url>". Remove "reported:" entries older than 14 days.
