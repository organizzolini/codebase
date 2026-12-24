import * as z from "zod/mini";

import type { LexemeMatchKind, LexemePart } from "./lexeme-card.types";

// 🔐 Private Constants

// 🔑 Public Constants

/** What the API answered with instead of data. */
export class ApiError extends Error {
  constructor(message: string, code: string | undefined) {
    super(message);
    this.code = code;
    this.name = "ApiError";
  }

  /** The code the API gave, such as `NOT_FOUND`. */
  readonly code: string | undefined;
}

/**
 * Where the lexico API serves GraphQL when `LEXICO_API_URL` is not set.
 */
export const DEFAULT_LEXICO_API_URL = "http://localhost:5003/graphql";

/** The address `LEXICO_API_URL` gives, else the default. */
export const lexicoApiUrlSchema = z._default(
  z.url({
    error: "LEXICO_API_URL must be an http or https address.",
    protocol: /^https?$/u,
  }),
  DEFAULT_LEXICO_API_URL,
);

/** The parts a card shows unless told which. */
export const DEFAULT_PARTS: ReadonlySet<LexemePart> = new Set([
  "etymology",
  "inflected-forms",
  "inflection",
  "principal-parts",
  "pronunciation",
  "translations",
]);

/** The grammatical fields of a form row, in reading order. */
export const READING_FIELDS = [
  "mood",
  "voice",
  "tense",
  "case",
  "number",
  "person",
  "gender",
  "degree",
] as const;

/** Match kind an API tier without a score stands for. */
export const MATCH_KINDS: Readonly<Partial<Record<string, LexemeMatchKind>>> = {
  ENCLITIC: "enclitic",
  LEMMA_EXACT: "exact-lemma",
  MEANING: "meaning",
  TRANSLATION_EXACT: "translation-exact",
  TRANSLATION_PREFIX: "translation-prefix",
  WORD_EXACT: "exact-form",
};
