import { z } from "zod";

import { DATABASE_ENVIRONMENT_SHAPE } from "@codebase/affirmancy-db";
import { inferenceEnvironmentSchema } from "@codebase/inference";

// ♟️ Constants

/** The host the compose stack publishes SearxNG on (`SEARXNG_BASE_URL` there). */
export const SEARXNG_DEFAULT_HOST = "http://localhost:8889";

/** The environment the research module reads: where SearxNG answers. */
export const searxngEnvironmentSchema = z.object({
  SEARXNG_HOST: z.url().default(SEARXNG_DEFAULT_HOST),
});

/** Everything the pipeline reads: database, OpenRouter and SearxNG. */
export const affirmancyEnvironmentSchema = z.object({
  ...DATABASE_ENVIRONMENT_SHAPE,
  ...inferenceEnvironmentSchema.shape,
  ...searxngEnvironmentSchema.shape,
});
