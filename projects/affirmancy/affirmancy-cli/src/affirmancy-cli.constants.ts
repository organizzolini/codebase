import { affirmancyEnvironmentSchema } from "@codebase/affirmancy-core";

// 🔐 Private Constants

// 🔑 Public Constants

/** Start-up validation: database, SearxNG, and optional OpenRouter settings. */
export const environmentSchema = affirmancyEnvironmentSchema.partial({
  OPENROUTER_API_KEY: true,
  OPENROUTER_MODEL: true,
});

/** Starts the variable that stands in for a flag: `--limit` is `AFFIRMANCY_LIMIT`. */
export const INPUT_VARIABLE_PREFIX = "AFFIRMANCY_";

/** Each command's flags, by long name. */
export const COMMAND_FLAGS = {
  "generate-affirmations": ["grammar", "subject", "type"],
  seed: [],
  thread: ["format", "messages"],
  threads: ["kind", "limit", "subject"],
} as const;
