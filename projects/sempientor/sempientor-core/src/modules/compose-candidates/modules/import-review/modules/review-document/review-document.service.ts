import { Injectable } from "@nestjs/common";

import { REVIEW_FORMAT } from "../../../export-candidates/export-candidates.constants";
import {
  CUT_MESSAGE,
  DECISIONS,
  HEADER_PATTERN,
  HEADING_PATTERN,
  isUuid,
  ReviewFormatError,
  STRAY_KEY_PATTERN,
  STRAY_KEYS,
} from "../../import-review.constants";

import type {
  Applied,
  AppliedOutcome,
  Decision,
  DecisionTally,
  EntryOutcome,
  ImportReviewSummary,
  ParsedReview,
  Problem,
  ReadSection,
  ReviewRow,
  ReviewRowIssue,
  Section,
} from "../../import-review.types";

/**
 * Reads a coinage review document into its rows and the problems in them, and renders and tallies the summary of an import, with no database or model behind it.
 */
@Injectable()
export class ReviewDocumentService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How many coinages the applied rows recorded for the first time and how many they revised. */
  private countCoinages(applied: readonly AppliedOutcome[]): {
    recorded: number;
    revised: number;
  } {
    return {
      recorded: applied.filter(
        ({ applied: { coinage } }) => coinage === "created",
      ).length,
      revised: applied.filter(
        ({ applied: { coinage } }) => coinage === "revised",
      ).length,
    };
  }

  /** An empty count of rows by outcome. */
  private emptyTally(): DecisionTally {
    return { imported: 0, unchanged: 0, updated: 0 };
  }

  /** Whether the text is one of the decisions. */
  private isDecision(value: string): value is Decision {
    return (DECISIONS as readonly string[]).includes(value);
  }

  /** Rejects a row whose Definition the next section may have cut short, since that section is not a candidate. */
  private markCutSections(
    sections: readonly ReadSection[],
  ): (ReviewRow | ReviewRowIssue)[] {
    return sections.map(({ entry }, index) =>
      this.isRow(entry) && sections[index + 1]?.identified === false
        ? {
            candidateId: entry.candidateId,
            line: entry.line,
            message: CUT_MESSAGE,
            row: entry.row,
          }
        : entry,
    );
  }

  /** How a row counts: new, changed in any way, or already as written. */
  private outcomeOf({ coinage, decision }: Applied): keyof DecisionTally {
    if (decision === "inserted") return "imported";

    return decision === "updated" || coinage !== null ? "updated" : "unchanged";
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

  /** The form a heading spells and the uuid of the Candidate line, or what is wrong with them. */
  private readIdentity(
    heading: string,
    candidate: string | undefined,
  ): Problem | { readonly candidateId: string; readonly form: string } {
    const form = HEADING_PATTERN.exec(heading)?.[1];

    if (form === undefined) {
      return {
        identified: false,
        message: `"${heading}" is not a "## <rank>. <form>" heading; a Definition line may not start with two number signs and a space`,
      };
    }

    if (candidate === undefined) {
      return { identified: false, message: 'it has no "- Candidate:" line' };
    }

    return isUuid(candidate)
      ? { candidateId: candidate, form }
      : { identified: true, message: `Candidate "${candidate}" is not a uuid` };
  }

  /** The first `- <key>:` line before the definition, and the definition from its line to the end. */
  private readKeys(body: readonly string[]): {
    readonly candidate: string | undefined;
    readonly decision: string | undefined;
    readonly definition: string;
    readonly stray: string | undefined;
  } {
    let stray: string | undefined;
    let candidate: string | undefined;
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
      } else if (line.startsWith("- Candidate:")) {
        candidate ??= line.slice("- Candidate:".length).trim();
      } else if (line.startsWith("- Decision:")) {
        decision ??= line.slice("- Decision:".length).trim();
      }
    }

    return {
      candidate,
      decision,
      definition: definition.join("\n").trim(),
      stray,
    };
  }

  /** A section as a row to apply, or an issue saying why it cannot be. */
  private readSection(section: Section, row: number): ReadSection {
    const { candidate, decision, definition, stray } = this.readKeys(
      section.body,
    );
    const identity = this.readIdentity(section.heading, candidate);
    const candidateId =
      candidate !== undefined && isUuid(candidate) ? candidate : null;
    const failure = ({ identified, message }: Problem): ReadSection => ({
      entry: { candidateId, line: section.line, message, row },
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
        candidateId: identity.candidateId,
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
    const line = header.find((candidate) => candidate.startsWith("- Survey:"));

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

  /** The decision counts of the applied rows, and whether any of them changed something. */
  private tallyApplied(applied: readonly AppliedOutcome[]): {
    approved: DecisionTally;
    changed: boolean;
    rejected: DecisionTally;
  } {
    const approved = this.emptyTally();
    const rejected = this.emptyTally();
    let changed = false;

    for (const { applied: result, row } of applied) {
      const kind = this.outcomeOf(result);

      (row.decision === "approved" ? approved : rejected)[kind] += 1;
      changed ||= kind !== "unchanged";
    }

    return { approved, changed, rejected };
  }

  // 🌎 Public Methods

  /** One line of the summary: a decision's counts. */
  private tallyLine(name: string, counts: DecisionTally): string {
    return `${name}: ${counts.imported} imported, ${counts.updated} updated, ${counts.unchanged} unchanged`;
  }

  /** The text without a leading byte order mark. */
  private withoutByteOrderMark(text: string): string {
    return text.codePointAt(0) === 0xfe_ff ? text.slice(1) : text;
  }

  /** True if the entry is a row to apply, not an issue. */
  isRow(entry: ReviewRow | ReviewRowIssue): entry is ReviewRow {
    return "decision" in entry;
  }

  /** The issue a row's failure reports. */
  issueOf(
    row: Pick<ReviewRowIssue, "candidateId" | "line" | "row">,
    message: string,
  ): ReviewRowIssue {
    return {
      candidateId: row.candidateId,
      line: row.line,
      message,
      row: row.row,
    };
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
        `Not a review file: it must start with "# Candidate review (${REVIEW_FORMAT})".`,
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
    const { approved, awaitingDefinition, coinages, errors, rejected } =
      summary;
    const survey =
      summary.surveyId === null ? "" : ` of survey ${summary.surveyId}`;

    return [
      `Read ${summary.rows} rows${survey}.`,
      this.tallyLine("Approved", approved),
      this.tallyLine("Rejected", rejected),
      `Pending: ${summary.skipped} skipped`,
      `Coinages: ${coinages.recorded} recorded, ${coinages.revised} revised`,
      ...awaitingDefinition.map(
        ({ candidateId, form, row }) =>
          `Awaiting a definition: row ${row}, ${form} (${candidateId})`,
      ),
      ...errors.map(
        ({ line, message, row }) =>
          `Error in row ${row} (line ${line}): ${message}`,
      ),
      `Errors: ${errors.length}`,
      summary.changed ? "Changes were recorded." : "Nothing changed.",
    ].join("\n");
  }

  /** Counts what the import did with each section of the file. */
  summarize(input: {
    readonly outcomes: readonly EntryOutcome[];
    readonly surveyId: null | string;
  }): Omit<ImportReviewSummary, "text"> {
    const { outcomes, surveyId } = input;
    const applied = outcomes.filter((outcome) => outcome.kind === "applied");
    const { approved, changed, rejected } = this.tallyApplied(applied);

    return {
      approved,
      awaitingDefinition: applied
        .filter(({ applied: result }) => result.awaitingDefinition)
        .map(({ form, row }) => ({
          candidateId: row.candidateId,
          form,
          row: row.row,
        })),
      changed,
      coinages: this.countCoinages(applied),
      errors: outcomes.flatMap((outcome) =>
        outcome.kind === "error" ? [outcome.issue] : [],
      ),
      rejected,
      rows: outcomes.length,
      skipped: outcomes.filter(({ kind }) => kind === "skipped").length,
      surveyId,
    };
  }
}
