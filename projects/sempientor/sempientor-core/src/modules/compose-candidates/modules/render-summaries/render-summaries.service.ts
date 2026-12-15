import { createHash } from "node:crypto";

import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  SEMANTIC_SURVEY_MARKER,
  SURVEY_MARKER,
} from "../../compose-candidates.constants";
import { escapeMarkdown } from "../../compose-candidates.utilities";

import {
  EMPTY_INDEX_LINE,
  INDEX_FILE,
  INDEX_PARAMETERS_LIMIT,
  PHONOTACTIC_ASSAYS_LINE,
  SEMANTIC_ASSAYS_LINE,
  SLUG_LENGTH,
  STATE_LINES,
  SUMMARY_LICENSE_LINE,
  SUMMARY_NOTE,
  SURVEY_COUNTS_SQL,
  WAITING_LINE,
} from "./render-summaries.constants";

import type {
  RenderedSummaries,
  StageCounts,
  SummaryFile,
  SurveyCounts,
  SurveyState,
} from "./render-summaries.types";

/**
 * Renders one Markdown summary per survey, with how many candidates it
 * generated and how each assay narrowed them, and an index of the surveys. It
 * only reads the database, and its text holds no time or id, so the same data renders the same text.
 */
@Injectable()
export class RenderSummariesService {
  // 🏗 Dependency Injection

  constructor(private readonly dataSource: DataSource) {}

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
      order: `${this.surveyLabel(survey)}\n${this.canonicalJson(survey.parameters)}`,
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

    return ` (${escapeMarkdown(cut)})`;
  }

  /** Whether the value is a list. */
  private isList(value: unknown): value is unknown[] {
    return Array.isArray(value);
  }

  /** Whether the survey's parameters mark it as a phonotactic one. */
  private isPhonotactic({ parameters }: SurveyCounts): boolean {
    return parameters["survey"] === SURVEY_MARKER;
  }

  /** Whether the value is an object with keys, and not a list or null. */
  private isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  /** Whether the survey's parameters mark it as a semantic one. */
  private isSemantic({ parameters }: SurveyCounts): boolean {
    return parameters["survey"] === SEMANTIC_SURVEY_MARKER;
  }

  /** What the meaning line says with nothing to judge: waiting on the earlier assays, or that none passed both. */
  private meaningNothing(survey: SurveyCounts): string {
    const incomplete =
      survey.formPassed + survey.formFailed < survey.generated ||
      survey.attestationPassed + survey.attestationFailed < survey.generated;

    return incomplete
      ? WAITING_LINE
      : "Nothing to judge: no candidate has passed both form blocking and attestation.";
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

  /** The assay lines and survivors of a survey, or why there are none, ending in a blank line. */
  private renderAssays(survey: SurveyCounts, state: SurveyState): string[] {
    if (state === "empty") {
      return [
        "## Assays",
        "",
        "Nothing to assay: the survey generated no candidates.",
        "",
      ];
    }

    if (state === "inapplicable") {
      return [
        "## Assays",
        "",
        this.isSemantic(survey)
          ? SEMANTIC_ASSAYS_LINE
          : PHONOTACTIC_ASSAYS_LINE,
        "",
      ];
    }

    const awaitingMeaning =
      survey.eligible - survey.meaningPassed - survey.meaningFailed;

    return [
      "## Assays",
      "",
      `- Form blocking: ${this.describeStage(
        {
          failed: survey.formFailed,
          passed: survey.formPassed,
          total: survey.generated,
        },
        "Nothing to judge.",
      )}`,
      `- Attestation: ${this.describeStage(
        {
          failed: survey.attestationFailed,
          passed: survey.attestationPassed,
          total: survey.generated,
        },
        "Nothing to judge.",
      )}`,
      `- Meaning blocking: ${this.describeStage(
        {
          failed: survey.meaningFailed,
          passed: survey.meaningPassed,
          total: survey.eligible,
        },
        this.meaningNothing(survey),
      )}`,
      "",
      "## Survivors",
      "",
      `- Survived all three assays: ${survey.meaningPassed}`,
      `- Passed form blocking and attestation, awaiting meaning blocking: ${awaitingMeaning}`,
      `- Survivors awaiting review: ${survey.awaitingReview}`,
      "",
    ];
  }

  /** The candidate lines: a semantic survey reports its grid of cells, any other the words occupying its forms. */
  private renderCandidates(survey: SurveyCounts): string[] {
    const generated = `- Generated: ${this.plural(survey.generated, "candidate")}`;

    if (!this.isSemantic(survey)) {
      return [
        generated,
        `- Occupied by an attested word: ${this.plural(survey.occupied, "candidate")}`,
      ];
    }

    const { grid } = survey;

    return grid === null || grid === undefined
      ? [`${generated}, each an empty cell`]
      : [
          `${generated}, each an empty cell`,
          `- Cells in the grid: ${grid.cells}, of which ${grid.occupied} hold a sense and ${grid.cells - grid.occupied} are empty`,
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
                `- [${name.replace(/\.md$/u, "")}](${name}): ${this.surveyLabel(survey)} survey${this.indexParameters(survey.parameters)}, ${this.plural(survey.generated, "candidate")}. ${STATE_LINES[this.surveyState(survey)]}`,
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
            `- ${escapeMarkdown(key)}: ${escapeMarkdown(this.parameterText(value))}`,
        );
  }

  /** What kind of survey it is: phonotactic or semantic when marked, else its kind. */
  private surveyLabel(survey: SurveyCounts): string {
    if (this.isSemantic(survey)) {
      return SEMANTIC_SURVEY_MARKER;
    }

    return this.isPhonotactic(survey) ? SURVEY_MARKER : survey.kind;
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

  /** What an assay did, in words: not run, all failed, all passed, or the split; `nothing` when it had nothing to judge. */
  describeStage(
    { failed, passed, total }: StageCounts,
    nothing: string,
  ): string {
    const pending = total - passed - failed;

    if (total === 0) {
      return nothing;
    }

    if (pending === total) {
      return `Not run: none of the ${total} has been judged.`;
    }

    if (failed === total) {
      return total === 1 ? "The 1 failed." : `All ${total} failed.`;
    }

    if (passed === total) {
      return total === 1 ? "The 1 passed." : `All ${total} passed.`;
    }

    return [
      `${passed} passed`,
      `${failed} failed`,
      ...(pending > 0 ? [`${pending} not yet run`] : []),
    ]
      .join(", ")
      .concat(".");
  }

  /** The index and every survey's summary as files; no survey gives an index that says so. */
  async renderSummaries(): Promise<RenderedSummaries> {
    return this.renderSurveySummaries(
      await this.dataSource.query<SurveyCounts[]>(SURVEY_COUNTS_SQL),
    );
  }

  /** The summary of one survey: its identity, candidates, each assay's outcome, survivors and review. */
  renderSurvey(survey: SurveyCounts): string {
    const state = this.surveyState(survey);
    const body =
      state === "empty"
        ? [
            "Found no candidates: the survey generated none, so no assay had anything to judge.",
          ]
        : this.renderCandidates(survey);

    return [
      `# ${this.capitalize(this.surveyLabel(survey))} survey`,
      "",
      SUMMARY_NOTE,
      "",
      SUMMARY_LICENSE_LINE,
      "",
      `- Kind: ${escapeMarkdown(survey.kind)}`,
      `- Status: ${STATE_LINES[state]}`,
      "",
      "## Parameters",
      "",
      ...this.renderParameters(survey.parameters),
      "",
      "## Candidates",
      "",
      ...body,
      "",
      ...this.renderAssays(survey, state),
      "## Review",
      "",
      `- Approved: ${survey.approved}`,
      `- Rejected: ${survey.rejected}`,
      `- Coinages recorded: ${survey.coinages}`,
      "",
    ].join("\n");
  }

  /** The index and one summary per survey, surveys in a stable order that follows no id or time. */
  renderSurveySummaries(surveys: readonly SurveyCounts[]): RenderedSummaries {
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

  /** A name for the summary file: the survey's label and a short hash of its kind and parameters, which no database id enters. */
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

    return `${this.surveyLabel(survey)}-${hash}`;
  }

  /** The state of a survey's assays: none run, some run, all run, none apply, or nothing to run on. */
  surveyState(survey: SurveyCounts): SurveyState {
    const judged =
      survey.formPassed +
      survey.formFailed +
      survey.attestationPassed +
      survey.attestationFailed +
      survey.meaningPassed +
      survey.meaningFailed;
    const complete =
      survey.formPassed + survey.formFailed === survey.generated &&
      survey.attestationPassed + survey.attestationFailed ===
        survey.generated &&
      survey.meaningPassed + survey.meaningFailed === survey.eligible;

    if (survey.generated === 0) {
      return "empty";
    }

    if (this.isPhonotactic(survey) || this.isSemantic(survey)) {
      return "inapplicable";
    }

    if (judged === 0) {
      return "untried";
    }

    return complete ? "assayed" : "partial";
  }
}
