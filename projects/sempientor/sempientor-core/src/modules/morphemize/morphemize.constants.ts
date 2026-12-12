import { z } from "zod";

// 🔐 Private Constants

// 🔑 Public Constants

/** The only language morphemized; its entries' other templates are ignored. */
export const MORPHEMIZE_LANGUAGE = "en";

/** Prefixes each morphemize checkpoint name, apart from ingestion's own. */
export const MORPHEMIZE_CHECKPOINT_PREFIX = "morphemization:";

/** The fewest morphemes a template needs to count as a decomposition. */
export const MIN_MORPHEMES = 2;

/** A run that has written nothing, which batches add up from. */
export const EMPTY_MORPHEMIZE_SUMMARY = {
  decomposed: 0,
  entriesRead: 0,
  linesRead: 0,
  malformed: 0,
  morphemizationsWritten: 0,
  otherLanguage: 0,
  partsWritten: 0,
  resumedFrom: 0,
  unmatched: 0,
  unmorphemized: 0,
} as const;

/** Template names mapped to the decomposition shape each states. */
export const DECOMPOSITION_TEMPLATES: Readonly<Record<string, string>> = {
  af: "affix",
  affix: "affix",
  circumfix: "circumfix",
  com: "compound",
  compound: "compound",
  con: "confix",
  confix: "confix",
  infix: "infix",
  pre: "prefix",
  prefix: "prefix",
  suf: "suffix",
  suffix: "suffix",
};

/** The kaikki.org entry fields morphemization reads; the rest are dropped. */
export const morphemizeEntrySchema = z.object({
  etymology_number: z.coerce.number().int().nonnegative().optional(),
  etymology_templates: z
    .array(
      z.object({
        args: z.record(z.string(), z.coerce.string()),
        name: z.string(),
      }),
    )
    .optional(),
  lang_code: z.string(),
  pos: z.string().min(1),
  word: z.string().min(1),
});
