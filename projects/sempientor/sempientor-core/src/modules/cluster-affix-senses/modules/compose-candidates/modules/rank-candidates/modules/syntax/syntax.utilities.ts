import { DailyQuotaExhaustedError } from "@codebase/inference";

import { BREAKS_SPELLING } from "../../../../compose-candidates.constants";
import { isPlainExistingWord } from "../../../../compose-candidates.utilities";
import { escapeMarkdown } from "../../../render-dictionary/render-dictionary.utilities";

import {
  DIVERSITY_CAP,
  SYNTAX_APPROXIMATIONS,
  SYNTAX_CANDIDATE_KEYS,
  SYNTAX_FLAG_KEYS,
  SYNTAX_MATCHES_ASKED,
  SYNTAX_NOTES,
  SYNTAX_PART_KEYS,
  SYNTAX_REASON_MESSAGES,
  SYNTAX_RESULT_KEYS,
  SYNTAX_SCORE_KEYS,
  UNREAD_SCORE,
} from "./syntax.constants";

import type { MorphemeMatches } from "../../../../../../../similar-senses/modules/match-morphemes/match-morphemes.types";
import type {
  CandidatePart,
  ComposedCandidate,
} from "../../../compose-candidates-from-matches/compose-candidates-from-matches.types";
import type {
  CommentedCandidates,
  RankedCandidate,
} from "../../rank-candidates.types";
import type {
  SyntaxCandidate,
  SyntaxFormat,
  SyntaxMorphemeForm,
  SyntaxPart,
  SyntaxRanked,
  SyntaxReading,
  SyntaxReason,
  SyntaxRequest,
  SyntaxResult,
  SyntaxStoredReading,
} from "./syntax.types";

// 🌎 Public Functions

/** Up to `limit` items, best first, skipping one whose key already appears `DIVERSITY_CAP` times, then filling from the skipped in order. */
export function diversify<Item>(
  items: readonly Item[],
  limit: number,
  keysOf: (item: Item) => readonly string[],
): Item[] {
  const counts = new Map<string, number>();
  const taken: Item[] = [];
  const skipped: Item[] = [];

  for (const item of items) {
    const keys = keysOf(item);

    if (keys.some((key) => (counts.get(key) ?? 0) >= DIVERSITY_CAP)) {
      skipped.push(item);
    } else if (taken.length < limit) {
      taken.push(item);

      for (const key of keys) counts.set(key, (counts.get(key) ?? 0) + 1);
    }
  }

  return [...taken, ...skipped].slice(0, limit);
}

/** An answer with nothing to show and the reason why; the details default to none. */
export function emptyResult(
  request: SyntaxRequest,
  reason: SyntaxReason,
  details: Partial<
    Pick<
      SyntaxResult,
      | "blocked"
      | "composed"
      | "eligible"
      | "meaningJudged"
      | "notes"
      | "quotaExhausted"
      | "truncated"
    >
  > = {},
): SyntaxResult {
  return {
    blocked: [],
    candidates: [],
    composed: 0,
    description: request.description,
    eligible: 0,
    includeDictionary: request.includeDictionary,
    language: request.language,
    meaningJudged: false,
    model: null,
    notes: [],
    quotaExhausted: false,
    truncated: false,
    version: null,
    ...details,
    reason,
  };
}

/** The note for a model step that failed: the quota's when a spent quota caused it, else the step's own with the cause's message. */
export function failureNote(
  note: { readonly failed: string; readonly quota: string },
  error: unknown,
): string {
  return hasQuotaCause(error)
    ? note.quota
    : `${note.failed}: ${messageOf(error)}`;
}

/** Whether a spent daily quota is the error or anywhere in its chain of causes. */
export function hasQuotaCause(error: unknown): boolean {
  if (error instanceof DailyQuotaExhaustedError) return true;

  return error instanceof Error && error.cause !== undefined
    ? hasQuotaCause(error.cause)
    : false;
}

/** Plain lines saying when fewer roots or affixes were found than asked, or matched affixes were left out. */
export function matchNotes(
  matches: Pick<MorphemeMatches, "affixes" | "roots">,
  affixesSkipped: number,
): string[] {
  const asked = String(SYNTAX_MATCHES_ASKED);
  const short = (singular: string, plural: string, found: number): string[] =>
    found < SYNTAX_MATCHES_ASKED
      ? [
          `Only ${String(found)} ${found === 1 ? `${singular} was` : `${plural} were`} found near the description, fewer than the ${asked} asked for`,
        ]
      : [];

  return [
    ...short("root", "roots", matches.roots.length),
    ...short("affix", "affixes", matches.affixes.length),
    ...(affixesSkipped > 0
      ? [
          `${String(affixesSkipped)} matched ${affixesSkipped === 1 ? "affix had" : "affixes had"} no sense to apply and ${affixesSkipped === 1 ? "was" : "were"} left out`,
        ]
      : []),
  ];
}

/** The ordered `morpheme_id:sense_id` list of a candidate's parts joined by `|`, or undefined when a part's morpheme is not stored. */
export function partsKeyOf(
  parts: readonly CandidatePart[],
  forms: readonly SyntaxMorphemeForm[],
): string | undefined {
  const ids = new Map(forms.map((stored) => [morphemeKey(stored), stored.id]));
  const keys = parts
    .toSorted((a, b) => a.position - b.position)
    .map(({ appliedSenseId, form, kind }) => {
      const id = ids.get(morphemeKey({ form, kind }));

      return id === undefined ? undefined : `${id}:${appliedSenseId ?? ""}`;
    });

  return keys.every((key) => key !== undefined) ? keys.join("|") : undefined;
}

/** The candidates ranked by fit times the score of their reading, best first, ties by spelling then fewer parts. */
export function rankByReading(
  ranked: readonly RankedCandidate[],
  readings: readonly SyntaxReading[],
): SyntaxRanked[] {
  return ranked
    .map((item, index) => {
      const reading = readings[index] ?? unreadReading(item.candidate);

      return {
        ...item,
        reading,
        score: item.components.semantic * reading.score,
      };
    })
    .toSorted(
      (a, b) =>
        b.score - a.score ||
        compareText(a.candidate.form, b.candidate.form) ||
        a.candidate.parts.length - b.candidate.parts.length,
    )
    .map((item, index) => ({ ...item, rank: index + 1 }));
}

/** The reading each candidate matches, in the order given: the best scoring stored one, else the unread defaults. */
export function readingsOf(
  candidates: readonly ComposedCandidate[],
  partsKeys: readonly (string | undefined)[],
  stored: readonly SyntaxStoredReading[],
): SyntaxReading[] {
  return candidates.map((candidate, index) => {
    const best = stored
      .filter(
        ({ form, partsKey }) =>
          form === candidate.form && partsKey === partsKeys[index],
      )
      .toSorted((a, b) => b.score - a.score)[0];

    if (best === undefined) return unreadReading(candidate);

    const { breaksSpelling, newSense, partOfSpeechMatches, score, wordId } =
      best;

    return { breaksSpelling, newSense, partOfSpeechMatches, score, wordId };
  });
}

/** The result as pretty JSON in one key order, or as Markdown with every dynamic text escaped. */
export function renderSyntax(
  result: SyntaxResult,
  format: SyntaxFormat,
): string {
  return format === "json"
    ? JSON.stringify(orderedResult(result), undefined, 2)
    : renderMarkdown(result);
}

/** Splits ranked candidates: blocked forms, those eligible (not breaking spelling, an existing word only if asked or with a new sense), and the varied first `limit` of those. */
export function selectShown(
  ranked: readonly SyntaxRanked[],
  request: Pick<SyntaxRequest, "includeDictionary" | "limit">,
): {
  blocked: string[];
  eligible: SyntaxRanked[];
  shown: SyntaxRanked[];
} {
  const isBlocked = ({ candidate }: SyntaxRanked): boolean =>
    candidate.flags.blockedByMeaning === true;
  const eligible = ranked.filter(
    (entry) => !isBlocked(entry) && !isHidden(entry, request.includeDictionary),
  );

  return {
    blocked: ranked
      .filter((entry) => isBlocked(entry))
      .map(({ candidate }) => candidate.form),
    eligible,
    shown: diversify(eligible, request.limit, ({ candidate }) =>
      candidate.parts.map((part) => diversityKey(part)),
    ),
  };
}

/** The ranked candidates as shown, renumbered from 1, each with the commentary written for its index, or the reason it has none. */
export function toCandidates(
  shown: readonly SyntaxRanked[],
  commentary: CommentedCandidates | undefined,
): SyntaxCandidate[] {
  return shown.map(({ candidate, components, reading, score }, index) => {
    const written = commentary?.commented.find(
      (entry) => entry.candidate === index,
    );
    const failed = commentary?.failed.find(
      (entry) => entry.candidate === index,
    );

    return {
      attested: candidate.flags.attested,
      commentary: written?.commentary ?? null,
      commentaryFailure: failed?.reason ?? null,
      corpusOccurrences: candidate.corpusOccurrences,
      flags: {
        blockedByMeaning: candidate.flags.blockedByMeaning,
        breaksSpelling: reading.breaksSpelling,
        newSense: reading.newSense,
        partOfSpeechMatches: reading.partOfSpeechMatches,
      },
      form: candidate.form,
      occupants: candidate.occupants,
      parts: candidate.parts.map(
        ({ definition, form, gloss, kind, memberCount, similarity }) => ({
          definition,
          form,
          gloss,
          kind,
          memberCount,
          similarity,
        }),
      ),
      rank: index + 1,
      rationale: written?.rationale ?? null,
      scores: {
        combined: score,
        fit: components.semantic,
        score: reading.score,
      },
      wordId: reading.wordId,
    };
  });
}

/** A note when the judge was sent candidates with neighbors yet gave a verdict for none; otherwise none. */
export function verdictNotes(
  candidates: readonly Pick<ComposedCandidate, "flags" | "meaning">[],
): string[] {
  const sent = candidates.some(
    ({ meaning }) => (meaning?.neighbors.length ?? 0) > 0,
  );
  const judged = candidates.some(
    ({ flags }) => flags.blockedByMeaning !== null,
  );

  return sent && !judged ? [SYNTAX_NOTES.meaningNoVerdict] : [];
}

// 🔏 Private Functions

/** One candidate: its parts, scores, flags and the model's words. */
function candidateLines(candidate: SyntaxCandidate): string[] {
  const { scores } = candidate;
  const flags = flagPhrases(candidate);

  return [
    "",
    `## ${String(candidate.rank)}. ${escapeMarkdown(candidate.form)} (${candidate.wordId === null ? "new coinage" : "existing word"})`,
    "",
    `- Parts: ${candidate.parts.map((part) => partPhrase(part)).join(" + ")}`,
    `- Score: ${number(scores.combined)} (fit ${number(scores.fit)}, reading ${number(scores.score)})`,
    ...(flags.length === 0 ? [] : [`- Flags: ${flags.join("; ")}`]),
    ...(candidate.rationale === null
      ? []
      : [`- Rationale: ${escapeMarkdown(candidate.rationale)}`]),
    ...(candidate.commentary === null
      ? []
      : [`- Commentary: ${escapeMarkdown(candidate.commentary)}`]),
    ...(candidate.commentaryFailure === null
      ? []
      : [`- No commentary: ${escapeMarkdown(candidate.commentaryFailure)}`]),
  ];
}

/** Byte order of two spellings, which for the lowercase letters of a form is code unit order. */
function compareText(a: string, b: string): number {
  if (a === b) return 0;

  return a < b ? -1 : 1;
}

/** What a part is counted by when varying results: a root by itself, an affix by the sense applied. */
function diversityKey({
  appliedSenseId,
  kind,
  morphemeId,
}: CandidatePart): string {
  return kind === "root"
    ? `base:${morphemeId}`
    : `sense:${appliedSenseId ?? morphemeId}`;
}

/** What is worth flagging about a candidate, in words. */
function flagPhrases(candidate: SyntaxCandidate): string[] {
  const { corpusOccurrences, flags, occupants } = candidate;

  return [
    ...(occupants.length === 0
      ? []
      : [`${String(occupants.length)} dictionary entries spell it`]),
    ...(corpusOccurrences === null
      ? []
      : [`${String(corpusOccurrences)} corpus occurrences`]),
    ...(flags.newSense ? ["an existing word with a new sense"] : []),
    ...(flags.partOfSpeechMatches === true
      ? ["the base's part of speech is one the affix selects"]
      : []),
    ...(flags.partOfSpeechMatches === null
      ? ["no stored reading, so its score is the unjudged one"]
      : []),
    ...(candidate.wordId === null && flags.blockedByMeaning === null
      ? ["meaning not checked against existing words"]
      : []),
  ];
}

/** The object's values under the keys given, in that order. */
function inOrder<Item extends object>(
  item: Item,
  keys: readonly (keyof Item & string)[],
): Record<string, unknown> {
  return Object.fromEntries(keys.map((key) => [key, item[key]]));
}

/** Whether a result stays out: its reading breaks spelling, or it is an existing word with no new sense and the dictionary is not asked for. */
function isHidden(
  { reading }: SyntaxRanked,
  includeDictionary: boolean,
): boolean {
  return (
    reading.breaksSpelling ||
    (!includeDictionary && isPlainExistingWord(reading))
  );
}

/** The message of an error, or of its cause when it only wraps one. */
function messageOf(error: unknown): string {
  if (error instanceof Error && error.cause instanceof Error) {
    return error.cause.message;
  }

  return error instanceof Error ? error.message : String(error);
}

/** The key of the stored morpheme a part is spelled as, if it is stored. */
function morphemeKey({
  form,
  kind,
}: Pick<SyntaxMorphemeForm, "form" | "kind">): string {
  return `${kind}:${form}`;
}

/** A score to two decimals. */
function number(value: number): string {
  return value.toFixed(2);
}

/** The same result with its keys, and each candidate's, in the documented order. */
function orderedResult(result: SyntaxResult): Record<string, unknown> {
  return inOrder(
    {
      ...result,
      candidates: result.candidates.map((candidate) =>
        inOrder(
          {
            ...candidate,
            flags: inOrder(candidate.flags, SYNTAX_FLAG_KEYS),
            parts: candidate.parts.map((part) =>
              inOrder(part, SYNTAX_PART_KEYS),
            ),
            scores: inOrder(candidate.scores, SYNTAX_SCORE_KEYS),
          },
          SYNTAX_CANDIDATE_KEYS,
        ),
      ),
    },
    SYNTAX_RESULT_KEYS,
  );
}

/** A part as its form, kind, what it means here and how near it is to the description. */
function partPhrase(part: SyntaxPart): string {
  const uses =
    part.memberCount === null ? "" : `, ${String(part.memberCount)} uses`;
  const meaning = escapeMarkdown(part.definition ?? part.gloss);

  return `**${escapeMarkdown(part.form)}** (${part.kind}${uses}, similarity ${number(part.similarity)}): ${meaning}`;
}

/** The answer: what was asked, how it went, each candidate, and the caveats. */
function renderMarkdown(result: SyntaxResult): string {
  const shown = result.candidates.length;
  const lines = [
    `# Coinages for: ${escapeMarkdown(result.description)}`,
    "",
    ...(result.reason === null
      ? [
          `- Shown: ${String(shown)} of ${String(result.eligible)}${result.truncated ? ", the limit left some out" : ""}`,
        ]
      : []),
    `- Existing words: ${result.includeDictionary ? "kept and marked" : "hidden unless they hold a new sense"}`,
    `- Meaning check: ${result.meaningJudged ? "a model gave a verdict for the best fitting candidates only" : "no verdict for any candidate"}`,
    ...(result.model === null
      ? []
      : [
          `- Commentary by: ${escapeMarkdown(result.model)}${result.version === null ? "" : ` (${escapeMarkdown(result.version)})`}`,
        ]),
    ...result.notes.map((note) => `- Note: ${escapeMarkdown(note)}`),
    ...(result.blocked.length === 0
      ? []
      : [
          `- Dropped, since another word already carries the meaning: ${result.blocked.map((form) => escapeMarkdown(form)).join(", ")}`,
        ]),
    ...(result.reason === null
      ? result.candidates.flatMap((candidate) => candidateLines(candidate))
      : ["", SYNTAX_REASON_MESSAGES[result.reason]]),
    "",
    "## About these scores",
    "",
    ...SYNTAX_APPROXIMATIONS.map((line) => `- ${line}`),
  ];

  return lines.join("\n");
}

/** The reading of a candidate no stored reading matches: the unjudged score, the spelling checked, an existing word by its occupant. */
function unreadReading(candidate: ComposedCandidate): SyntaxReading {
  return {
    breaksSpelling: BREAKS_SPELLING.test(candidate.form),
    newSense: false,
    partOfSpeechMatches: null,
    score: UNREAD_SCORE,
    wordId: candidate.occupants[0]?.wordId ?? null,
  };
}
