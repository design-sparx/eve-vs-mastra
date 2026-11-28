import { defineAgent } from "eve";
import { createOpenRouter } from "@openrouter/ai-sdk-provider";

const openrouter = createOpenRouter({ apiKey: process.env.OPENROUTER_API_KEY });

export default defineAgent({
  model: openrouter("nvidia/nemotron-3-ultra-550b-a55b:free"),
  // OpenRouter models aren't in the AI Gateway catalog, so eve needs the window size.
  modelContextWindowTokens: 1_000_000,
});
