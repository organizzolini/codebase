import { Injectable } from "@nestjs/common";

import { DataSource } from "@codebase/sempientor-db";

import { CoinageConflictError } from "../record-coinages/record-coinages.constants";
import { RecordCoinagesService } from "../record-coinages/record-coinages.service";

import {
  importReviewInputSchema,
  READ_TARGET_SQL,
  ReviewRowError,
  UPSERT_DECISION_SQL,
} from "./import-review.constants";
import { ReviewDocumentService } from "./modules/review-document/review-document.service";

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
 * Imports a marked-up review file: decisions land in their own table beside
 * the machine's verdicts, and an approved candidate with a definition becomes a
 * coinage. Each row applies alone, a bad row is reported, and the same file
 * again changes nothing.
 */
@Injectable()
export class ImportReviewService {
  // 🏗 Dependency Injection

  constructor(
    private readonly reviewDocument: ReviewDocumentService,
    private readonly dataSource: DataSource,
    private readonly coinages: RecordCoinagesService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Applies an approval; its definition is the file's, else the one already recorded, so a blank never erases. */
  private async applyApproval(
    row: ReviewRow,
    target: Target,
  ): Promise<Applied> {
    const definition =
      row.definition === ""
        ? (target.decisionDefinition ?? target.coinageDefinition)
        : row.definition;

    if (definition === null) {
      return {
        awaitingDefinition: true,
        coinage: null,
        decision: await this.writeDecision(row, "approved", null),
      };
    }

    const coinage = await this.writeCoinage(
      row.candidateId,
      definition,
      target,
    );

    return {
      awaitingDefinition: false,
      coinage,
      decision: await this.writeDecision(row, "approved", definition),
    };
  }

  /** Applies a rejection, which refuses to unmake a coinage. */
  private async applyRejection(
    row: ReviewRow,
    target: Target,
  ): Promise<Applied> {
    if (target.coinageDefinition !== null) {
      throw new ReviewRowError(
        `${target.form} is already a coinage, so it cannot be rejected; the coinage and its decision are left as they are`,
      );
    }

    return {
      awaitingDefinition: false,
      coinage: null,
      decision: await this.writeDecision(row, "rejected", null),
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
      throw new ReviewRowError(`Candidate ${row.candidateId} does not exist`);
    }

    if (surveyId !== null && target.surveyId !== surveyId) {
      throw new ReviewRowError(
        `Candidate ${row.candidateId} is not in survey ${surveyId}`,
      );
    }

    if (target.isCell && row.decision === "approved") {
      throw new ReviewRowError(
        `${target.form} is a semantic cell, which has no word yet, so it cannot be approved; a later step must propose a word for it`,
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
        issue: this.reviewDocument.issueOf(
          entry,
          `Candidate already appears in row ${earlier}`,
        ),
        kind: "error",
      };
    }

    if (entry.candidateId !== null) seen.set(entry.candidateId, entry.row);

    if (!this.reviewDocument.isRow(entry))
      return { issue: entry, kind: "error" };

    if (entry.decision === "pending") return { kind: "skipped" };

    try {
      return await this.applyRow(entry, surveyId);
    } catch (error) {
      if (
        error instanceof ReviewRowError ||
        error instanceof CoinageConflictError
      ) {
        return {
          issue: this.reviewDocument.issueOf(entry, error.message),
          kind: "error",
        };
      }

      throw error;
    }
  }

  /** Records the coinage, replacing a definition only if it is the one this import wrote earlier. */
  private async writeCoinage(
    candidateId: string,
    definition: string,
    target: Target,
  ): Promise<Applied["coinage"]> {
    const wroteIt =
      target.coinageDefinition !== null &&
      target.decisionDefinition === target.coinageDefinition;

    if (wroteIt) {
      const { revised } = await this.coinages.reviseCoinage({
        candidateId,
        definition,
      });

      return revised ? "revised" : null;
    }

    const { created } = await this.coinages.recordCoinage({
      candidateId,
      definition,
    });

    return created ? "created" : null;
  }

  /** Writes the decision row, saying whether it was new, changed or already so. */
  private async writeDecision(
    row: ReviewRow,
    decision: "approved" | "rejected",
    definition: null | string,
  ): Promise<Applied["decision"]> {
    const [written] = await this.dataSource.query<{ inserted: boolean }[]>(
      UPSERT_DECISION_SQL,
      [row.candidateId, decision, definition],
    );

    if (written === undefined) return "unchanged";

    return written.inserted ? "inserted" : "updated";
  }

  // 🌎 Public Methods

  /** Imports the decisions a review file holds; throws only if the file is not a review file. */
  async importReview(input: ImportReviewInput): Promise<ImportReviewSummary> {
    const { text } = importReviewInputSchema.parse(input);
    const { entries, surveyId } = this.reviewDocument.parseReview(text);
    const seen = new Map<string, number>();
    const outcomes: EntryOutcome[] = [];

    for (const entry of entries) {
      outcomes.push(await this.importEntry(entry, surveyId, seen));
    }

    const summary = this.reviewDocument.summarize({ outcomes, surveyId });

    return { ...summary, text: this.reviewDocument.renderSummary(summary) };
  }
}
