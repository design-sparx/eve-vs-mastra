import { defineMemory } from "eve/memory";
import { fileMemory } from "eve/memory/file";

export default defineMemory({
  description:
    "Long-term memory for the research assistant: followed topics (entries starting 'topic:') and URLs already reported in digests (entries starting 'reported:').",
  provider: fileMemory(),
  // Single-user app. byPrincipal would switch memory off for scheduled runs, so use one fixed scope.
  scope: "owner",
});
