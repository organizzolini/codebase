import { Injectable } from "@nestjs/common";

import {
  describeCounts,
  fromRoot,
  GRAPH_TITLES,
  HEADING,
  LEGEND,
  ownerOf,
  shortestEnding,
  TEST_FILE,
  UNFOLDED_ROWS,
} from "./comparison-report.constants";

import type {
  ChangeWord,
  ComparisonRow,
  DescribedEdge,
  RenderComparisonArguments,
  SourceChanges,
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
  private countChanges(comparison: CodependixComparison): string[] {
    const all = Object.values(comparison.graphs);

    return [
      ...this.countDependencies(comparison),
      ...describeCounts("Cycles", [
        [all.flatMap(({ cycles }) => cycles.created).length, "new"],
        [all.flatMap(({ cycles }) => cycles.changed).length, "changed"],
        [all.flatMap(({ cycles }) => cycles.deleted).length, "gone"],
      ]),
    ];
  }

  /** The line counting dependencies, saying how many test files make. */
  private countDependencies(comparison: CodependixComparison): string[] {
    const all = Object.values(comparison.graphs);
    const tested = this.countTestImports(comparison);
    const lines = describeCounts("Dependencies", [
      [all.flatMap((graph) => graph.created).length, "added"],
      [all.flatMap((graph) => graph.deleted).length, "removed"],
    ]);

    return lines.map((line) =>
      tested === 0 ? line : `${line} (${String(tested)} from test files)`,
    );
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

  /** How many added and removed file imports test files make. */
  private countTestImports(comparison: CodependixComparison): number {
    const { created, deleted } = comparison.graphs.fileImports;

    return [...created, ...deleted].filter((edge) =>
      this.isTestImport(comparison, edge),
    ).length;
  }

  /** Each project's test imports, counted in one row. */
  private countTests(
    created: readonly MeasuredEdge[],
    deleted: readonly MeasuredEdge[],
  ): ComparisonRow[] {
    const owners = new Set(
      [...created, ...deleted].map(({ source }) => ownerOf(source)),
    );

    return [...owners].map((owner) => {
      const count = (edges: readonly MeasuredEdge[]): number =>
        edges.filter(({ source }) => ownerOf(source) === owner).length;
      const counts = [
        [count(created), "added"] as const,
        [count(deleted), "removed"] as const,
      ]
        .filter(([total]) => total > 0)
        .map(([total, word]) => `${String(total)} ${word}`);

      return {
        line: `- _Test files: ${counts.join(", ")}_`,
        section: `File imports in ${this.formatName(owner)}`,
      };
    });
  }

  /** A file import, both ends named from within the importer's project. */
  private describeImport(
    { projectFiles }: CodependixComparison,
    { source, target }: MeasuredEdge,
  ): DescribedEdge {
    const project = ownerOf(source);
    const { files = [], root } = projectFiles[project] ?? {};
    const held = files.map((file) => fromRoot(file, root));

    return {
      section: `File imports in ${this.formatName(project)}`,
      source: this.formatName(fromRoot(source.name, root)),
      target: this.formatName(
        shortestEnding(held, fromRoot(target.name, root)),
      ),
    };
  }

  /** A source's row: what was added, then what was removed. */
  private formatChanges({
    added,
    removed,
    section,
    source,
  }: SourceChanges): ComparisonRow {
    const parts = [
      ...(added.length === 0 ? [] : [`added ${added.join(", ")}`]),
      ...(removed.length === 0 ? [] : [`removed ${removed.join(", ")}`]),
    ];

    return { line: `- ${source}: ${parts.join("; ")}`, section };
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

  /** Whether a test file does the importing. */
  private isTestImport(
    { projectFiles }: CodependixComparison,
    { source }: MeasuredEdge,
  ): boolean {
    const root = projectFiles[ownerOf(source)]?.root;

    return TEST_FILE.test(fromRoot(source.name, root));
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

  /** File imports by project, a new or deleted project's counted in one row. */
  private listFileImports(comparison: CodependixComparison): ComparisonRow[] {
    const { created, deleted } = comparison.graphs.fileImports;
    const whole = [
      [comparison.projects.created, created, "is new"],
      [comparison.projects.deleted, deleted, "was deleted"],
    ] as const;
    const summaries = whole.flatMap(([projects, edges, change]) =>
      this.summarizeProjects(projects, edges, change),
    );
    const summarized = new Set(whole.flatMap(([projects]) => projects));
    const split = (
      edges: readonly MeasuredEdge[],
      tests: boolean,
    ): MeasuredEdge[] =>
      edges.filter(
        (edge) =>
          !summarized.has(ownerOf(edge.source)) &&
          this.isTestImport(comparison, edge) === tests,
      );
    const rows = [
      ...this.listSources(
        split(created, false),
        split(deleted, false),
        (edge) => this.describeImport(comparison, edge),
      ),
      // Last, and so last within each project once sorted by section.
      ...this.countTests(split(created, true), split(deleted, true)),
    ];

    return [
      ...summaries,
      ...rows.toSorted((first, second) =>
        first.section.localeCompare(second.section),
      ),
    ];
  }

  /** The NestJS imports of each module, under its project. */
  private listModules({ graphs }: CodependixComparison): ComparisonRow[] {
    const { created, deleted } = graphs.nestjsModules;
    const nodes = [...created, ...deleted].flatMap(({ source, target }) => [
      source,
      target,
    ]);
    const shared = new Set(
      nodes
        .filter(({ file, name }) =>
          nodes.some((other) => other.name === name && other.file !== file),
        )
        .map(({ name }) => name),
    );
    const format = (node: MeasuredNode, from: string | undefined): string =>
      node.project !== from || shared.has(node.name)
        ? this.formatNode(node)
        : this.formatName(node.name);

    return this.listSources(created, deleted, ({ source, target }) => ({
      section:
        source.project === undefined
          ? "NestJS module imports"
          : `NestJS modules in ${this.formatName(source.project)}`,
      source: format(source, source.project),
      target: format(target, source.project),
    }));
  }

  /** Every row a report can show, the ones that matter most first. */
  private listRows(comparison: CodependixComparison): ComparisonRow[] {
    const { created, deleted } = comparison.graphs.nxProjects;

    return [
      ...this.listCycles(comparison),
      ...this.listSources(created, deleted, ({ source, target }) => ({
        section: "Nx project dependencies",
        source: this.formatName(source.name),
        target: this.formatName(target.name),
      })),
      ...this.listModules(comparison),
      ...this.listFileImports(comparison),
    ];
  }

  /** One row for each source, saying what it gained and lost. */
  private listSources(
    created: readonly MeasuredEdge[],
    deleted: readonly MeasuredEdge[],
    describe: (edge: MeasuredEdge) => DescribedEdge,
  ): ComparisonRow[] {
    const sources = new Map<string, SourceChanges>();
    const gather = (edges: readonly MeasuredEdge[], word: ChangeWord): void => {
      for (const { section, source, target } of edges.map((edge) =>
        describe(edge),
      )) {
        const key = `${section}\n${source}`;
        const found = sources.get(key);
        const changes = found ?? { added: [], removed: [], section, source };
        changes[word].push(target);
        sources.set(key, changes);
      }
    };
    gather(created, "added");
    gather(deleted, "removed");

    return [...sources.values()]
      .toSorted(
        (first, second) =>
          first.section.localeCompare(second.section) ||
          first.source.localeCompare(second.source),
      )
      .map((changes) => this.formatChanges(changes));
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

  /** One row for each of the projects that has file imports. */
  private summarizeProjects(
    projects: readonly string[],
    edges: readonly MeasuredEdge[],
    change: string,
  ): ComparisonRow[] {
    return projects.flatMap((project) => {
      const { length } = edges.filter(
        ({ source }) => source.project === project,
      );
      const noun = length === 1 ? "import" : "imports";

      return length === 0
        ? []
        : [
            {
              line: `- ${this.formatName(project)} ${change}, with ${String(length)} file ${noun}`,
              section: "File imports of new and deleted projects",
            },
          ];
    });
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
