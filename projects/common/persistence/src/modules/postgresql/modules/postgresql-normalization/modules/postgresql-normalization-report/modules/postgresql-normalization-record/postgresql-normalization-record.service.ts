import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";
import { POSTGRES_NORMALIZATION_LATE_REASON } from "../../../postgresql-normalization-query/postgresql-normalization-query.constants";
import { PostgresqlNormalizationReportService } from "../../postgresql-normalization-report.service";

import {
  POSTGRES_NORMALIZATION_COMPARISON_INTRODUCTION,
  POSTGRES_NORMALIZATION_COMPARISON_PARTS,
  POSTGRES_NORMALIZATION_SCHEMA_KINDS,
  POSTGRES_NORMALIZATION_SEVERAL_REASONS,
} from "./postgresql-normalization-record.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationFinding,
  PostgresNormalizationReport,
  PostgresNormalizationReportTable,
} from "../../../../postgresql-normalization.types";
import type { PostgresNormalizationNeed } from "../../../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.types";
import type { PostgresNormalizationRecordComparison } from "./postgresql-normalization-record.types";

/**
 * Tells what is new and what is gone since a report was recorded. What a run did not test is neither.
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

  /** The table of a report that has all the columns needed. */
  private findTable(
    { tables }: PostgresNormalizationReport,
    { columns, table }: PostgresNormalizationNeed,
  ): PostgresNormalizationReportTable | undefined {
    return tables.find(
      (one) =>
        one.name === table &&
        columns.every((column) => one.columns.includes(column)),
    );
  }

  /** Whether a run proves that a recorded finding, which it did not find, is over. */
  private isGone(
    { candidate, sampledRows }: PostgresNormalizationFinding,
    current: PostgresNormalizationReport,
  ): boolean {
    const { kind, table } = candidate;
    const needs = this.references.listNeeds(candidate);
    if (needs.some((need) => this.isLost(need, current))) {
      return true;
    }
    const own = this.findTable(current, { columns: [], table });
    if (own === undefined || POSTGRES_NORMALIZATION_SCHEMA_KINDS.has(kind)) {
      return own !== undefined;
    }

    return (
      this.isTested(table, current) &&
      // A sample that disagrees says nothing of whether most rows still agree.
      !(own.sampled && sampledRows === undefined) &&
      this.isRead(candidate, current)
    );
  }

  /** Whether the schema no longer has a table or its columns. One that was not read says nothing. */
  private isLost(
    need: PostgresNormalizationNeed,
    current: PostgresNormalizationReport,
  ): boolean {
    const names = current.tables.map(({ name }) => name);
    const skipped = current.skipped.map(({ table }) => table);
    if (names.includes(need.table)) {
      return this.findTable(current, need) === undefined;
    }
    const schema = need.table.slice(0, need.table.indexOf(".") + 1);

    return (
      !skipped.includes(need.table) &&
      [...names, ...skipped].some((name) => name.startsWith(schema))
    );
  }

  /** Whether a finding is not recorded, or was only a suspicion. */
  private isNew(
    { candidate, grade }: PostgresNormalizationFinding,
    earlier: PostgresNormalizationFinding | undefined,
    recorded: PostgresNormalizationReport,
  ): boolean {
    if (earlier) {
      return earlier.grade === "suspected" && grade !== "suspected";
    }

    return (
      grade !== "suspected" ||
      POSTGRES_NORMALIZATION_SCHEMA_KINDS.has(candidate.kind) ||
      // The rows had refuted it, which a run without them cannot know.
      !this.isTested(candidate.table, recorded) ||
      this.references
        .listNeeds(candidate)
        .some((need) => this.findTable(recorded, need) === undefined)
    );
  }

  /** Whether every table and column that a candidate needs was read. */
  private isRead(
    candidate: PostgresNormalizationCandidate,
    current: PostgresNormalizationReport,
  ): boolean {
    const needs = this.references.listNeeds(candidate);
    const hasSeveral =
      "determinant" in candidate &&
      (candidate.kind === "independent-lists" ||
        candidate.determinant.length > 1);
    const skipped = current.skipped.filter(
      ({ reason }) =>
        hasSeveral ||
        !POSTGRES_NORMALIZATION_SEVERAL_REASONS.some((start) =>
          reason.startsWith(start),
        ),
    );

    return needs.every(
      (need) =>
        this.findTable(current, need) !== undefined &&
        !skipped.some(
          ({ columns, table }) =>
            table === need.table &&
            (columns === undefined ||
              columns.some((column) => need.columns.includes(column))),
        ),
    );
  }

  /** Whether a table's rows were tested, and no test stopped the others. */
  private isTested(
    table: string,
    { skipped, tables }: PostgresNormalizationReport,
  ): boolean {
    return (
      tables.some(
        ({ name, redundantCells }) =>
          name === table && redundantCells !== undefined,
      ) &&
      !skipped.some(
        (entry) => entry.table === table && entry.columns === undefined,
      )
    );
  }

  /** Every finding by its kind, tables, and columns, which tell it from any other. */
  private keyFindings({
    tables,
  }: PostgresNormalizationReport): Map<string, PostgresNormalizationFinding> {
    return new Map(
      tables
        .flatMap(({ findings }) => findings)
        .map((finding) => {
          const { candidate } = finding;

          return [
            JSON.stringify([
              candidate.kind,
              this.references
                .listNeeds(candidate)
                .map(({ columns, table }) => [table, columns]),
              "lists" in candidate ? candidate.lists : [],
            ]),
            finding,
          ];
        }),
    );
  }

  // 🌎 Public Methods

  /** What is new and what is gone, each in its report's order. Without a recorded report, everything is new. */
  compare(
    recorded: PostgresNormalizationReport | undefined,
    current: PostgresNormalizationReport,
  ): PostgresNormalizationRecordComparison {
    const before = recorded ?? { skipped: [], tables: [] };
    const earlier = this.keyFindings(before);
    const now = this.keyFindings(current);

    return {
      gone: [...earlier]
        .filter(
          ([key, finding]) => !now.has(key) && this.isGone(finding, current),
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

  /** The report to record: the one already there when only what ran out of time differs. */
  settle(
    recorded: PostgresNormalizationReport | undefined,
    current: PostgresNormalizationReport,
  ): PostgresNormalizationReport {
    return recorded &&
      this.reports.renderJson(this.blankLate(recorded)) ===
        this.reports.renderJson(this.blankLate(current))
      ? recorded
      : current;
  }
}
