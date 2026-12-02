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

/**
 * The most characters of one source that go to the model. The Python pipeline sized
 * it for a 128k-token window at about four characters a token: twelve sources
 * of 32,000 characters are about 96,000 tokens, so the whole research stays
 * under the window with room for the prompt and the answer.
 */
export const RESEARCH_MAXIMUM_CHARACTERS_PER_SOURCE = 32_000;

/**
 * A page with less text than this is a stub, a redirect or a bot-challenge page,
 * not a source: skipped, not passed to the model. The Python pipeline skipped only
 * empty text; the extractor re-test found 244-character stub pages that it
 * would have kept.
 */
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
