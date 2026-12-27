import { Injectable } from "@nestjs/common";

import {
  compareEdges,
  compareNodes,
  identifyNode,
} from "./comparison.constants";

import type {
  CompareArguments,
  EarlierCycle,
  IdentifyNode,
} from "./comparison.types";
import type {
  CodependixComparison,
  CodependixGraphType,
  CodependixMeasurement,
  ComparedGraph,
  MeasuredEdge,
  MeasuredGraph,
  MeasuredNode,
  ProjectFiles,
} from "@codependix/interface";

/**
 * Says which dependencies and cycles one measurement has that another lacks.
 * Pure: the before side is renamed into the after side's names, then matched.
 */
@Injectable()
export class ComparisonService {
  // 🏗 Dependency Injection

  constructor() {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Cycles matched by the members they share, two or more making them one. */
  private compareCycles(
    after: MeasuredGraph["cycles"],
    before: MeasuredGraph["cycles"],
    identify: IdentifyNode,
  ): ComparedGraph["cycles"] {
    const earlier = before.map((members) => ({
      keys: new Set(members.map((node) => identify(node))),
      members,
    }));
    const matched = new Set<ReadonlySet<string>>();
    const changed: ComparedGraph["cycles"]["changed"][number][] = [];
    const created: (readonly MeasuredNode[])[] = [];

    for (const members of after) {
      const keys = new Set(members.map((node) => identify(node)));
      const overlaps = this.listOverlaps(keys, earlier);
      const [closest] = overlaps;

      for (const overlap of overlaps) matched.add(overlap.keys);

      if (closest === undefined) {
        created.push(members);
      } else if (
        closest.keys.size !== keys.size ||
        closest.shared !== keys.size
      ) {
        changed.push({
          joined: members.filter((node) => !closest.keys.has(identify(node))),
          left: closest.members.filter((node) => !keys.has(identify(node))),
          members,
        });
      }
    }

    return {
      changed,
      created,
      deleted: earlier
        .filter(({ keys }) => !matched.has(keys))
        .map(({ members }) => members),
    };
  }

  /** The edges and cycles one graph gained and lost. */
  private compareGraph(
    after: MeasuredGraph,
    before: MeasuredGraph,
    identify: IdentifyNode,
  ): ComparedGraph {
    return {
      created: this.listMissing(after.edges, before.edges, identify),
      cycles: this.compareCycles(after.cycles, before.cycles, identify),
      deleted: this.listMissing(before.edges, after.edges, identify),
    };
  }

  /** Both ends of each edge. */
  private listEnds(edges: readonly MeasuredEdge[]): MeasuredNode[] {
    return edges.flatMap(({ source, target }) => [source, target]);
  }

  /** The edges of one side the other lacks, sorted by source then target. */
  private listMissing(
    edges: readonly MeasuredEdge[],
    others: readonly MeasuredEdge[],
    identify: IdentifyNode,
  ): MeasuredEdge[] {
    const identifyEdge = ({ source, target }: MeasuredEdge): string =>
      JSON.stringify([identify(source), identify(target)]);
    const known = new Set(others.map((edge) => identifyEdge(edge)));

    return edges
      .filter((edge) => !known.has(identifyEdge(edge)))
      .toSorted(compareEdges);
  }

  /** The earlier sets sharing two or more members, most shared first. */
  private listOverlaps(
    keys: ReadonlySet<string>,
    earlier: readonly EarlierCycle[],
  ): (EarlierCycle & { readonly shared: number })[] {
    return earlier
      .map((cycle) => ({
        ...cycle,
        shared: [...cycle.keys].filter((key) => keys.has(key)).length,
      }))
      .filter(({ shared }) => shared >= 2)
      .toSorted((first, second) => second.shared - first.shared);
  }

  /** Each project's root and files, for those a file or module edge differs in. */
  private listProjectFiles(
    sides: readonly CodependixMeasurement[],
    { fileImports, nestjsModules }: CodependixComparison["graphs"],
  ): Record<string, ProjectFiles> {
    const { created, cycles, deleted } = nestjsModules;
    // A module may be named by its file, from the root of its project.
    const changed = new Set(
      [
        ...[...fileImports.created, ...fileImports.deleted].map(
          ({ source }) => source,
        ),
        ...this.listEnds([...created, ...deleted]),
        ...[...cycles.created, ...cycles.deleted].flat(),
        ...cycles.changed.flatMap(({ left, members }) => [...left, ...members]),
      ].map(({ project }) => project),
    );
    const files = sides.flatMap(({ graphs }) =>
      this.listEnds(graphs.fileImports.edges),
    );
    // A later side's root wins, so a moved project is named where it is now.
    const roots = sides.flatMap(({ projects }) =>
      projects.map(({ name, root }) => [name, root] as const),
    );

    return Object.fromEntries(
      [...new Map(roots)]
        .filter(([name]) => changed.has(name))
        .map(([name, root]) => {
          const held = files.filter(({ project }) => project === name);
          const names = new Set(held.map((file) => file.name));

          return [name, { files: [...names].toSorted(), root }];
        }),
    );
  }

  /** The before measurement under the after side's paths and project names, and its nodes whose file is gone with its project. */
  private rename({ after, before, moves, renames }: CompareArguments): {
    before: CodependixMeasurement;
    gone: ReadonlySet<MeasuredNode>;
  } {
    const gone = new Set<MeasuredNode>();
    const byRoot = new Map(
      after.projects.map(({ name, root }) => [root, name]),
    );
    const names = new Map(
      before.projects.map(({ name, root }) => [
        name,
        byRoot.get(moves.get(root) ?? "") ?? name,
      ]),
    );
    const renameGraph = (graph: CodependixGraphType): MeasuredGraph => {
      const nameOf = graph === "nxProjects" ? names : renames;
      const node = ({ file, name, project }: MeasuredNode): MeasuredNode => {
        const renamed = {
          ...(file === undefined ? {} : { file: renames.get(file) ?? file }),
          // A module's name is its class, which no rename of git's touches.
          name: graph === "nestjsModules" ? name : (nameOf.get(name) ?? name),
          ...(project === undefined
            ? {}
            : { project: names.get(project) ?? project }),
        };
        const location = file ?? name;

        if (renames.has(location) && renames.get(location) === undefined) {
          gone.add(renamed);
        }

        return renamed;
      };
      const { cycles, edges } = before.graphs[graph];

      return {
        cycles: cycles.map((members) =>
          members.map((member) => node(member)).toSorted(compareNodes),
        ),
        edges: edges.map((edge) => ({
          ...edge,
          source: node(edge.source),
          target: node(edge.target),
        })),
      };
    };

    return {
      before: {
        graphs: {
          fileImports: renameGraph("fileImports"),
          nestjsModules: renameGraph("nestjsModules"),
          nxProjects: renameGraph("nxProjects"),
        },
        projects: before.projects.map(({ name, root }) => ({
          name: names.get(name) ?? name,
          root,
        })),
      },
      gone,
    };
  }

  // 🌎 Public Methods

  /** What the after side's dependencies and cycles differ from the before's. */
  public compare(args: CompareArguments): CodependixComparison {
    const { after } = args;
    const { before, gone } = this.rename(args);
    // A file gone with its project is not the one another has at its path.
    const identify = (node: MeasuredNode): string =>
      `${identifyNode(node)}${gone.has(node) ? "\n" : ""}`;
    const now = new Set(after.projects.map(({ name }) => name));
    const then = new Set(before.projects.map(({ name }) => name));
    const diff = (graph: CodependixGraphType): ComparedGraph =>
      this.compareGraph(after.graphs[graph], before.graphs[graph], identify);

    const graphs = {
      fileImports: diff("fileImports"),
      nestjsModules: diff("nestjsModules"),
      nxProjects: diff("nxProjects"),
    };

    return {
      graphs,
      projectFiles: this.listProjectFiles([before, after], graphs),
      projects: {
        created: [...now].filter((name) => !then.has(name)).toSorted(),
        deleted: [...then].filter((name) => !now.has(name)).toSorted(),
      },
    };
  }
}
