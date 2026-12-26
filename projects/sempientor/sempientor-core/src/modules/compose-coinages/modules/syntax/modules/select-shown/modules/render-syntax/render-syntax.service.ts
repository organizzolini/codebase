import { Injectable } from "@nestjs/common";

import { EscapeMarkdownService } from "../../../../../render-dictionary/modules/escape-markdown/escape-markdown.service";
import {
  SYNTAX_APPROXIMATIONS,
  SYNTAX_CANDIDATE_KEYS,
  SYNTAX_FLAG_KEYS,
  SYNTAX_PART_KEYS,
  SYNTAX_REASON_MESSAGES,
  SYNTAX_RESULT_KEYS,
  SYNTAX_SCORE_KEYS,
} from "../../../../syntax.constants";

import type {
  SyntaxCandidate,
  SyntaxFormat,
  SyntaxPart,
  SyntaxResult,
} from "../../../../syntax.types";

/**
 * Renders a syntax result as JSON or Markdown.
 */
@Injectable()
export class RenderSyntaxService {
  // 🏗 Dependency Injection

  constructor(private readonly escapeMarkdownService: EscapeMarkdownService) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** One candidate: its parts, scores, flags and the model's words. */
  private candidateLines(candidate: SyntaxCandidate): string[] {
    const { scores } = candidate;
    const flags = this.flagPhrases(candidate);

    return [
      "",
      `## ${String(candidate.rank)}. ${this.escapeMarkdownService.escapeMarkdown(candidate.form)} (${candidate.wordId === null ? "new coinage" : "existing word"})`,
      "",
      `- Parts: ${candidate.parts.map((part) => this.partPhrase(part)).join(" + ")}`,
      `- Score: ${this.number(scores.combined)} (fit ${this.number(scores.fit)}, reading ${this.number(scores.score)})`,
      ...(flags.length === 0 ? [] : [`- Flags: ${flags.join("; ")}`]),
      ...(candidate.rationale === null
        ? []
        : [
            `- Rationale: ${this.escapeMarkdownService.escapeMarkdown(candidate.rationale)}`,
          ]),
      ...(candidate.commentary === null
        ? []
        : [
            `- Commentary: ${this.escapeMarkdownService.escapeMarkdown(candidate.commentary)}`,
          ]),
      ...(candidate.commentaryFailure === null
        ? []
        : [
            `- No commentary: ${this.escapeMarkdownService.escapeMarkdown(candidate.commentaryFailure)}`,
          ]),
    ];
  }

  /** What is worth flagging about a candidate, in words. */
  private flagPhrases(candidate: SyntaxCandidate): string[] {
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
  private inOrder<Item extends object>(
    item: Item,
    keys: readonly (keyof Item & string)[],
  ): Record<string, unknown> {
    return Object.fromEntries(keys.map((key) => [key, item[key]]));
  }

  /** A score to two decimals. */
  private number(value: number): string {
    return value.toFixed(2);
  }

  /** The same result with its keys, and each candidate's, in the documented order. */
  private orderedResult(result: SyntaxResult): Record<string, unknown> {
    return this.inOrder(
      {
        ...result,
        candidates: result.candidates.map((candidate) =>
          this.inOrder(
            {
              ...candidate,
              flags: this.inOrder(candidate.flags, SYNTAX_FLAG_KEYS),
              parts: candidate.parts.map((part) =>
                this.inOrder(part, SYNTAX_PART_KEYS),
              ),
              scores: this.inOrder(candidate.scores, SYNTAX_SCORE_KEYS),
            },
            SYNTAX_CANDIDATE_KEYS,
          ),
        ),
      },
      SYNTAX_RESULT_KEYS,
    );
  }

  /** A part as its form, kind, what it means here and how near it is to the description. */
  private partPhrase(part: SyntaxPart): string {
    const uses =
      part.memberCount === null ? "" : `, ${String(part.memberCount)} uses`;
    const meaning = this.escapeMarkdownService.escapeMarkdown(
      part.definition ?? part.gloss,
    );

    return `**${this.escapeMarkdownService.escapeMarkdown(part.form)}** (${part.kind}${uses}, similarity ${this.number(part.similarity)}): ${meaning}`;
  }

  /** The answer: what was asked, how it went, each candidate, and the caveats. */
  private renderMarkdown(result: SyntaxResult): string {
    const shown = result.candidates.length;
    const lines = [
      `# Coinages for: ${this.escapeMarkdownService.escapeMarkdown(result.description)}`,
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
            `- Commentary by: ${this.escapeMarkdownService.escapeMarkdown(result.model)}${result.version === null ? "" : ` (${this.escapeMarkdownService.escapeMarkdown(result.version)})`}`,
          ]),
      ...result.notes.map(
        (note) => `- Note: ${this.escapeMarkdownService.escapeMarkdown(note)}`,
      ),
      ...(result.blocked.length === 0
        ? []
        : [
            `- Dropped, since another word already carries the meaning: ${result.blocked.map((form) => this.escapeMarkdownService.escapeMarkdown(form)).join(", ")}`,
          ]),
      ...(result.reason === null
        ? result.candidates.flatMap((candidate) =>
            this.candidateLines(candidate),
          )
        : ["", SYNTAX_REASON_MESSAGES[result.reason]]),
      "",
      "## About these scores",
      "",
      ...SYNTAX_APPROXIMATIONS.map((line) => `- ${line}`),
    ];

    return lines.join("\n");
  }

  // 🌎 Public Methods

  /** The result as pretty JSON in one key order, or as Markdown with every dynamic text escaped. */
  public renderSyntax(result: SyntaxResult, format: SyntaxFormat): string {
    return format === "json"
      ? JSON.stringify(this.orderedResult(result), undefined, 2)
      : this.renderMarkdown(result);
  }
}
