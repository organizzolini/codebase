import type {
  CodependixGraphType,
  CodependixMeasurement,
  MeasuredEdge,
  MeasuredGraph,
  MeasuredNode,
  MeasuredProject,
} from "@codependix/interface";

/** Edges from `"a>b"`, whose ends `node` makes. */
export function edgesOf(
  shorthand: readonly string[],
  node: (name: string) => MeasuredNode = projectNode,
): MeasuredEdge[] {
  return shorthand.map((entry) => {
    const [source = "", target = ""] = entry.split(">");

    return { source: node(source), target: node(target) };
  });
}

/** A file's node, its project the folder under `packages`. */
export function fileNode(name: string): MeasuredNode {
  return { name, project: name.split("/")[1] };
}

/** A measurement holding only what is given. */
export function measurementOf(
  graphs: Partial<Record<CodependixGraphType, Partial<MeasuredGraph>>> = {},
  projects: readonly MeasuredProject[] = [],
): CodependixMeasurement {
  const graph = (given: Partial<MeasuredGraph> = {}): MeasuredGraph => ({
    cycles: [],
    edges: [],
    ...given,
  });

  return {
    graphs: {
      fileImports: graph(graphs.fileImports),
      nestjsModules: graph(graphs.nestjsModules),
      nxProjects: graph(graphs.nxProjects),
    },
    projects,
  };
}

/** A NestJS module declared in a file. */
export function moduleNode(name: string, file: string): MeasuredNode {
  return { file, name, project: file.split("/")[1] };
}

/** A project at `packages/<name>`, or at the folder given. */
export function projectAt(
  name: string,
  root = `packages/${name}`,
): MeasuredProject {
  return { name, root };
}

/** A node named after itself, as an Nx project is. */
export function projectNode(name: string): MeasuredNode {
  return { name, project: name };
}
