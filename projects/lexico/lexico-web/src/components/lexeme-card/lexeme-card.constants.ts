import type { LexemePart } from "./lexeme-card.types";

// 🔐 Private Constants

// 🔑 Public Constants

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
