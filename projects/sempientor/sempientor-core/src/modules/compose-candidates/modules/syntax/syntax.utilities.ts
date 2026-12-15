import { DailyQuotaExhaustedError } from "@codebase/inference";

import { escapeMarkdown } from "../../compose-candidates.utilities";

import {
  SYNTAX_APPROXIMATIONS,
  SYNTAX_CANDIDATE_KEYS,
  SYNTAX_FLAG_KEYS,
  SYNTAX_MATCHES_ASKED,
  SYNTAX_NOTES,
  SYNTAX_PART_KEYS,
  SYNTAX_REASON_MESSAGES,
  SYNTAX_RESULT_KEYS,
  SYNTAX_SCORE_KEYS,
} from "./syntax.constants";

import type { ComposedCandidate } from "./modules/compose-candidates-from-matches/compose-candidates-from-matches.types";
import type { MorphemeMatches } from "./modules/match-morphemes/match-morphemes.types";
import type {
  CommentedCandidates,
  RankedCandidate,
} from "./modules/rank-candidates/rank-candidates.types";
import type {
  SyntaxCandidate,
  SyntaxFormat,
  SyntaxPart,
  SyntaxReason,
  SyntaxRequest,
  SyntaxResult,
} from "./syntax.types";

// 🌎 Public Functions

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

/** The result as pretty JSON in one key order, or as Markdown with every dynamic text escaped. */
export function renderSyntax(
  result: SyntaxResult,
  format: SyntaxFormat,
): string {
  return format === "json"
    ? JSON.stringify(orderedResult(result), undefined, 2)
    : renderMarkdown(result);
}

/** The ranked candidates to show: attested ones only when asked, every flag kept, ranks unchanged. */
export function selectCandidates(
  ranked: readonly RankedCandidate[],
  { includeAttested }: { readonly includeAttested: boolean },
): RankedCandidate[] {
  return ranked.filter(
    ({ candidate }) => includeAttested || !candidate.flags.attested,
  );
}

/** Splits ranked candidates: blocked forms, those eligible (existing words only if asked), and the first `limit` of those. */
export function selectShown(
  ranked: readonly RankedCandidate[],
  request: Pick<SyntaxRequest, "includeDictionary" | "limit">,
): {
  blocked: string[];
  eligible: RankedCandidate[];
  shown: RankedCandidate[];
} {
  const isBlocked = ({ candidate }: RankedCandidate): boolean =>
    candidate.flags.blockedByMeaning === true;
  const eligible = selectCandidates(
    ranked.filter((entry) => !isBlocked(entry)),
    { includeAttested: request.includeDictionary },
  );

  return {
    blocked: ranked
      .filter((entry) => isBlocked(entry))
      .map(({ candidate }) => candidate.form),
    eligible,
    shown: eligible.slice(0, request.limit),
  };
}

/** The ranked candidates as shown, renumbered from 1, each with the commentary written for its index, or the reason it has none. */
export function toCandidates(
  shown: readonly RankedCandidate[],
  commentary: CommentedCandidates | undefined,
): SyntaxCandidate[] {
  return shown.map(({ candidate, components, score }, index) => {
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
        belowFloor: candidate.flags.belowFloor,
        blockedByMeaning: candidate.flags.blockedByMeaning,
        soundScored: components.phonotacticScored,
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
        reach: components.productivity,
        sound: components.phonotactic,
      },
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
    `## ${String(candidate.rank)}. ${escapeMarkdown(candidate.form)} (${candidate.attested ? "existing word" : "new coinage"})`,
    "",
    `- Parts: ${candidate.parts.map((part) => partPhrase(part)).join(" + ")}`,
    `- Score: ${number(scores.combined)} (fit ${number(scores.fit)}, sound ${number(scores.sound)}, reach ${number(scores.reach)})`,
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
    ...(flags.belowFloor === true
      ? ["at or below the wordlikeness floor"]
      : []),
    ...(flags.soundScored
      ? []
      : ["sound not scored, so its score is a neutral stand-in"]),
    ...(!candidate.attested && flags.blockedByMeaning === null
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

/** The message of an error, or of its cause when it only wraps one. */
function messageOf(error: unknown): string {
  if (error instanceof Error && error.cause instanceof Error) {
    return error.cause.message;
  }

  return error instanceof Error ? error.message : String(error);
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
    `- Existing words: ${result.includeDictionary ? "kept and marked" : "excluded"}`,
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
