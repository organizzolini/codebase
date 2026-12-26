import { Injectable } from "@nestjs/common";

import {
  describeCounts,
  findRepeated,
  fromRoot,
  GRAPH_TITLES,
  identifyDeclaration,
  ownerOf,
  shortestEnding,
  TEST_FILE,
} from "./comparison-report.constants";
import { ComparisonLayoutService } from "./modules/comparison-layout/comparison-layout.service";

import type {
  ChangeWord,
  DescribedEdge,
  NamingContext,
  ProjectRow,
  RenderComparisonArguments,
  SourceChanges,
  TestCounts,
} from "./comparison-report.types";
import type { ComparisonRow } from "./modules/comparison-layout/comparison-layout.types";
import type {
  CodependixComparison,
  ComparedGraph,
  MeasuredEdge,
  MeasuredNode,
} from "@codependix/interface";

/**
 * Renders a comparison as markdown: the counts, the cycles, the Nx project
 * dependencies, then each project's modules and file imports.
 */
@Injectable()
export class ComparisonReportService {
  // 🏗 Dependency Injection

  constructor(
    private readonly comparisonLayoutService: ComparisonLayoutService,
  ) {}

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

  /** How many file imports each project's test files gained and lost. */
  private countTests(
    comparison: CodependixComparison,
  ): Map<string, TestCounts> {
    const { created, deleted } = comparison.graphs.fileImports;
    const totals = new Map<string, TestCounts>();

    for (const [edges, word] of [
      [created, "added"],
      [deleted, "removed"],
    ] as const) {
      for (const { source } of this.selectImports(comparison, edges, true)) {
        const owner = ownerOf(source);
        const counts = totals.get(owner) ?? { added: 0, removed: 0 };
        totals.set(owner, { ...counts, [word]: counts[word] + 1 });
      }
    }

    return totals;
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
      block: "File imports",
      project,
      source: this.formatName(fromRoot(source.name, root)),
      target: this.formatName(
        shortestEnding(held, fromRoot(target.name, root)),
      ),
    };
  }

  /** Each project with more than test imports to show. */
  private findChangedProjects(
    { graphs: { nxProjects } }: CodependixComparison,
    rows: readonly ProjectRow[],
  ): ReadonlySet<string> {
    return new Set([
      ...rows.map(({ project }) => project),
      ...[...nxProjects.created, ...nxProjects.deleted].map(({ source }) =>
        ownerOf(source),
      ),
    ]);
  }

  /** A source's row: what was added, then what was removed. */
  private formatChanges({
    added,
    block,
    project,
    removed,
    source,
  }: SourceChanges): ProjectRow {
    return {
      block,
      groups: [
        { items: added, label: "added" },
        { items: removed, label: "removed" },
      ],
      head: `- ${source}:`,
      project,
    };
  }

  /** A name as HTML code, holding nothing markdown or HTML would read. */
  private formatName(name: string): string {
    const escaped = name.replaceAll(
      /[&<>|`*_~[\]\\\r\n]/g,
      (character) => `&#${String(character.codePointAt(0))};`,
    );

    return `<code>${escaped}</code>`;
  }

  /**
   * A node by its name, with its project unless that is its section's, and
   * its file if need be.
   */
  private formatNode(
    node: MeasuredNode,
    { own, projectFiles, repeated }: NamingContext,
  ): string {
    const { file, name, project } = node;

    if (file === undefined || project === undefined) {
      return this.formatName(name);
    }

    const places = [
      ...(project === own ? [] : [project]),
      ...(repeated.has(identifyDeclaration(node))
        ? [fromRoot(file, projectFiles[project]?.root)]
        : []),
    ].map((place) => this.formatName(place));

    return places.length === 0
      ? this.formatName(name)
      : `${this.formatName(name)} (${places.join(", ")})`;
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
    const naming = {
      projectFiles: comparison.projectFiles,
      repeated: findRepeated(graphs.nestjsModules),
    };
    const formatMembers = (members: readonly MeasuredNode[]): string[] =>
      members.map((member) => this.formatNode(member, naming));
    const row = (
      head: string,
      ...groups: ComparisonRow["groups"]
    ): ComparisonRow => ({ groups, head, section: "Cycles" });
    const listNewOrGoneCycles = (
      kind: "created" | "deleted",
      word: string,
    ): ComparisonRow[] =>
      GRAPH_TITLES.flatMap(([graph, noun]) =>
        graphs[graph].cycles[kind].map((members) =>
          row(`- **${word}** among ${noun}:`, {
            items: formatMembers(members),
            label: "",
          }),
        ),
      );
    const changed = GRAPH_TITLES.flatMap(([graph, noun]) =>
      graphs[graph].cycles.changed.map(({ joined, left, members }) =>
        row(
          `- **Changed** among ${noun},`,
          { items: formatMembers(members), label: "now" },
          { items: formatMembers(joined), label: "joined:" },
          { items: formatMembers(left), label: "left:" },
        ),
      ),
    );

    return [
      ...listNewOrGoneCycles("created", "New"),
      ...changed,
      ...listNewOrGoneCycles("deleted", "Gone"),
    ];
  }

  /** File imports outside tests, and one row for a new or deleted project. */
  private listFileImports(comparison: CodependixComparison): ProjectRow[] {
    const { created, deleted } = comparison.graphs.fileImports;
    const whole = [
      [comparison.projects.created, created, "New"],
      [comparison.projects.deleted, deleted, "Deleted"],
    ] as const;
    const summaries = whole.flatMap(([projects, edges, change]) =>
      this.summarizeProjects(projects, edges, change),
    );
    const listed = (edges: readonly MeasuredEdge[]): MeasuredEdge[] =>
      this.selectImports(comparison, edges, false);

    return [
      ...summaries,
      ...this.listSources(
        { created: listed(created), deleted: listed(deleted) },
        (edge) => this.describeImport(comparison, edge),
      ),
    ];
  }

  /** The NestJS imports of each module, under its project. */
  private listModules(comparison: CodependixComparison): ProjectRow[] {
    const repeated = findRepeated(comparison.graphs.nestjsModules);
    const { projectFiles } = comparison;
    const format = (node: MeasuredNode, own: string): string =>
      this.formatNode(node, { own, projectFiles, repeated });

    return this.listSources(
      comparison.graphs.nestjsModules,
      ({ source, target }) => {
        const project = ownerOf(source);

        return {
          block: "NestJS modules",
          project,
          source: format(source, project),
          target: format(target, project),
        };
      },
    );
  }

  /**
   * Every project's rows under its heading, its test imports counted last;
   * projects where nothing else changed share one row at the end.
   */
  private listProjectRows(comparison: CodependixComparison): ComparisonRow[] {
    const rows = [
      ...this.listModules(comparison),
      ...this.listFileImports(comparison),
    ];
    const tests = this.countTests(comparison);
    const changed = this.findChangedProjects(comparison, rows);

    return [
      ...this.placeRows([...rows, ...this.listTestRows(tests, changed)]),
      ...this.listTestOnly(tests, changed),
    ];
  }

  /** Every row a report can show, the ones that matter most first. */
  private listRows(comparison: CodependixComparison): ComparisonRow[] {
    const nxProjects = this.listSources(
      comparison.graphs.nxProjects,
      ({ source, target }) => ({
        project: "",
        source: this.formatName(source.name),
        target: this.formatName(target.name),
      }),
    );

    return [
      ...this.listCycles(comparison),
      ...nxProjects.map((row) => ({
        ...row,
        section: "Nx project dependencies",
      })),
      ...this.listProjectRows(comparison),
    ];
  }

  /** One row for each source, ordered by name. */
  private listSources(
    { created, deleted }: Pick<ComparedGraph, "created" | "deleted">,
    describe: (edge: MeasuredEdge) => DescribedEdge,
  ): ProjectRow[] {
    const sources = new Map<string, SourceChanges>();
    const gather = (edges: readonly MeasuredEdge[], word: ChangeWord): void => {
      for (const { block, project, source, target } of edges.map((edge) =>
        describe(edge),
      )) {
        const key = `${project}\n${source}`;
        const found = sources.get(key);
        const changes = found ?? {
          added: [],
          block,
          project,
          removed: [],
          source,
        };
        changes[word].push(target);
        sources.set(key, changes);
      }
    };
    gather(created, "added");
    gather(deleted, "removed");

    return [...sources.values()]
      .toSorted((first, second) => first.source.localeCompare(second.source))
      .map((changes) => this.formatChanges(changes));
  }

  /** The closing row for the projects where only test imports changed. */
  private listTestOnly(
    tests: ReadonlyMap<string, TestCounts>,
    changed: ReadonlySet<string>,
  ): ComparisonRow[] {
    const items = [...tests]
      .filter(([project]) => !changed.has(project))
      .toSorted(([first], [second]) => first.localeCompare(second))
      .map(
        ([project, { added, removed }]) =>
          `${this.formatName(project)} (${String(added + removed)})`,
      );

    return items.length === 0
      ? []
      : [
          {
            groups: [{ items, label: "" }],
            head: "Only test imports changed:",
          },
        ];
  }

  /** The row counting a changed project's test imports. */
  private listTestRows(
    tests: ReadonlyMap<string, TestCounts>,
    changed: ReadonlySet<string>,
  ): ProjectRow[] {
    return [...tests]
      .filter(([project]) => changed.has(project))
      .map(([project, { added, removed }]) => {
        const counts = [
          ...(added === 0 ? [] : [`${String(added)} added`]),
          ...(removed === 0 ? [] : [`${String(removed)} removed`]),
        ];

        return {
          groups: [],
          head: `_Test files: ${counts.join(", ")}_`,
          project,
        };
      });
  }

  /** Each row under its project's heading, the projects by name. */
  private placeRows(rows: readonly ProjectRow[]): ComparisonRow[] {
    // Sorting keeps the order given within a project: modules, files, tests.
    return rows
      .toSorted((first, second) => first.project.localeCompare(second.project))
      .map((row) => ({
        ...row,
        section:
          row.project === ""
            ? "Outside any project"
            : this.formatName(row.project),
      }));
  }

  /** The imports test files make, or those the other files make. */
  private selectImports(
    comparison: CodependixComparison,
    edges: readonly MeasuredEdge[],
    tests: boolean,
  ): MeasuredEdge[] {
    const { created, deleted } = comparison.projects;
    const summarized = new Set([...created, ...deleted]);

    return edges.filter(
      (edge) =>
        !summarized.has(ownerOf(edge.source)) &&
        this.isTestImport(comparison, edge) === tests,
    );
  }

  /** One row for each of the projects that has file imports. */
  private summarizeProjects(
    projects: readonly string[],
    edges: readonly MeasuredEdge[],
    change: string,
  ): ProjectRow[] {
    return projects.flatMap((project) => {
      const { length } = edges.filter(
        ({ source }) => source.project === project,
      );
      const noun = length === 1 ? "import" : "imports";

      return length === 0
        ? []
        : [
            {
              block: "File imports",
              groups: [],
              head: `- ${change} project: ${String(length)} file ${noun}`,
              project,
            },
          ];
    });
  }

  // 🌎 Public Methods

  /**
   * A comparison as markdown, never longer than asked: empty when nothing
   * changed, and `undefined` when a limit leaves no room for what did.
   */
  public render({
    comparison,
    maximumCharacters,
  }: RenderComparisonArguments): string | undefined {
    const rows = this.listRows(comparison);

    return rows.length === 0
      ? ""
      : this.comparisonLayoutService.render({
          counts: this.countChanges(comparison),
          maximumCharacters,
          rows,
        });
  }
}
