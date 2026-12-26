import { createHash } from "node:crypto";

import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { EscapeMarkdownService } from "../render-dictionary/modules/escape-markdown/escape-markdown.service";

import {
  EMPTY_INDEX_LINE,
  EMPTY_READINGS_LINE,
  INDEX_FILE,
  INDEX_PARAMETERS_LIMIT,
  SLUG_LENGTH,
  STATE_LINES,
  SUMMARY_LICENSE_LINE,
  SUMMARY_NOTE,
  SURVEY_COUNTS_SQL,
} from "./render-summaries.constants";

import type {
  RenderedSummaries,
  SummaryFile,
  SurveyCounts,
  SurveyState,
} from "./render-summaries.types";

/**
 * Renders one Markdown summary per survey, with how many readings it composed
 * and how many carry each flag, and an index of the surveys. It only reads the
 * database, and its text holds no time or id, so the same data renders the same text.
 */
@Injectable()
export class RenderSummariesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly dataSource: DataSource,
    private readonly escapeMarkdownService: EscapeMarkdownService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** The text with its first letter in capitals. */
  private capitalize(text: string): string {
    return text.charAt(0).toUpperCase() + text.slice(1);
  }

  /** Strings in code unit order, so the result never follows a locale. */
  private compare(a: string, b: string): number {
    if (a < b) {
      return -1;
    }

    return a > b ? 1 : 0;
  }

  /** A survey's file name, text and the key that orders it. */
  private fileOf(survey: SurveyCounts): {
    name: string;
    order: string;
    text: string;
  } {
    return {
      name: `${this.surveySlug(survey)}.md`,
      order: `${survey.kind}\n${this.canonicalJson(survey.parameters)}`,
      text: this.renderSurvey(survey),
    };
  }

  /** The survey's sorted parameters in parentheses, cut with an ellipsis past the limit, escaped; empty when it has none. */
  private indexParameters(parameters: SurveyCounts["parameters"]): string {
    const entries = Object.entries(parameters).toSorted(([a], [b]) =>
      this.compare(a, b),
    );

    if (entries.length === 0) {
      return "";
    }

    const text = entries
      .map(([key, value]) => `${key}: ${this.parameterText(value)}`)
      .join(", ");
    const cut = this.truncateByCodePoints(text, INDEX_PARAMETERS_LIMIT);

    return ` (${this.escapeMarkdownService.escapeMarkdown(cut)})`;
  }

  /** Whether the value is a list. */
  private isList(value: unknown): value is unknown[] {
    return Array.isArray(value);
  }

  /** Whether the value is an object with keys, and not a list or null. */
  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  /** A parameter's value as text; an empty string shows as two quotes so the line is not blank. */
  private parameterText(value: unknown): string {
    const text = typeof value === "string" ? value : this.canonicalJson(value);

    return text === "" ? '""' : text;
  }

  /** The count with its noun, pluralized when it is not one. */
  private plural(count: number, noun: string): string {
    return `${count} ${noun}${count === 1 ? "" : "s"}`;
  }

  /** The flag counts of a survey's readings, each out of all of them. */
  private renderFlags(survey: SurveyCounts): string[] {
    const of = (count: number): string => `${count} of ${survey.generated}`;

    return [
      `- Generated: ${this.plural(survey.generated, "reading")}`,
      `- Breaks spelling: ${of(survey.breaksSpelling)}`,
      `- Already a word: ${of(survey.existingWord)}`,
      `- New sense: ${of(survey.newSense)}`,
      `- Part of speech matches: ${of(survey.partOfSpeechMatches)}`,
      `- Judged: ${of(survey.judged)}`,
      "",
    ];
  }

  /** The index: its title, note, count, then one line per survey in the order given. */
  private renderIndex(
    files: readonly (SummaryFile & { survey: SurveyCounts })[],
  ): string {
    const lines =
      files.length === 0
        ? [EMPTY_INDEX_LINE, ""]
        : [
            ...files.map(
              ({ name, survey }) =>
                `- [${name.replace(/\.md$/u, "")}](${name}): ${survey.kind} survey${this.indexParameters(survey.parameters)}, ${this.plural(survey.generated, "reading")}. ${STATE_LINES[this.surveyState(survey)]}`,
            ),
            "",
          ];

    return [
      "# Sempientor surveys",
      "",
      SUMMARY_NOTE,
      "",
      SUMMARY_LICENSE_LINE,
      "",
      `- Surveys: ${files.length}`,
      "",
      ...lines,
    ].join("\n");
  }

  /** One `key: value` line per parameter, keys in order, or a line saying there are none. */
  private renderParameters(parameters: SurveyCounts["parameters"]): string[] {
    const entries = Object.entries(parameters).toSorted(([a], [b]) =>
      this.compare(a, b),
    );

    return entries.length === 0
      ? ["None recorded."]
      : entries.map(
          ([key, value]) =>
            `- ${this.escapeMarkdownService.escapeMarkdown(key)}: ${this.escapeMarkdownService.escapeMarkdown(this.parameterText(value))}`,
        );
  }

  /** The text, or its first `limit - 1` code points and an ellipsis if longer than `limit`. */
  private truncateByCodePoints(text: string, limit: number): string {
    let kept = "";
    let count = 0;

    for (const point of text) {
      count += 1;

      if (count < limit) {
        kept += point;
      }
    }

    return count > limit ? `${kept}…` : text;
  }

  // 🌎 Public Methods

  /** The value as JSON with every object's keys in order, so equal values give equal text. */
  canonicalJson(value: unknown): string {
    if (this.isList(value)) {
      return `[${value.map((item) => this.canonicalJson(item)).join(",")}]`;
    }

    if (this.isRecord(value)) {
      const entries = Object.entries(value)
        .toSorted(([a], [b]) => this.compare(a, b))
        .map(
          ([key, item]) => `${JSON.stringify(key)}:${this.canonicalJson(item)}`,
        );

      return `{${entries.join(",")}}`;
    }

    return value === undefined ? "null" : JSON.stringify(value);
  }

  /** The index and every survey's summary as files; no survey gives an index that says so. */
  async renderSummaries(): Promise<RenderedSummaries> {
    return this.summaryFiles(
      await this.dataSource.query<SurveyCounts[]>(SURVEY_COUNTS_SQL),
    );
  }

  /** The summary of one survey: its identity, its readings by flag, and its review. */
  renderSurvey(survey: SurveyCounts): string {
    const state = this.surveyState(survey);
    const body =
      state === "empty" ? [EMPTY_READINGS_LINE, ""] : this.renderFlags(survey);

    return [
      `# ${this.capitalize(survey.kind)} survey`,
      "",
      SUMMARY_NOTE,
      "",
      SUMMARY_LICENSE_LINE,
      "",
      `- Kind: ${this.escapeMarkdownService.escapeMarkdown(survey.kind)}`,
      `- Status: ${STATE_LINES[state]}`,
      "",
      "## Parameters",
      "",
      ...this.renderParameters(survey.parameters),
      "",
      "## Readings",
      "",
      ...body,
      "## Review",
      "",
      `- Approved: ${survey.approved}`,
      `- Rejected: ${survey.rejected}`,
      `- Awaiting review: ${survey.awaitingReview}`,
      `- Approved, awaiting definition: ${survey.awaitingDefinition}`,
      `- Coinages recorded: ${survey.coinages}`,
      "",
    ].join("\n");
  }

  /** The index and one summary per survey, surveys in a stable order that follows no id or time. */
  summaryFiles(surveys: readonly SurveyCounts[]): RenderedSummaries {
    const files = surveys
      .map((survey) => ({ ...this.fileOf(survey), survey }))
      .toSorted((a, b) => this.compare(a.order, b.order));

    return {
      count: surveys.length,
      files: [
        { name: INDEX_FILE, text: this.renderIndex(files) },
        ...files.map(({ name, text }) => ({ name, text })),
      ],
    };
  }

  /** A name for the summary file: the survey's kind and a short hash of its parameters, which no database id enters. */
  surveySlug(survey: SurveyCounts): string {
    const hash = createHash("sha256")
      .update(
        this.canonicalJson({
          kind: survey.kind,
          parameters: survey.parameters,
        }),
      )
      .digest()
      .readBigUInt64BE(0)
      .toString(36)
      .padStart(SLUG_LENGTH, "0");

    return `${survey.kind}-${hash}`;
  }

  /** The state of a survey's meaning judgments: no readings, none judged, some judged, or all judged. */
  surveyState(survey: SurveyCounts): SurveyState {
    if (survey.generated === 0) {
      return "empty";
    }

    if (survey.judged === 0) {
      return "untried";
    }

    return survey.judged === survey.generated ? "judged" : "partial";
  }
}
