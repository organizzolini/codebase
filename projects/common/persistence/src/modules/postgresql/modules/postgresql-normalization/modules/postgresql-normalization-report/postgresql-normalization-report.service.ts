import { Injectable } from "@nestjs/common";

import {
  POSTGRES_NORMALIZATION_CERTAINTIES,
  POSTGRES_NORMALIZATION_CONFIRMED_GRADES,
} from "../../postgresql-normalization.constants";

import { PostgresqlNormalizationFormService } from "./modules/postgresql-normalization-form/postgresql-normalization-form.service";
import { PostgresqlNormalizationRenderService } from "./modules/postgresql-normalization-render/postgresql-normalization-render.service";
import {
  POSTGRES_NORMALIZATION_KINDS,
  POSTGRES_NORMALIZATION_LINE_WIDTH,
  POSTGRES_NORMALIZATION_REPORT_SCHEMA,
  POSTGRES_NORMALIZATION_SPREAD_ARRAY_PATTERN,
} from "./postgresql-normalization-report.constants";

import type {
  PostgresNormalizationCandidate,
  PostgresNormalizationCatalog,
  PostgresNormalizationFinding,
  PostgresNormalizationReport,
  PostgresNormalizationReportTable,
  PostgresNormalizationTable,
  PostgresNormalizationTested,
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
    private readonly renderer: PostgresqlNormalizationRenderService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What one table's findings say of it. */
  private buildTable(
    evidence: PostgresNormalizationEvidence,
  ): PostgresNormalizationReportTable {
    const { schemaOnly, skipped, table } = evidence;
    const findings = this.sortBy(
      evidence.findings.map((finding) => this.scale(finding, table)),
      (finding) => this.rank(finding),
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
        const columns = this.listRepeated(candidate);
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

  /** The columns a finding is about, without what determines them. */
  private listColumns(candidate: PostgresNormalizationCandidate): string[] {
    if ("dependents" in candidate) {
      return candidate.dependents;
    }
    if ("lists" in candidate) {
      return candidate.lists.flat();
    }

    return "columns" in candidate ? candidate.columns : [candidate.column];
  }

  /** The columns a finding repeats. Those that a shortcut's path starts from determine the others. */
  private listRepeated(candidate: PostgresNormalizationCandidate): string[] {
    return candidate.kind === "shortcut-foreign-key"
      ? candidate.columns.filter(
          (column) => !candidate.path[0]?.columns.includes(column),
        )
      : this.listColumns(candidate);
  }

  /** Where a finding stands: by certainty, then kind, then columns. */
  private rank({ candidate, grade }: PostgresNormalizationFinding): string {
    return [
      POSTGRES_NORMALIZATION_CERTAINTIES.findIndex(({ grades }) =>
        grades.has(grade),
      ),
      POSTGRES_NORMALIZATION_KINDS.indexOf(candidate.kind),
      ...("determinant" in candidate ? candidate.determinant : []),
      ...this.listColumns(candidate),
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

  /** Builds the report of a catalog and what testing it gave, its counts exact. */
  build(
    catalog: PostgresNormalizationCatalog,
    tested: PostgresNormalizationTested,
    { schemaOnly }: { readonly schemaOnly: boolean },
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
          findings: tested.findings.filter(
            ({ candidate }) => candidate.table === table.name,
          ),
          schemaOnly,
          skipped: tested.skipped.filter((entry) => entry.table === table.name),
          table,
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
