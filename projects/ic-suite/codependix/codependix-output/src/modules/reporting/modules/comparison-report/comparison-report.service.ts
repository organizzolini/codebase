import { Injectable } from "@nestjs/common";

import {
  describeCounts,
  findRepeated,
  fromRoot,
  GRAPH_TITLES,
  HEADING,
  identifyDeclaration,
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
  ComparedGraph,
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

    return { line: `- ${source}: ${parts.join("; ")}`, section, source };
  }

  /** A name as HTML code, holding nothing markdown or HTML would read. */
  private formatName(name: string): string {
    const escaped = name.replaceAll(
      /[&<>|`*_~[\]\\\r\n]/g,
      (character) => `&#${String(character.codePointAt(0))};`,
    );

    return `<code>${escaped}</code>`;
  }

  /** A node by its name, a module with its project, and its file if need be. */
  private formatNode(
    node: MeasuredNode,
    repeated: ReadonlySet<string>,
    { projectFiles }: CodependixComparison,
  ): string {
    const { file, name, project } = node;

    if (file === undefined || project === undefined) {
      return this.formatName(name);
    }

    const held = repeated.has(identifyDeclaration(node))
      ? [fromRoot(file, projectFiles[project]?.root)]
      : [];
    const places = [project, ...held].map((place) => this.formatName(place));

    return `${this.formatName(name)} (${places.join(", ")})`;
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
  private listCycles(comparison: CodependixComparison): ComparisonRow[] {
    const { graphs } = comparison;
    const repeated = findRepeated(graphs.nestjsModules);
    const list = (members: readonly MeasuredNode[]): string =>
      members
        .map((member) => this.formatNode(member, repeated, comparison))
        .join(", ");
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
    const rows = this.listSources(
      { created: split(created, false), deleted: split(deleted, false) },
      (edge) => this.describeImport(comparison, edge),
      this.countTests(split(created, true), split(deleted, true)),
    );

    return [...summaries, ...rows];
  }

  /** The NestJS imports of each module, under its project. */
  private listModules(comparison: CodependixComparison): ComparisonRow[] {
    const { created, deleted } = comparison.graphs.nestjsModules;
    const repeated = findRepeated(comparison.graphs.nestjsModules);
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
        ? this.formatNode(node, repeated, comparison)
        : this.formatName(node.name);

    return this.listSources(
      comparison.graphs.nestjsModules,
      ({ source, target }) => ({
        section:
          source.project === undefined
            ? "NestJS module imports"
            : `NestJS modules in ${this.formatName(source.project)}`,
        source: format(source, source.project),
        target: format(target, source.project),
      }),
    );
  }

  /** Every row a report can show, the ones that matter most first. */
  private listRows(comparison: CodependixComparison): ComparisonRow[] {
    const { nxProjects } = comparison.graphs;

    return [
      ...this.listCycles(comparison),
      ...this.listSources(nxProjects, ({ source, target }) => ({
        section: "Nx project dependencies",
        source: this.formatName(source.name),
        target: this.formatName(target.name),
      })),
      ...this.listModules(comparison),
      ...this.listFileImports(comparison),
    ];
  }

  /** One row for each source, by section; `last` rows end their sections. */
  private listSources(
    { created, deleted }: Pick<ComparedGraph, "created" | "deleted">,
    describe: (edge: MeasuredEdge) => DescribedEdge,
    last: readonly ComparisonRow[] = [],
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

    const rows = [...sources.values()].map((changes) =>
      this.formatChanges(changes),
    );

    return [...rows, ...last].toSorted(
      (first, second) =>
        first.section.localeCompare(second.section) ||
        Number(first.source === undefined) -
          Number(second.source === undefined) ||
        (first.source ?? "").localeCompare(second.source ?? ""),
    );
  }

  /** A report showing only `shown` of the `total` rows. */
  private renderKept(
    counts: readonly string[],
    shown: readonly ComparisonRow[],
    total: number,
  ): string {
    const note = this.renderNote(total - shown.length);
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
      ...(shown.length === 0 ? [] : [LEGEND]),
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

  /** The most of a report a limit holds, skipping each row too long to add. */
  private renderWithin(
    counts: readonly string[],
    rows: readonly ComparisonRow[],
    maximum: number,
  ): string {
    const shown: ComparisonRow[] = [];
    let markdown = this.renderKept(counts, shown, rows.length);

    for (const row of rows) {
      // Adding a row adds its line, less at most a character of the note.
      if (markdown.length + row.line.length > maximum) continue;

      const candidate = this.renderKept(counts, [...shown, row], rows.length);

      if (candidate.length <= maximum) {
        shown.push(row);
        markdown = candidate;
      }
    }

    return markdown;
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

    // A limit too small for even the counts gets less, never more.
    return [
      this.renderWithin(counts, rows, maximum),
      this.renderNote(rows.length).join(""),
    ].find((markdown) => markdown.length <= maximum);
  }
}
