import * as z from "zod/mini";

import { createApiReader } from "@codebase/presentation";

import type { LexemeMatchKind, LexemePart } from "./lexeme-card.types";

// 🔐 Private Constants

// 🔑 Public Constants

/**
 * Where the lexico API serves GraphQL when `VITE_LEXICO_API_URL` is not set.
 */
export const DEFAULT_LEXICO_API_URL = "http://localhost:5003/graphql";

/** The address `VITE_LEXICO_API_URL` gives, else the default. */
export const lexicoApiUrlSchema = z._default(
  z.url({
    error: "VITE_LEXICO_API_URL must be an http or https address.",
    protocol: /^https?$/u,
  }),
  DEFAULT_LEXICO_API_URL,
);

/** Milliseconds any other read is waited for: the API's longest wait. */
export const READ_TIME_LIMIT = 30_000;

/** Posts a typed document to the lexico API. */
export const queryApi = createApiReader({
  url: lexicoApiUrlSchema.parse(import.meta.env["VITE_LEXICO_API_URL"]),
});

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
