import { z } from "zod";

import { MAXIMUM_DESCRIPTION_LENGTH } from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.constants";

// 🔐 Private Constants

// 🔑 Public Constants

/** The most results of one base word or one affix sense, among the ones shown while others remain. */
export const DIVERSITY_CAP = 2;

/** The score of a result that matches no stored reading, the unjudged rating a reading starts with. */
export const UNREAD_SCORE = 0.5;

// $1 is the language and $2 the forms of the parts; a part's id and kind name it in a reading.
/** The stored morphemes spelled as the parts of the results. */
export const MORPHEME_FORMS_SQL = `
  select id, form, kind::text as kind
    from morpheme_forms
   where language = $1 and form = any($2::text[])`;

// $1 and $2 are the forms and parts keys, pair by pair; several surveys may hold one reading.
/** The stored readings of the results' forms and parts. */
export const READINGS_SQL = `
  select r.form, r.parts_key as "partsKey", r.score,
         r.breaks_spelling as "breaksSpelling", r.new_sense as "newSense",
         r.part_of_speech_matches as "partOfSpeechMatches", r.word_id as "wordId"
    from unnest($1::text[], $2::text[]) as k(form, parts_key)
    join coinage_readings r on r.form = k.form and r.parts_key = k.parts_key`;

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
    "Candidates were composed, but each was dropped: its meaning is already carried by another word, or it breaks English spelling, or it is an existing word and the dictionary was excluded.",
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
  "A result is ranked by how well its parts fit the description times the score of its stored reading, which is 0.5 when no reading is stored; at most two results share a base word or an affix sense unless too few remain.",
  "Meaning is checked against existing words by a model for only the best fitting candidates, so an unchecked candidate is not known to be free of a rival word.",
  "An affix is applied through its heaviest induced sense, shown beside it, while its similarity is that of the nearest dictionary entry to the description.",
  "A coinage is a suggestion, not a verdict, and its commentary is advisory, not history.",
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
  "wordId",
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
export const SYNTAX_SCORE_KEYS = ["combined", "fit", "score"] as const;

/** The JSON keys of the flags in order. */
export const SYNTAX_FLAG_KEYS = [
  "blockedByMeaning",
  "breaksSpelling",
  "newSense",
  "partOfSpeechMatches",
] as const;

/** A request: description, language, dictionary toggle, limit. */
export const syntaxInputSchema = z.strictObject({
  description: z.string().trim().min(1).max(MAXIMUM_DESCRIPTION_LENGTH),
  includeDictionary: z.boolean().default(false),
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
