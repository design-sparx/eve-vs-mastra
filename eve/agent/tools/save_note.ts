import { mkdir, writeFile } from "node:fs/promises";
import { join } from "node:path";
import { defineTool } from "eve/tools";
import { always } from "eve/tools/approval";
import { z } from "zod";

const NOTES_DIR = "notes";

const slugify = (title: string) =>
  title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "note";

export default defineTool({
  description:
    "Save a markdown note to the notes/ folder. The user is asked to approve every save.",
  inputSchema: z.object({
    title: z.string().min(1).max(120),
    content: z.string().min(1),
  }),
  approval: {
    request: always(),
    prompt: ({ input }) => `Save note "${input.title}" (${input.content.length} chars) to notes/?`,
  },
  async execute({ title, content }) {
    await mkdir(NOTES_DIR, { recursive: true });
    const path = join(NOTES_DIR, `${slugify(title)}.md`);
    await writeFile(path, `# ${title}\n\n${content}\n`, "utf8");
    return { saved: path };
  },
});
