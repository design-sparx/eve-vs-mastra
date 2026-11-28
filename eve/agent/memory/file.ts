import { defineMemory } from "eve/memory";
import { fileMemory } from "eve/memory/file";
import { localFileBackend } from "../lib/local-file-backend";

export default defineMemory({
  description:
    "Long-term memory for the research assistant: followed topics (entries starting 'topic:') and URLs already reported in digests (entries starting 'reported:').",
  // On Vercel, fileMemory() picks Vercel Blob itself. Everywhere else it needs a backend, and
  // eve's dev default is in-memory (lost on restart), so use a local file.
  provider: fileMemory(process.env.VERCEL ? {} : { backend: localFileBackend() }),
  // Single-user app. byPrincipal would switch memory off for scheduled runs, so use one fixed scope.
  scope: "owner",
});
