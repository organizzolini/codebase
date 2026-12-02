import { affirmancyEnvironmentSchema } from "@codebase/affirmancy-core";

/** Start-up validation: database, SearxNG, and optional OpenRouter settings. */
export const environmentSchema = affirmancyEnvironmentSchema.partial({
  OPENROUTER_API_KEY: true,
  OPENROUTER_MODEL: true,
});
