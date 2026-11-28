import { defineTool } from "eve/tools";
import { z } from "zod";

const MAX_CHARS = 12_000;

export default defineTool({
  description: "Fetch a web page by URL and return its text content (truncated).",
  inputSchema: z.object({ url: z.url() }),
  async execute({ url }) {
    const res = await fetch(url, { headers: { "user-agent": "research-assistant" } });
    if (!res.ok) {
      return { url, error: `HTTP ${res.status}` };
    }
    const html = await res.text();
    const text = html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, "")
      .replace(/<[^>]+>/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    return { url, text: text.slice(0, MAX_CHARS), truncated: text.length > MAX_CHARS };
  },
});
