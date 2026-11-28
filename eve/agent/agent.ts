import { defineAgent } from "eve";
import { createGoogleGenerativeAI } from "@ai-sdk/google";

const google = createGoogleGenerativeAI({ apiKey: process.env.GOOGLE_GENERATIVE_AI_API_KEY });

export default defineAgent({
  model: google(process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite"),
  // Direct provider models aren't in the AI Gateway catalog, so eve needs the window size.
  modelContextWindowTokens: 1_048_576,
});
