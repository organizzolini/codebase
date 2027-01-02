import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import {
  POSTGRES_NORMALIZATION_LATE_REASON,
  POSTGRES_NORMALIZATION_PASSING_REASONS,
} from "../../../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationReportService } from "../../postgresql-normalization-report.service";

import {
  POSTGRES_NORMALIZATION_COMPARISON_INTRODUCTION,
  POSTGRES_NORMALIZATION_COMPARISON_PARTS,
  POSTGRES_NORMALIZATION_SCHEMA_KINDS,
} from "./postgresql-normalization-record.constants";

import type {
  PostgresNormalizationAnalysis,
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationRefutation,
  PostgresNormalizationReport,
} from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationNeed } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.types";
import type { PostgresNormalizationRecordComparison } from "./postgresql-normalization-record.types";

/**
 * Tells what is new and what is gone since a report was recorded, and what to record next. What a run left undecided is neither.
 */
@Injectable()
export class PostgresqlNormalizationRecordService {
  // 🏗 Dependency Injection

  constructor(
    private readonly references: PostgresqlNormalizationReferencesService,
    private readonly reports: PostgresqlNormalizationReportService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Empties the column lists of what ran out of time, which the server's speed decides. */
  private blankLate({
    skipped,
    tables,
  }: PostgresNormalizationReport): PostgresNormalizationReport {
    return {
      skipped: skipped.map((entry) =>
        entry.columns && entry.reason === POSTGRES_NORMALIZATION_LATE_REASON
          ? { ...entry, columns: [] }
          : entry,
      ),
      tables,
    };
  }

  /** Whether this run proves that a recorded finding, which it did not find, is over. What it left undecided stays. */
  private isGone(
    { candidate, sampledRows }: PostgresNormalizationFinding,
    current: PostgresNormalizationReport,
    refutation: PostgresNormalizationRefutation | undefined,
  ): boolean {
    const { kind, table } = candidate;
    if (
      this.references
        .listNeeds(candidate)
        .some((need) => this.isLost(need, current))
    ) {
      return true;
    }
    if (POSTGRES_NORMALIZATION_SCHEMA_KINDS.has(kind)) {
      return current.tables.some(({ name }) => name === table);
    }

    return (
      refutation !== undefined &&
      // A sample that disagrees says nothing of whether most rows still agree.
      !(refutation.sampled && sampledRows === undefined)
    );
  }

  /** Whether the schema no longer has a table or its columns. A schema without any table was not read. */
  private isLost(
    need: PostgresNormalizationNeed,
    current: PostgresNormalizationReport,
  ): boolean {
    const schema = need.table.slice(0, need.table.indexOf(".") + 1);

    return (
      this.isMissing(need, current) &&
      [
        ...current.tables.map(({ name }) => name),
        ...current.skipped.map(({ table }) => table),
      ].some((name) => name.startsWith(schema))
    );
  }

  /** Whether a report knows nothing of a table, or not of all its columns. The columns of one skipped are not known. */
  private isMissing(
    { columns, table }: PostgresNormalizationNeed,
    { skipped, tables }: PostgresNormalizationReport,
  ): boolean {
    const found = tables.find(({ name }) => name === table);

    return found === undefined
      ? skipped.every((entry) => entry.table !== table)
      : columns.some((column) => !found.columns.includes(column));
  }

  /** Whether a finding is not recorded, or was only suspected or doubted. Only a changed schema makes a mere suspicion new. */
  private isNew(
    { candidate, doubts, grade }: PostgresNormalizationFinding,
    earlier: PostgresNormalizationFinding | undefined,
    recorded: PostgresNormalizationReport,
  ): boolean {
    if (earlier) {
      return (
        grade !== "suspected" &&
        (earlier.grade === "suspected" ||
          (earlier.doubts !== undefined && doubts === undefined))
      );
    }

    return (
      grade !== "suspected" ||
      // The record lists all of these for each table that it could read.
      (POSTGRES_NORMALIZATION_SCHEMA_KINDS.has(candidate.kind) &&
        recorded.tables.some(({ name }) => name === candidate.table)) ||
      this.references
        .listNeeds(candidate)
        .some((need) => this.isMissing(need, recorded))
    );
  }

  /** Recorded findings of tables left untested by chance, which this run neither found nor proved over. */
  private keepUntested(
    recorded: PostgresNormalizationReport,
    current: Omit<PostgresNormalizationAnalysis, "examples">,
    now: ReadonlyMap<string, PostgresNormalizationFinding>,
  ): Map<string, PostgresNormalizationFinding> {
    const untested = new Set(
      current.skipped
        .filter(({ reason }) =>
          POSTGRES_NORMALIZATION_PASSING_REASONS.has(reason),
        )
        .map(({ table }) => table),
    );
    const over = this.keyCandidates(current.refuted);
    const earlier = this.keyCandidates(
      recorded.tables.flatMap(({ findings }) => findings),
    );

    return new Map(
      [...earlier].filter(
        ([key, finding]) =>
          untested.has(finding.candidate.table) &&
          finding.grade !== "suspected" &&
          // A mere suspicion is not found.
          (now.get(key)?.grade ?? "suspected") === "suspected" &&
          !this.isGone(finding, current, over.get(key)),
      ),
    );
  }

  /** Findings or refutations by kind, tables, and columns, which tell a candidate from any other. */
  private keyCandidates<
    Item extends { readonly candidate: PostgresNormalizationCandidate },
  >(items: readonly Item[]): Map<string, Item> {
    return new Map(
      items.map((item) => {
        const { candidate } = item;

        return [
          JSON.stringify([
            candidate.kind,
            this.references
              .listNeeds(candidate)
              .map(({ columns, table }) => [table, columns]),
            "lists" in candidate ? candidate.lists : [],
          ]),
          item,
        ];
      }),
    );
  }

  // 🌎 Public Methods

  /** What is new and what is gone, in report order. Without a recorded report, everything is new. */
  compare(
    recorded: PostgresNormalizationReport | undefined,
    current: Omit<PostgresNormalizationAnalysis, "examples">,
  ): PostgresNormalizationRecordComparison {
    const before = recorded ?? { skipped: [], tables: [] };
    const earlier = this.keyCandidates(
      before.tables.flatMap(({ findings }) => findings),
    );
    const now = this.keyCandidates(
      current.tables.flatMap(({ findings }) => findings),
    );
    const over = this.keyCandidates(current.refuted);

    return {
      gone: [...earlier]
        .filter(
          ([key, finding]) =>
            !now.has(key) && this.isGone(finding, current, over.get(key)),
        )
        .map(([, finding]) => finding),
      new: [...now]
        .filter(([key, finding]) =>
          this.isNew(finding, earlier.get(key), before),
        )
        .map(([, finding]) => finding),
    };
  }

  /** Renders a Markdown section for a reader who never saw the report, empty when nothing differs. */
  renderComparison(
    title: string,
    comparison: PostgresNormalizationRecordComparison,
  ): string {
    const parts: string[] = [];
    for (const {
      introduction,
      part,
      title: name,
    } of POSTGRES_NORMALIZATION_COMPARISON_PARTS) {
      const findings = comparison[part];
      if (findings.length > 0) {
        parts.push(
          `### ${name}`,
          introduction,
          this.reports.renderFindings(findings),
        );
      }
    }

    return parts.length === 0
      ? ""
      : `${[`## ${title}`, POSTGRES_NORMALIZATION_COMPARISON_INTRODUCTION, ...parts].join("\n\n")}\n`;
  }

  /** The report to record, or the one already there when only what ran out of time differs. */
  settle(
    recorded: PostgresNormalizationReport | undefined,
    current: Omit<PostgresNormalizationAnalysis, "examples">,
  ): PostgresNormalizationReport {
    if (!recorded) {
      return current;
    }

    const now = this.keyCandidates(
      current.tables.flatMap(({ findings }) => findings),
    );
    const kept = this.keepUntested(recorded, current, now);
    const report =
      kept.size === 0
        ? current
        : this.reports.amend(
            current,
            [...new Map([...now, ...kept]).values()],
            current.catalog,
          );

    return this.reports.renderJson(this.blankLate(recorded)) ===
      this.reports.renderJson(this.blankLate(report))
      ? recorded
      : report;
  }
}
