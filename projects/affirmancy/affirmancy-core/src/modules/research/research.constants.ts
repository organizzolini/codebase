import { z } from "zod";

import { DATABASE_ENVIRONMENT_SHAPE } from "@codebase/affirmancy-db";
import { inferenceEnvironmentSchema } from "@codebase/inference";

// 🔐 Private Constants

// 🔑 Public Constants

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

/** Characters of one source sent to the model. */
export const RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE = 32_000;

/** Pages with less text are stubs, not sources. */
export const RESEARCH_MINIMUM_CHARACTERS_PER_SOURCE = 200;

/** Between two sources in the rendered document. */
export const RESEARCH_SOURCE_SEPARATOR = "\n\n---\n\n";

// cspell:ignore srsltid fbclid gclid

/** Address parameters that only track a visitor: the same page without them. */
export const TRACKING_PARAMETER_PATTERN = /^(?:utm_.*|srsltid|fbclid|gclid)$/iu;

/** The research found no page it could read. */
export class NoSourcesError extends Error {
  constructor(query: string) {
    super(`No content could be extracted for query: ${query}`);
    this.name = "NoSourcesError";
  }
}
