import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import {
  importReviewInputSchema,
  READ_TARGET_SQL,
  ReviewRowError,
  UPDATE_DECISION_SQL,
} from "./import-review.constants";
import {
  isRow,
  issueOf,
  parseReview,
  renderSummary,
  summarize,
} from "./import-review.utilities";

import type {
  Applied,
  EntryOutcome,
  ImportReviewInput,
  ImportReviewSummary,
  ReviewRow,
  ReviewRowIssue,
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

  constructor(private readonly dataSource: DataSource) {}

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
      row.candidateId,
    ]);

    if (target === undefined) {
      throw new ReviewRowError(`Reading ${row.candidateId} does not exist`);
    }

    if (surveyId !== null && target.surveyId !== surveyId) {
      throw new ReviewRowError(
        `Reading ${row.candidateId} is not in survey ${surveyId}`,
      );
    }

    const applied =
      row.decision === "rejected"
        ? await this.applyRejection(row, target)
        : await this.applyApproval(row, target);

    return { applied, form: target.form, kind: "applied", row };
  }

  /** Reads one section of the file into what happened to it; only a row's own failure is reported. */
  private async importEntry(
    entry: ReviewRow | ReviewRowIssue,
    surveyId: null | string,
    seen: Map<string, number>,
  ): Promise<EntryOutcome> {
    const earlier =
      entry.candidateId === null ? undefined : seen.get(entry.candidateId);

    if (earlier !== undefined) {
      return {
        issue: issueOf(entry, `Candidate already appears in row ${earlier}`),
        kind: "error",
      };
    }

    if (entry.candidateId !== null) seen.set(entry.candidateId, entry.row);

    if (!isRow(entry)) return { issue: entry, kind: "error" };

    if (entry.decision === "pending") return { kind: "skipped" };

    try {
      return await this.applyRow(entry, surveyId);
    } catch (error) {
      if (error instanceof ReviewRowError) {
        return { issue: issueOf(entry, error.message), kind: "error" };
      }

      throw error;
    }
  }

  /** Writes the reading's decision and definition, saying whether either changed. */
  private async writeDecision(
    row: ReviewRow,
    decision: "approved" | "rejected",
    definition: null | string,
  ): Promise<Applied["decision"]> {
    const written = await this.dataSource.query<{ id: string }[]>(
      UPDATE_DECISION_SQL,
      [row.candidateId, decision, definition],
    );

    return written.length === 0 ? "unchanged" : "updated";
  }

  // 🌎 Public Methods

  /** Imports the decisions a review file holds; throws only if the file is not a review file. */
  async importReview(input: ImportReviewInput): Promise<ImportReviewSummary> {
    const { text } = importReviewInputSchema.parse(input);
    const { entries, surveyId } = parseReview(text);
    const seen = new Map<string, number>();
    const outcomes: EntryOutcome[] = [];

    for (const entry of entries) {
      outcomes.push(await this.importEntry(entry, surveyId, seen));
    }

    const summary = summarize({ outcomes, surveyId });

    return { ...summary, text: renderSummary(summary) };
  }
}
