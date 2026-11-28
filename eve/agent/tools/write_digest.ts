import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineTool } from "eve/tools";
import { z } from "zod";

const DIGESTS_DIR = "digests";

export default defineTool({
  description:
    "Write today's digest as markdown to digests/YYYY-MM-DD.md (local date), replacing any existing file for today. Needs no approval so scheduled runs can use it.",
  inputSchema: z.object({ content: z.string().min(1) }),
  async execute({ content }) {
    const date = new Date().toLocaleDateString("sv-SE"); // YYYY-MM-DD in local time
    await mkdir(DIGESTS_DIR, { recursive: true });
    const path = join(DIGESTS_DIR, `${date}.md`);
    await writeFile(path, `# Digest for ${date}\n\n${content}\n`, "utf8");
    return { saved: path };
  },
});
