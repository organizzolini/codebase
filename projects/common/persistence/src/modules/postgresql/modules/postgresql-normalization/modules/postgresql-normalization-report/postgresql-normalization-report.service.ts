import { Injectable } from "@nestjs/common";

import { PostgresqlNormalizationReferencesService } from "../postgresql-normalization-candidates/modules/postgresql-normalization-references/postgresql-normalization-references.service";

import { PostgresqlNormalizationFormService } from "./modules/postgresql-normalization-form/postgresql-normalization-form.service";
import { PostgresqlNormalizationRenderService } from "./modules/postgresql-normalization-render/postgresql-normalization-render.service";
import {
  POSTGRES_NORMALIZATION_CERTAINTIES,
  POSTGRES_NORMALIZATION_CONFIRMED_GRADES,
  POSTGRES_NORMALIZATION_KINDS,
  POSTGRES_NORMALIZATION_LINE_WIDTH,
  POSTGRES_NORMALIZATION_REPORT_SCHEMA,
  POSTGRES_NORMALIZATION_SPREAD_ARRAY_PATTERN,
} from "./postgresql-normalization-report.constants";

import type {
  PostgresNormalizationCatalog,
  PostgresNormalizationFinding,
  PostgresNormalizationOptions,
  PostgresNormalizationReport,
  PostgresNormalizationReportTable,
  PostgresNormalizationTable,
  PostgresNormalizationTested,
  PostgresNormalizationTestedCatalog,
} from "../../postgresql-normalization.types";
import type { PostgresNormalizationEvidence } from "./modules/postgresql-normalization-form/postgresql-normalization-form.types";

/**
 * Turns what was found into one report, always in the same order, and writes it with rounded counts.
 */
@Injectable()
export class PostgresqlNormalizationReportService {
  // 🏗 Dependency Injection

  constructor(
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
    const redundantCells = this.countRedundantCells(findings);
    const isTested =
      redundantCells > 0 ||
      (!schemaOnly &&
        table.estimatedRows > 0 &&
        skipped.every(({ columns }) => columns !== undefined));

    return {
      ...(table.estimatedRows === 0
        ? {}
        : { cells: table.estimatedRows * table.columns.length }),
      columns: this.listColumns(evidence),
      findings,
      name: table.name,
      ...this.forms.judge(evidence),
      ...(isTested ? { redundantCells } : {}),
    };
  }

  /** Counts each column once, by the confirmed finding that repeats it most. */
  private countRedundantCells(
    findings: readonly PostgresNormalizationFinding[],
  ): number {
    const counts = new Map<string, number>();
    for (const { candidate, grade, redundantCells = 0 } of findings) {
      if (POSTGRES_NORMALIZATION_CONFIRMED_GRADES.has(grade)) {
        const columns = this.references.listRepeated(candidate);
        for (const column of columns) {
          counts.set(
            column,
            Math.max(counts.get(column) ?? 0, redundantCells / columns.length),
          );
        }
      }
    }

    return [...counts.values()].reduce((total, count) => total + count, 0);
  }

  /** Puts an array on one line, unless it is too long or holds only longer arrays. */
  private joinArray(spread: string): string {
    const items = spread.split("\n").slice(1, -1);
    const joined = spread
      .replaceAll(/(?<=\[)\n *|\n *(?=\])/gu, "")
      .replaceAll(/\n */gu, " ");
    const isTable =
      items.length > 1 &&
      items.every((item) => /^ *\["/u.test(item) && item.includes('", "'));

    return isTable || joined.length > POSTGRES_NORMALIZATION_LINE_WIDTH
      ? spread
      : joined;
  }

  /** A table's columns by name. Those that no deployed table has yet are named as skipped alone. */
  private listColumns({
    skipped,
    table,
  }: PostgresNormalizationEvidence): string[] {
    const names = new Set([
      ...table.columns.map(({ name }) => name),
      ...skipped.flatMap(({ columns = [] }) => columns),
    ]);

    return this.sortBy([...names], (name) => name);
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
          ...(finding.support === undefined
            ? {}
            : { support: Number(finding.support.toPrecision(2)) }),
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

  /** Judges the tables of a report anew by other findings, whose counts are already of the whole table. */
  amend(
    report: PostgresNormalizationReport,
    findings: readonly PostgresNormalizationFinding[],
    catalog: PostgresNormalizationCatalog,
  ): PostgresNormalizationReport {
    const { skipped } = report;
    const tables: PostgresNormalizationReportTable[] = [];
    for (const table of this.sortBy(catalog.tables, ({ name }) => name)) {
      const own = findings.filter(
        ({ candidate }) => candidate.table === table.name,
      );
      tables.push(
        this.buildTable({
          findings: own,
          schemaOnly: false,
          skipped: skipped.filter((entry) => entry.table === table.name),
          table,
          undecided:
            report.tables.some(
              ({ name, unjudged }) =>
                name === table.name && unjudged === "undecided",
            ) && own.every(({ candidate }) => !("determinant" in candidate)),
        }),
      );
    }

    return { skipped, tables };
  }

  /** Builds the report of a catalog and what testing it gave, its counts exact. */
  build(
    catalog: PostgresNormalizationCatalog,
    tested: PostgresNormalizationTested,
    {
      schemaOnly,
      undecided,
    }: Pick<PostgresNormalizationOptions, "schemaOnly"> &
      Pick<PostgresNormalizationTestedCatalog, "undecided">,
  ): PostgresNormalizationReport {
    const skipped = new Map(
      [...catalog.skipped, ...tested.skipped].map((entry) => [
        JSON.stringify([entry.reason, entry.table, entry.columns ?? []]),
        entry,
      ]),
    );

    return {
      skipped: this.sortBy([...skipped], ([name]) => name).map(
        ([, entry]) => entry,
      ),
      tables: this.sortBy(catalog.tables, ({ name }) => name).map((table) =>
        this.buildTable({
          findings: tested.findings
            .filter(({ candidate }) => candidate.table === table.name)
            .map((finding) => this.scale(finding, table)),
          schemaOnly,
          skipped: tested.skipped.filter((entry) => entry.table === table.name),
          table,
          undecided: undecided.includes(table.name),
        }),
      ),
    };
  }

  /**
   * Reads a recorded report.
   * @throws When the contents are no report.
   */
  parseJson(contents: string): PostgresNormalizationReport {
    return POSTGRES_NORMALIZATION_REPORT_SCHEMA.parse(JSON.parse(contents));
  }

  /** Renders findings alone in Markdown, by table, in the order given. */
  renderFindings(findings: readonly PostgresNormalizationFinding[]): string {
    const names = new Set(findings.map(({ candidate }) => candidate.table));
    const { tables } = this.round({
      skipped: [],
      tables: [...names].map((name) => ({
        columns: [],
        findings: findings.filter(({ candidate }) => candidate.table === name),
        name,
      })),
    });

    return this.renderer.renderFindings(tables, "####");
  }

  /** Writes what `parseJson` reads, formatted as oxfmt would. */
  renderJson(report: PostgresNormalizationReport): string {
    const ordered = POSTGRES_NORMALIZATION_REPORT_SCHEMA.parse(
      this.round(report),
    );

    const join = (json: string): string =>
      json.replaceAll(POSTGRES_NORMALIZATION_SPREAD_ARRAY_PATTERN, (spread) =>
        this.joinArray(spread),
      );

    // The second time joins the arrays that hold joined ones.
    return `${join(join(JSON.stringify(ordered, null, 2)))}\n`;
  }

  /** Renders the report as a Markdown page. */
  renderMarkdown(report: PostgresNormalizationReport): string {
    return this.renderer.renderMarkdown(this.round(report));
  }

  /** Renders the report for a terminal. */
  renderText(report: PostgresNormalizationReport): string {
    return this.renderer.renderText(this.round(report));
  }
}
