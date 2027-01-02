import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";

import { PostgresqlNormalizationFactsService } from "./modules/postgresql-normalization-facts/postgresql-normalization-facts.service";
import { PostgresqlNormalizationFormService } from "./modules/postgresql-normalization-form/postgresql-normalization-form.service";
import { PostgresqlNormalizationRenderService } from "./modules/postgresql-normalization-render/postgresql-normalization-render.service";
import {
  POSTGRES_NORMALIZATION_CERTAINTIES,
  POSTGRES_NORMALIZATION_KINDS,
} from "./postgresql-normalization-report.constants";

import type {
  PostgresNormalizationFinding,
  PostgresNormalizationReport,
  PostgresNormalizationReportTable,
  PostgresNormalizationTable,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationEvidence } from "./modules/postgresql-normalization-form/postgresql-normalization-form.types";
import type { PostgresNormalizationOutcome } from "./postgresql-normalization-report.types";

/**
 * Turns what was found into one report, always in the same order and with rounded counts.
 */
@Injectable()
export class PostgresqlNormalizationReportService {
  // 🏗 Dependency Injection

  constructor(
    private readonly facts: PostgresqlNormalizationFactsService,
    private readonly forms: PostgresqlNormalizationFormService,
    private readonly references: PostgresqlNormalizationReferencesService,
    private readonly renderer: PostgresqlNormalizationRenderService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What one table's findings, their counts being of the whole table, say of it. */
  private buildTable(
    evidence: PostgresNormalizationEvidence,
  ): PostgresNormalizationReportTable {
    const { schemaOnly, skipped, table } = evidence;
    const findings = this.sortBy(evidence.findings, (finding) =>
      this.rank(finding),
    );
    const redundantCells = this.facts.countRepeated(findings);
    const isTested =
      redundantCells > 0 ||
      (!schemaOnly &&
        table.estimatedRows > 0 &&
        skipped.every(({ columns }) => columns !== undefined));

    return {
      ...(table.estimatedRows === 0
        ? {}
        : { cells: table.estimatedRows * table.columns.length }),
      findings,
      name: table.name,
      ...this.forms.judge(evidence),
      ...(isTested ? { redundantCells } : {}),
    };
  }

  /** Where a finding stands: by certainty, then kind, then columns. */
  private rank({ candidate, grade }: PostgresNormalizationFinding): string {
    return [
      POSTGRES_NORMALIZATION_CERTAINTIES.findIndex(({ grades }) =>
        grades.has(grade),
      ),
      POSTGRES_NORMALIZATION_KINDS.indexOf(candidate.kind),
      ...("determinant" in candidate ? candidate.determinant : []),
      ...this.references.listColumns(candidate),
      JSON.stringify(candidate),
    ].join(" ");
  }

  /** Rounds every number, so that a few rows more or less change nothing. */
  private round(
    report: PostgresNormalizationReport,
  ): PostgresNormalizationReport {
    return {
      skipped: report.skipped,
      tables: report.tables.map((table) => ({
        ...table,
        ...this.roundCounts(table, ["cells", "redundantCells"]),
        findings: table.findings.map((finding) => ({
          ...finding,
          ...this.roundCounts(finding, [
            "redundantCells",
            "rows",
            "sampledRows",
          ]),
          ...(finding.score === undefined
            ? {}
            : { score: this.roundScore(finding.score) }),
        })),
      })),
    };
  }

  /** Rounds those counts that are there to whole numbers of two significant digits. */
  private roundCounts<Name extends string>(
    counts: Readonly<Partial<Record<Name, number>>>,
    names: readonly Name[],
  ): Partial<Record<Name, number>> {
    const rounded: Partial<Record<Name, number>> = {};
    for (const name of names) {
      const count = counts[name];
      if (count !== undefined) {
        rounded[name] = Number(Math.round(count).toPrecision(2));
      }
    }

    return rounded;
  }

  /** Rounds down, so that only what always holds reads 1. */
  private roundScore(score: number): number {
    // 0.29 * 100 is a little under 29.
    return Math.floor(Number((score * 100).toPrecision(12))) / 100;
  }

  /** Turns the count of a sample into one of the whole table. */
  private scale(
    finding: PostgresNormalizationFinding,
    { estimatedRows }: PostgresNormalizationTable,
  ): PostgresNormalizationFinding {
    const { redundantCells, sampledRows } = finding;
    if (redundantCells === undefined || sampledRows === undefined) {
      return finding;
    }

    return {
      ...finding,
      redundantCells: (redundantCells * estimatedRows) / sampledRows,
    };
  }

  /** In a fixed locale, so that every machine sorts alike. */
  private sortBy<Item>(
    items: readonly Item[],
    name: (item: Item) => string,
  ): Item[] {
    return items.toSorted((left, right) => {
      const [first, second] = [name(left), name(right)];

      // `a1` and `a01` are equal as numbers.
      return (
        first.localeCompare(second, "en", { numeric: true }) ||
        Number(first > second) - Number(first < second)
      );
    });
  }

  // 🌎 Public Methods

  /** Builds the report of what a run read and found, its counts rounded. */
  build({
    candidates,
    counted,
    findings,
    refuted,
    schemaOnly,
    skipped,
  }: PostgresNormalizationOutcome): PostgresNormalizationReport {
    const entries = new Map(
      [...counted.skipped, ...skipped].map((entry) => [
        JSON.stringify([entry.reason, entry.table, entry.columns ?? []]),
        entry,
      ]),
    );

    return this.round({
      skipped: this.sortBy([...entries], ([name]) => name).map(
        ([, entry]) => entry,
      ),
      tables: this.sortBy(counted.tables, ({ name }) => name).map((table) =>
        this.buildTable({
          candidates: candidates.filter((entry) => entry.table === table.name),
          findings: findings
            .filter(({ candidate }) => candidate.table === table.name)
            .map((finding) => this.scale(finding, table)),
          refuted: refuted.get(table.name) ?? new Set(),
          schemaOnly,
          skipped: skipped.filter((entry) => entry.table === table.name),
          table,
        }),
      ),
    });
  }

  /** Renders the report as a Markdown page. */
  renderMarkdown(report: PostgresNormalizationReport): string {
    return this.renderer.renderMarkdown(report);
  }
}
