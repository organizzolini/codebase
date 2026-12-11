import { z } from "zod";

import { MAXIMUM_DESCRIPTION_LENGTH } from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The output formats, Markdown first as the default. */
export const SYNTAX_FORMATS = ["markdown", "json"] as const;

/** The most candidates one request shows. */
export const SYNTAX_MAXIMUM_LIMIT = 10;

/** The candidates shown when a call does not say. */
export const SYNTAX_DEFAULT_LIMIT = 5;

/** Why there is nothing to show, in words. */
export const SYNTAX_REASON_MESSAGES = {
  "no-affixes":
    "No affix morpheme matched the description, so no word can be composed.",
  "no-composable":
    "The matched affixes cannot be joined to the matched roots, so no word can be composed.",
  "no-embeddings":
    "No sense is embedded by the configured model, so nothing can be matched: embed the senses first.",
  "no-matches": "No morpheme sense lies near the description.",
  "no-roots":
    "No root morpheme matched the description, so no word can be composed.",
  "none-left":
    "Candidates were composed, but each was dropped: its meaning is already carried by another word, or it is an existing word and the dictionary was excluded.",
  "quota-exhausted":
    "The daily model quota is spent, so the description could not be embedded.",
} as const;

/** The roots and the affixes asked of the matcher, each. */
export const SYNTAX_MATCHES_ASKED = 10;

/** What a result says when a model step was skipped. */
export const SYNTAX_NOTES = {
  commentaryFailed:
    "The model could not write commentary, so the candidates are listed without it",
  commentaryQuota:
    "The daily model quota is spent, so the candidates are listed without commentary",
  meaningFailed:
    "The model could not check meaning, so no candidate was checked against the meaning of existing words",
  meaningNoVerdict:
    "The model checked meaning but its reply gave a verdict for no candidate, so none was checked against the meaning of existing words",
  meaningQuota:
    "The daily model quota is spent, so no candidate was checked against the meaning of existing words",
} as const;

/** The approximations of the scores, said under every Markdown answer. */
export const SYNTAX_APPROXIMATIONS = [
  "Sound is scored from the first clean pronunciation of each part's word joined end to end, so changes where the parts meet are ignored: it is approximate.",
  "Meaning is checked against existing words by a model for only the best fitting candidates, so an unchecked candidate is not known to be free of a rival word.",
  "An affix is applied through its heaviest induced sense, shown beside it, while its similarity is that of the nearest dictionary entry to the description.",
  "Reach is how widely the affixes are used, a weak signal; a coinage is a suggestion, not a verdict, and its commentary is advisory, not history.",
] as const;

/** A result's JSON keys in order: request, how answered, answer. */
export const SYNTAX_RESULT_KEYS = [
  "description",
  "language",
  "includeDictionary",
  "reason",
  "meaningJudged",
  "quotaExhausted",
  "notes",
  "composed",
  "eligible",
  "truncated",
  "blocked",
  "model",
  "version",
  "candidates",
] as const;

/** The JSON keys of a candidate in order. */
export const SYNTAX_CANDIDATE_KEYS = [
  "rank",
  "form",
  "attested",
  "occupants",
  "corpusOccurrences",
  "parts",
  "scores",
  "flags",
  "rationale",
  "commentary",
  "commentaryFailure",
] as const;

/** The JSON keys of a part in order. */
export const SYNTAX_PART_KEYS = [
  "form",
  "kind",
  "gloss",
  "definition",
  "similarity",
  "memberCount",
] as const;

/** The JSON keys of the scores in order. */
export const SYNTAX_SCORE_KEYS = ["combined", "fit", "sound", "reach"] as const;

/** The JSON keys of the flags in order. */
export const SYNTAX_FLAG_KEYS = [
  "belowFloor",
  "blockedByMeaning",
  "soundScored",
] as const;

/** A request: description, language, dictionary toggle, limit. */
export const syntaxInputSchema = z.strictObject({
  description: z.string().trim().min(1).max(MAXIMUM_DESCRIPTION_LENGTH),
  includeDictionary: z.boolean().default(true),
  language: z.string().min(1).default("en"),
  limit: z.int().min(1).max(SYNTAX_MAXIMUM_LIMIT).default(SYNTAX_DEFAULT_LIMIT),
});

/** The models need configuration they do not have. */
export class SyntaxConfigurationError extends Error {
  constructor(cause: unknown) {
    super(
      "Coining words needs models: set OPENROUTER_API_KEY, OPENROUTER_EMBEDDING_MODEL and OPENROUTER_MODEL.",
      { cause },
    );
    this.name = "SyntaxConfigurationError";
  }
}

/** The request failed validation; the message says why in plain lines. */
export class SyntaxInputError extends Error {
  constructor(error: z.ZodError) {
    super(`Cannot read the request: ${z.prettifyError(error)}`, {
      cause: error,
    });
    this.name = "SyntaxInputError";
  }
}
