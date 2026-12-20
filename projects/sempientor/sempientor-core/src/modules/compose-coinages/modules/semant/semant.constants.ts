import { z } from "zod";

import {
  morphemizeWordInputSchema,
  SEQUENCE_LIMIT,
} from "./modules/morphemize-word/morphemize-word.constants";
import {
  DEFAULT_SEQUENCES,
  SEQUENCE_CEILING,
} from "./modules/synthesize-definitions/synthesize-definitions.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The output formats, Markdown first as the default. */
export const SEMANT_FORMATS = ["markdown", "json"] as const;

/** The most readings of a word one request explores. */
export const SEMANT_MAXIMUM_READINGS = SEQUENCE_CEILING;

/** Senses of one morpheme the Markdown lists before saying how many more. */
export const MARKDOWN_SENSES_SHOWN = 4;

/** Why a reading has no synthesis, besides the reasons synthesis itself gives. */
export const SEMANT_FAILURE_REASONS = {
  quota: "The daily model quota is spent, so nothing was inferred",
} as const;

/** A result's JSON keys in order: word, how answered, answer, cost. */
export const SEMANT_RESULT_KEYS = [
  "word",
  "language",
  "attested",
  "includeDictionary",
  "source",
  "note",
  "dictionary",
  "readings",
  "sequencesFound",
  "truncated",
  "model",
  "version",
  "requests",
  "quotaExhausted",
] as const;

/** The JSON keys of a reading in order. */
export const SEMANT_READING_KEYS = [
  "sequence",
  "stated",
  "affixUsage",
  "morphemes",
  "synthesis",
  "failure",
] as const;

/** The JSON keys of an inferred definition in order. */
export const SEMANT_SYNTHESIS_KEYS = [
  "primary",
  "partOfSpeech",
  "alternatives",
  "commentary",
] as const;

/** What a result says when the word's own reading was left out. */
export const SEMANT_NOTES = {
  dropped:
    "The reading of the word as itself was left out, since its senses are the dictionary's, so inferring from it would be circular",
  none: "The word has no reading other than itself, so nothing was inferred",
} as const;

/** A request: the morphemizer's word and language, readings, the dictionary toggle. */
export const semantInputSchema = morphemizeWordInputSchema
  .extend({
    includeDictionary: z.boolean().default(true),
    limit: z
      .number()
      .int()
      .min(1)
      .max(SEMANT_MAXIMUM_READINGS)
      .default(DEFAULT_SEQUENCES),
    offset: z.number().int().min(0).default(0),
  })
  .refine(({ limit, offset }) => limit + offset < SEQUENCE_LIMIT, {
    error: `The readings to skip and explore, with one more, may be at most ${String(SEQUENCE_LIMIT)}`,
    path: ["offset"],
  });

/** The model needs configuration it does not have. */
export class SemantConfigurationError extends Error {
  constructor(cause: unknown) {
    super(
      "Inferring a definition needs a model: set OPENROUTER_API_KEY and OPENROUTER_MODEL. An attested word needs neither, as its dictionary definitions are returned unless the dictionary is excluded.",
      { cause },
    );
    this.name = "SemantConfigurationError";
  }
}

/** The request failed validation; the message says why in plain lines. */
export class SemantInputError extends Error {
  constructor(error: z.ZodError) {
    super(`Cannot read the request: ${z.prettifyError(error)}`, {
      cause: error,
    });
    this.name = "SemantInputError";
  }
}

/** The model failed in a way the run cannot recover from. */
export class SemantModelError extends Error {
  constructor(cause: unknown) {
    super(
      `The model could not infer a definition: ${cause instanceof Error ? cause.message : String(cause)}`,
      { cause },
    );
    this.name = "SemantModelError";
  }
}
