import { escapeMarkdown } from "../../../render-dictionary/render-dictionary.utilities";
import {
  SYNTAX_APPROXIMATIONS,
  SYNTAX_CANDIDATE_KEYS,
  SYNTAX_FLAG_KEYS,
  SYNTAX_PART_KEYS,
  SYNTAX_REASON_MESSAGES,
  SYNTAX_RESULT_KEYS,
  SYNTAX_SCORE_KEYS,
} from "../../syntax.constants";

import type {
  SyntaxCandidate,
  SyntaxFormat,
  SyntaxPart,
  SyntaxResult,
} from "../../syntax.types";

// 🌎 Public Functions

/** The result as pretty JSON in one key order, or as Markdown with every dynamic text escaped. */
export function renderSyntax(
  result: SyntaxResult,
  format: SyntaxFormat,
): string {
  return format === "json"
    ? JSON.stringify(orderedResult(result), undefined, 2)
    : renderMarkdown(result);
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
