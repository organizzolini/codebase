import { Injectable } from "@nestjs/common";

import {
  describeCounts,
  GRAPH_TITLES,
  HEADING,
  LEGEND,
  ownerOf,
  UNFOLDED_ROWS,
} from "./comparison-report.constants";

import type {
  ComparisonRow,
  RenderComparisonArguments,
} from "./comparison-report.types";
import type {
  CodependixComparison,
  MeasuredEdge,
  MeasuredNode,
} from "@codependix/interface";

/**
 * Renders a comparison as markdown: the counts, the cycles, then the
 * dependencies of each graph, file imports by project.
 */
@Injectable()
export class ComparisonReportService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** How much was added, removed and cycled, the counts of nothing left out. */
  private countChanges({ graphs }: CodependixComparison): string[] {
    const all = Object.values(graphs);
    return [
      ...describeCounts("Dependencies", [
        [all.flatMap(({ created }) => created).length, "added"],
        [all.flatMap(({ deleted }) => deleted).length, "removed"],
      ]),
      ...describeCounts("Cycles", [
        [all.flatMap(({ cycles }) => cycles.created).length, "new"],
        [all.flatMap(({ cycles }) => cycles.changed).length, "changed"],
        [all.flatMap(({ cycles }) => cycles.deleted).length, "gone"],
      ]),
    ];
  }

  /** The most rows that fit, by bisection: more rows never shorten a report. */
  private countFitting(
    counts: readonly string[],
    rows: readonly ComparisonRow[],
    maximum: number,
  ): number {
    let low = 0;
    let high = rows.length - 1;

    while (low < high) {
      const middle = Math.ceil((low + high) / 2);

      if (this.renderKept(counts, rows, middle).length <= maximum) {
        low = middle;
      } else {
        high = middle - 1;
      }
    }

    return low;
  }

  /** A name as HTML code, holding nothing markdown or HTML would read. */
  private formatName(name: string): string {
    const escaped = name.replaceAll(
      /[&<>|`*_~[\]\\\r\n]/g,
      (character) => `&#${String(character.codePointAt(0))};`,
    );

    return `<code>${escaped}</code>`;
  }

  /** A node by its name, a module with its project too. */
  private formatNode({ file, name, project }: MeasuredNode): string {
    return file === undefined || project === undefined
      ? this.formatName(name)
      : `${this.formatName(name)} (${this.formatName(project)})`;
  }

  /** Every cycle that is new, then changed, then gone. */
  private listCycles({ graphs }: CodependixComparison): ComparisonRow[] {
    const list = (members: readonly MeasuredNode[]): string =>
      members.map((member) => this.formatNode(member)).join(", ");
    const lines = [
      ...GRAPH_TITLES.flatMap(([graph, , noun]) =>
        graphs[graph].cycles.created.map(
          (members) => `- **New** among ${noun}: ${list(members)}`,
        ),
      ),
      ...GRAPH_TITLES.flatMap(([graph, , noun]) =>
        graphs[graph].cycles.changed.map(({ joined, left, members }) =>
          [
            `- **Changed** among ${noun}, now ${list(members)}`,
            ...(joined.length === 0 ? [] : [`joined: ${list(joined)}`]),
            ...(left.length === 0 ? [] : [`left: ${list(left)}`]),
          ].join("; "),
        ),
      ),
      ...GRAPH_TITLES.flatMap(([graph, , noun]) =>
        graphs[graph].cycles.deleted.map(
          (members) => `- **Gone** among ${noun}: ${list(members)}`,
        ),
      ),
    ];

    return lines.map((line) => ({ line, section: "Cycles" }));
  }

  /** One row for each added and removed edge of a graph, under its section. */
  private listEdges(
    created: readonly MeasuredEdge[],
    deleted: readonly MeasuredEdge[],
    sectionOf: (edge: MeasuredEdge) => string,
  ): ComparisonRow[] {
    const row =
      (word: string) =>
      (edge: MeasuredEdge): ComparisonRow => ({
        line: `- ${word} ${this.formatNode(edge.source)} → ${this.formatNode(edge.target)}`,
        section: sectionOf(edge),
      });

    return [...created.map(row("added")), ...deleted.map(row("removed"))];
  }

  /** File imports by project, a new or deleted project's counted in one row. */
  private listFileImports(comparison: CodependixComparison): ComparisonRow[] {
    const { created, deleted } = comparison.graphs.fileImports;
    const whole = [
      [comparison.projects.created, created, "is new"],
      [comparison.projects.deleted, deleted, "was deleted"],
    ] as const;
    const summaries = whole.flatMap(([projects, edges, change]) =>
      projects.flatMap((project) => {
        const { length } = edges.filter(
          ({ source }) => source.project === project,
        );

        return length === 0
          ? []
          : [
              {
                line: `- ${this.formatName(project)} ${change}, with ${String(length)} file ${length === 1 ? "import" : "imports"}`,
                section: "File imports of new and deleted projects",
              },
            ];
      }),
    );
    const summarized = new Set(whole.flatMap(([projects]) => projects));
    const listed = (edges: readonly MeasuredEdge[]): MeasuredEdge[] =>
      edges
        .filter(({ source }) => !summarized.has(ownerOf(source)))
        .toSorted((first, second) =>
          ownerOf(first.source).localeCompare(ownerOf(second.source)),
        );
    const rows = this.listEdges(
      listed(created),
      listed(deleted),
      ({ source }) => `File imports in ${this.formatName(ownerOf(source))}`,
    );

    return [
      ...summaries,
      ...rows.toSorted((first, second) =>
        first.section.localeCompare(second.section),
      ),
    ];
  }

  /** Every row a report can show, the ones that matter most first. */
  private listRows(comparison: CodependixComparison): ComparisonRow[] {
    const { nestjsModules, nxProjects } = comparison.graphs;

    return [
      ...this.listCycles(comparison),
      ...this.listEdges(
        nxProjects.created,
        nxProjects.deleted,
        () => "Nx project dependencies",
      ),
      ...this.listEdges(
        nestjsModules.created,
        nestjsModules.deleted,
        () => "NestJS module imports",
      ),
      ...this.listFileImports(comparison),
    ];
  }

  /** Every section of a report showing the first `kept` rows. */
  private renderKept(
    counts: readonly string[],
    rows: readonly ComparisonRow[],
    kept: number,
  ): string {
    const shown = rows.slice(0, kept);
    const note = this.renderNote(rows.length - kept);
    const sections = [...new Set(shown.map(({ section }) => section))].map(
      (title) =>
        this.renderSection(
          title,
          shown.filter(({ section }) => section === title),
        ),
    );

    return [
      HEADING,
      ...counts,
      ...(kept === 0 ? [] : [LEGEND]),
      ...sections,
      ...note,
    ].join("\n\n");
  }

  /** The line saying how much was left out, when anything was. */
  private renderNote(left: number): string[] {
    return left === 0
      ? []
      : [`_${String(left)} ${left === 1 ? "row" : "rows"} left out to fit._`];
  }

  /** A titled list, folded when long. */
  private renderSection(title: string, rows: readonly ComparisonRow[]): string {
    const list = rows.map(({ line }) => line).join("\n");

    return rows.length > UNFOLDED_ROWS
      ? `<details><summary>${title} (${String(rows.length)})</summary>\n\n${list}\n\n</details>`
      : `### ${title}\n\n${list}`;
  }

  // 🌎 Public Methods

  /**
   * A comparison as markdown, never longer than asked: empty when nothing
   * changed, and `undefined` when a limit leaves no room for what did.
   */
  public render(args: RenderComparisonArguments): string | undefined {
    const rows = this.listRows(args.comparison);

    if (rows.length === 0) return "";

    const counts = this.countChanges(args.comparison);
    const maximum = args.maximumCharacters ?? Number.POSITIVE_INFINITY;
    const whole = this.renderKept(counts, rows, rows.length);

    if (whole.length <= maximum) return whole;

    const kept = this.countFitting(counts, rows, maximum);

    // A limit too small for even the counts gets less, never more.
    return [
      this.renderKept(counts, rows, kept),
      this.renderKept(counts, rows, 0),
      this.renderNote(rows.length).join(""),
    ].find((markdown) => markdown.length <= maximum);
  }
}
