import { Inject, Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  CUT_MESSAGE,
  DECISIONS,
  HEADER_PATTERN,
  HEADING_PATTERN,
  importReviewInputSchema,
  isUuid,
  READ_TARGET_SQL,
  ReviewFormatError,
  ReviewRowError,
  STRAY_KEY_PATTERN,
  STRAY_KEYS,
  UPDATE_DECISION_SQL,
} from "./import-review.constants";
import { REVIEW_FORMAT } from "./modules/export-coinages/export-coinages.constants";

import type {
  Applied,
  Decision,
  DecisionTally,
  EntryOutcome,
  ImportReviewInput,
  ImportReviewSummary,
  ParsedReview,
  Problem,
  ReadSection,
  ReviewRow,
  ReviewRowIssue,
  Section,
  Target,
} from "./import-review.types";

/**
 * Imports a marked-up review file: each section's decision and definition are
 * written onto its reading. An approved reading with a definition is ready for
 * the dictionary. Each row applies alone, a bad row is reported, and the same
 * file again changes nothing.
 */
@Injectable()
export class ImportReviewService {
  // 🏗 Dependency Injection

  constructor(@Inject(DataSource) private readonly dataSource: DataSource) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Applies an approval; its definition is the file's, else the one already recorded, so a blank never erases. */
  private async applyApproval(
    row: ReviewRow,
    target: Target,
  ): Promise<Applied> {
    const definition =
      row.definition === "" ? target.definition : row.definition;

    return {
      awaitingDefinition: definition === null,
      decision: await this.writeDecision(row, "approved", definition),
    };
  }

  /** Applies a rejection, which keeps the definition already recorded. */
  private async applyRejection(
    row: ReviewRow,
    target: Target,
  ): Promise<Applied> {
    return {
      awaitingDefinition: false,
      decision: await this.writeDecision(row, "rejected", target.definition),
    };
  }

  /** Applies one decided row to the database; throws a row error if it cannot be. */
  private async applyRow(
    row: ReviewRow,
    surveyId: null | string,
  ): Promise<EntryOutcome> {
    const [target] = await this.dataSource.query<Target[]>(READ_TARGET_SQL, [
      row.coinageId,
    ]);

    if (target === undefined) {
      throw new ReviewRowError(`Reading ${row.coinageId} does not exist`);
    }

    if (surveyId !== null && target.surveyId !== surveyId) {
      throw new ReviewRowError(
        `Reading ${row.coinageId} is not in survey ${surveyId}`,
      );
    }

    const applied =
      row.decision === "rejected"
        ? await this.applyRejection(row, target)
        : await this.applyApproval(row, target);

    return { applied, form: target.form, kind: "applied", row };
  }

  /** An empty count of rows by outcome. */
  private emptyTally(): DecisionTally {
    return { unchanged: 0, updated: 0 };
  }

  /** Reads one section of the file into what happened to it; only a row's own failure is reported. */
  private async importEntry(
    entry: ReviewRow | ReviewRowIssue,
    surveyId: null | string,
    seen: Map<string, number>,
  ): Promise<EntryOutcome> {
    const earlier =
      entry.coinageId === null ? undefined : seen.get(entry.coinageId);

    if (earlier !== undefined) {
      return {
        issue: this.issueOf(entry, `Coinage already appears in row ${earlier}`),
        kind: "error",
      };
    }

    if (entry.coinageId !== null) seen.set(entry.coinageId, entry.row);

    if (!this.isRow(entry)) return { issue: entry, kind: "error" };

    if (entry.decision === "pending") return { kind: "skipped" };

    try {
      return await this.applyRow(entry, surveyId);
    } catch (error) {
      if (error instanceof ReviewRowError) {
        return { issue: this.issueOf(entry, error.message), kind: "error" };
      }

      throw error;
    }
  }

  /** Whether the text is one of the decisions. */
  private isDecision(value: string): value is Decision {
    return (DECISIONS as readonly string[]).includes(value);
  }

  /** The issue a row's failure reports. */
  private issueOf(
    row: Pick<ReviewRowIssue, "coinageId" | "line" | "row">,
    message: string,
  ): ReviewRowIssue {
    return {
      coinageId: row.coinageId,
      line: row.line,
      message,
      row: row.row,
    };
  }

  /** Rejects a row whose Definition the next section may have cut short, since that section is not a coinage. */
  private markCutSections(
    sections: readonly ReadSection[],
  ): (ReviewRow | ReviewRowIssue)[] {
    return sections.map(({ entry }, index) =>
      this.isRow(entry) && sections[index + 1]?.identified === false
        ? {
            coinageId: entry.coinageId,
            line: entry.line,
            message: CUT_MESSAGE,
            row: entry.row,
          }
        : entry,
    );
  }

  /** How a row counts: changed, or already as written. */
  private outcomeOf({ decision }: Applied): keyof DecisionTally {
    return decision;
  }

  /** The decision a Decision line marks, or what is wrong with it. */
  private readDecision(decision: string | undefined): Decision | Problem {
    if (decision === undefined) {
      return { identified: true, message: 'it has no "- Decision:" line' };
    }

    const marked = decision.toLowerCase();

    return this.isDecision(marked)
      ? marked
      : {
          identified: true,
          message: `Decision "${decision}" is not approved, rejected or pending`,
        };
  }

  /** The form a heading spells and the uuid of the Coinage line, or what is wrong with them. */
  private readIdentity(
    heading: string,
    coinage: string | undefined,
  ): Problem | { readonly coinageId: string; readonly form: string } {
    const form = HEADING_PATTERN.exec(heading)?.[1];

    if (form === undefined) {
      return {
        identified: false,
        message: `"${heading}" is not a "## <rank>. <form>" heading; a Definition line may not start with two number signs and a space`,
      };
    }

    if (coinage === undefined) {
      return { identified: false, message: 'it has no "- Coinage:" line' };
    }

    return isUuid(coinage)
      ? { coinageId: coinage, form }
      : { identified: true, message: `Coinage "${coinage}" is not a uuid` };
  }

  /** The first `- <key>:` line before the definition, and the definition from its line to the end. */
  private readKeys(body: readonly string[]): {
    readonly coinage: string | undefined;
    readonly decision: string | undefined;
    readonly definition: string;
    readonly stray: string | undefined;
  } {
    let stray: string | undefined;
    let coinage: string | undefined;
    let decision: string | undefined;
    const definition: string[] = [];
    let inDefinition = false;

    for (const line of body) {
      if (inDefinition) {
        if (STRAY_KEY_PATTERN.test(line)) {
          stray ??= STRAY_KEYS.get(
            line.slice(2, line.indexOf(":")).toLowerCase(),
          );
        }

        definition.push(line);
      } else if (line.startsWith("- Definition:")) {
        inDefinition = true;
        definition.push(line.slice("- Definition:".length));
      } else if (line.startsWith("- Coinage:")) {
        coinage ??= line.slice("- Coinage:".length).trim();
      } else if (line.startsWith("- Decision:")) {
        decision ??= line.slice("- Decision:".length).trim();
      }
    }

    return {
      coinage,
      decision,
      definition: definition.join("\n").trim(),
      stray,
    };
  }

  /** A section as a row to apply, or an issue saying why it cannot be. */
  private readSection(section: Section, row: number): ReadSection {
    const { coinage, decision, definition, stray } = this.readKeys(
      section.body,
    );
    const identity = this.readIdentity(section.heading, coinage);
    const coinageId = coinage !== undefined && isUuid(coinage) ? coinage : null;
    const failure = ({ identified, message }: Problem): ReadSection => ({
      entry: { coinageId, line: section.line, message, row },
      identified,
    });

    if ("message" in identity) return failure(identity);

    if (stray !== undefined) {
      return failure({
        identified: true,
        message: `a "- ${stray}:" line after "- Definition:" is part of the definition; move it above the Definition`,
      });
    }

    const marked = this.readDecision(decision);

    if (typeof marked !== "string") return failure(marked);

    return {
      entry: {
        coinageId: identity.coinageId,
        decision: marked,
        definition,
        form: identity.form,
        line: section.line,
        row,
      },
      identified: true,
    };
  }

  /** The survey the header names, null if none; throws if the line is not a uuid. */
  private readSurvey(header: readonly string[]): null | string {
    const line = header.find((coinage) => coinage.startsWith("- Survey:"));

    if (line === undefined) return null;

    const survey = line.slice("- Survey:".length).trim();

    if (!isUuid(survey)) {
      throw new ReviewFormatError(
        `The header's Survey "${survey}" is not a uuid.`,
      );
    }

    return survey;
  }

  /** The sections, each from a line starting with two number signs and a space to the next. */
  private splitSections(lines: readonly string[]): Section[] {
    const headings = lines.flatMap((heading, index) =>
      heading.startsWith("## ") ? [{ heading, index }] : [],
    );

    return headings.map(({ heading, index }, position) => ({
      body: lines.slice(
        index + 1,
        headings[position + 1]?.index ?? lines.length,
      ),
      heading,
      line: index + 1,
    }));
  }

  /** Counts what the import did with each section of the file. */
  private summarize(input: {
    readonly outcomes: readonly EntryOutcome[];
    readonly surveyId: null | string;
  }): Omit<ImportReviewSummary, "text"> {
    const { outcomes, surveyId } = input;
    const approved = this.emptyTally();
    const rejected = this.emptyTally();
    const applied = outcomes.filter((outcome) => outcome.kind === "applied");
    let changed = false;

    for (const { applied: result, row } of applied) {
      const kind = this.outcomeOf(result);

      (row.decision === "approved" ? approved : rejected)[kind] += 1;
      changed ||= kind !== "unchanged";
    }

    return {
      approved,
      awaitingDefinition: applied
        .filter(({ applied: result }) => result.awaitingDefinition)
        .map(({ form, row }) => ({
          coinageId: row.coinageId,
          form,
          row: row.row,
        })),
      changed,
      errors: outcomes.flatMap((outcome) =>
        outcome.kind === "error" ? [outcome.issue] : [],
      ),
      rejected,
      rows: outcomes.length,
      skipped: outcomes.filter(({ kind }) => kind === "skipped").length,
      surveyId,
    };
  }

  /** One line of the summary: a decision's counts. */
  private tallyLine(name: string, counts: DecisionTally): string {
    return `${name}: ${counts.updated} updated, ${counts.unchanged} unchanged`;
  }

  /** The text without a leading byte order mark. */
  private withoutByteOrderMark(text: string): string {
    return text.codePointAt(0) === 0xfe_ff ? text.slice(1) : text;
  }

  /** Writes the reading's decision and definition, saying whether either changed. */
  private async writeDecision(
    row: ReviewRow,
    decision: "approved" | "rejected",
    definition: null | string,
  ): Promise<Applied["decision"]> {
    const written = await this.dataSource.query<{ id: string }[]>(
      UPDATE_DECISION_SQL,
      [row.coinageId, decision, definition],
    );

    return written.length === 0 ? "unchanged" : "updated";
  }

  // 🌎 Public Methods

  /** Imports the decisions a review file holds; throws only if the file is not a review file. */
  async importReview(input: ImportReviewInput): Promise<ImportReviewSummary> {
    const { text } = importReviewInputSchema.parse(input);
    const { entries, surveyId } = this.parseReview(text);
    const seen = new Map<string, number>();
    const outcomes: EntryOutcome[] = [];

    for (const entry of entries) {
      outcomes.push(await this.importEntry(entry, surveyId, seen));
    }

    const summary = this.summarize({ outcomes, surveyId });

    return { ...summary, text: this.renderSummary(summary) };
  }

  /** True if the entry is a row to apply, not an issue. */
  isRow(entry: ReviewRow | ReviewRowIssue): entry is ReviewRow {
    return "decision" in entry;
  }

  /** Reads a review file into one entry per section; throws if it is not a `sempientor-review 1` file. */
  parseReview(text: string): ParsedReview {
    const lines = this.withoutByteOrderMark(text)
      .split(/\r?\n/)
      .map((line) => line.trimEnd());
    const first = lines.findIndex((line) => line !== "");
    const format = HEADER_PATTERN.exec(lines[first] ?? "")?.[1];

    if (format === undefined) {
      throw new ReviewFormatError(
        `Not a review file: it must start with "# Coinage review (${REVIEW_FORMAT})".`,
      );
    }

    if (format !== REVIEW_FORMAT) {
      throw new ReviewFormatError(
        `Unsupported review format "${format}"; this reads "${REVIEW_FORMAT}".`,
      );
    }

    const sections = this.splitSections(lines);
    const headerEnd = (sections[0]?.line ?? lines.length + 1) - 1;

    return {
      entries: this.markCutSections(
        sections.map((section, index) => this.readSection(section, index + 1)),
      ),
      surveyId: this.readSurvey(lines.slice(first + 1, headerEnd)),
    };
  }

  /** The summary's text: counts per decision, what awaits a definition, and each error. */
  renderSummary(summary: Omit<ImportReviewSummary, "text">): string {
    const { approved, awaitingDefinition, errors, rejected } = summary;
    const survey =
      summary.surveyId === null ? "" : ` of survey ${summary.surveyId}`;

    return [
      `Read ${summary.rows} rows${survey}.`,
      this.tallyLine("Approved", approved),
      this.tallyLine("Rejected", rejected),
      `Pending: ${summary.skipped} skipped`,
      ...awaitingDefinition.map(
        ({ coinageId, form, row }) =>
          `Awaiting a definition: row ${row}, ${form} (${coinageId})`,
      ),
      ...errors.map(
        ({ line, message, row }) =>
          `Error in row ${row} (line ${line}): ${message}`,
      ),
      `Errors: ${errors.length}`,
      summary.changed ? "Changes were recorded." : "Nothing changed.",
    ].join("\n");
  }
}
