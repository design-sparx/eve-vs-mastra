import { defineDynamic, defineInstructions } from "eve/instructions";

// Gives the model today's date on every call. Without it the model guesses the date and
// searches for stale news. The Mastra app does the same in its agent instructions.
export default defineDynamic(() =>
  defineInstructions({
    content: `Today's date is ${new Date().toLocaleDateString("sv-SE")}.`,
  }),
);
