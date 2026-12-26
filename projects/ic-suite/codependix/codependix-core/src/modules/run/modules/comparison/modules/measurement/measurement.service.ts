import { existsSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import { Injectable } from "@nestjs/common";

import { NeighborhoodService } from "../../../../../neighborhood/neighborhood.service";
import { PythonService } from "../../../../../python/python.service";
import { TypescriptService } from "../../../../../typescript/typescript.service";
import { WorkspaceGraphService } from "../../../../../workspace-graph/workspace-graph.service";
import { BoundaryCyclesService } from "../../../boundaries/modules/boundary-cycles/boundary-cycles.service";
import { createBuiltGraphs } from "../../../graph-reader/graph-reader.constants";
import { GraphReaderService } from "../../../graph-reader/graph-reader.service";
import { compareNodes, identifyNode } from "../../comparison.constants";

import { describeError, nodeOfProject } from "./measurement.constants";
import { ModuleImportsService } from "./modules/module-imports/module-imports.service";

import type {
  NxProject,
  NxProjectGraph,
} from "../../../../../neighborhood/neighborhood.types";
import type {
  MeasureArguments,
  MeasuredEdges,
  MeasurementContext,
  ProjectFileGraph,
} from "./measurement.types";
import type { ResolvedCodependixConfiguration } from "@codependix/input";
import type {
  CodependixMeasurement,
  MeasuredGraph,
  MeasuredNode,
} from "@codependix/interface";

/**
 * Measures one checkout: the dependencies of its Nx projects, NestJS modules
 * and files, and the cycles of each of those three graphs.
 */
@Injectable()
export class MeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly boundaryCyclesService: BoundaryCyclesService,
    private readonly configurationService: ConfigurationService,
    private readonly graphReaderService: GraphReaderService,
    private readonly moduleImportsService: ModuleImportsService,
    private readonly neighborhoodService: NeighborhoodService,
    private readonly pythonService: PythonService,
    private readonly typescriptService: TypescriptService,
    private readonly workspaceGraphService: WorkspaceGraphService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Sorts edges, lists each once, and finds the cycles among them. */
  private describeGraph(edges: MeasuredEdges): MeasuredGraph {
    const nodes = new Map<string, MeasuredNode>();
    const unique = new Map<string, MeasuredEdges[number]>();
    const keyed = edges.map((edge) => {
      const source = identifyNode(edge.source);
      const target = identifyNode(edge.target);
      nodes.set(source, edge.source).set(target, edge.target);
      unique.set(JSON.stringify([source, target]), edge);

      return { source, target };
    });

    return {
      cycles: this.boundaryCyclesService.findComponents(keyed).map((members) =>
        [...nodes]
          .filter(([key]) => members.includes(key))
          .map(([, node]) => node)
          .toSorted(compareNodes),
      ),
      edges: [...unique.values()].toSorted(
        (first, second) =>
          compareNodes(first.source, second.source) ||
          compareNodes(first.target, second.target),
      ),
    };
  }

  /** One project's imports between its files, by workspace-relative path. */
  private measureFileGraph(
    context: MeasurementContext,
    project: { readonly absoluteRoot: string; readonly name: string },
    build: () => ProjectFileGraph,
  ): MeasuredEdges {
    const root = path
      .relative(context.workingDirectory, project.absoluteRoot)
      .replaceAll("\\", "/");
    const node = (file: string): MeasuredNode => ({
      name: path.posix.join(root, file),
      project: project.name,
    });

    try {
      return build().edges.map(({ source, target }) => ({
        source: node(source),
        target: node(target),
      }));
    } catch (error) {
      throw new Error(
        `❌ the file import graph of ${project.name} could not be built: ${describeError(error)}`,
        { cause: error },
      );
    }
  }

  /** The TypeScript and Python file imports of every covered project. */
  private measureFileImports(context: MeasurementContext): MeasuredEdges {
    const covered = [...context.covered];
    const typescript = this.typescriptService
      .discoverProjects(covered, context.configuration.projectTsconfigPath)
      .flatMap((project) =>
        this.measureFileGraph(context, project, () =>
          this.graphReaderService.readTypescriptGraph(
            context.builtGraphs,
            project,
          ),
        ),
      );
    const python = this.pythonService
      .discoverProjects(covered)
      .flatMap((project) =>
        this.measureFileGraph(context, project, () =>
          this.graphReaderService.readPythonGraph(context.builtGraphs, project),
        ),
      );

    return [...typescript, ...python];
  }

  /** The Nx dependencies touching a covered project. */
  private measureProjects(context: MeasurementContext): MeasuredEdges {
    const covered = new Set(context.covered.map(({ name }) => name));
    return this.workspaceGraphService
      .buildWorkspaceGraph(context.graph, [...context.projects])
      .edges.filter(
        ({ source, target }) => covered.has(source) || covered.has(target),
      )
      .map(({ implicit, source, target }) => ({
        implicit,
        source: nodeOfProject(source),
        target: nodeOfProject(target),
      }));
  }

  /**
   * The root modules of the shared configuration, falling back to this checkout's own where the file it names is absent here.
   */
  private async readConfiguration(
    args: MeasureArguments,
    projects: readonly NxProject[],
  ): Promise<ResolvedCodependixConfiguration> {
    const configuration = await this.configurationService.loadConfiguration({
      configurationPath: args.configurationPath,
    });
    const own = await this.readOwnRootModules(args.ownConfigurationPath);
    const shared = configuration.nestjsRootModules;
    const rootModules = projects.flatMap(({ absoluteRoot, name }) => {
      const found = [shared[name], own[name]].find(
        (entry) =>
          entry !== undefined &&
          existsSync(path.join(absoluteRoot, entry.file)),
      );

      return found === undefined ? [] : [[name, found] as const];
    });

    return {
      ...configuration,
      nestjsRootModules: Object.fromEntries(rootModules),
    };
  }

  /** The workspace's projects, and those of them the directories name. */
  private async readContext(
    args: MeasureArguments,
  ): Promise<MeasurementContext> {
    const { directories, workingDirectory } = args;
    let graph: NxProjectGraph;

    try {
      graph = await this.neighborhoodService.readProjectGraph();
    } catch (error) {
      throw new Error(
        `❌ the Nx project graph could not be built: ${describeError(error)}`,
        { cause: error },
      );
    }

    const projects = this.neighborhoodService.readProjects(
      graph,
      workingDirectory,
    );
    const named = new Set(
      directories.map((directory) => path.resolve(workingDirectory, directory)),
    );

    return {
      builtGraphs: createBuiltGraphs(),
      configuration: await this.readConfiguration(args, projects),
      covered: projects.filter(
        ({ absoluteRoot }) =>
          named.size === 0 || named.has(path.resolve(absoluteRoot)),
      ),
      graph,
      projects,
      workingDirectory,
    };
  }

  /** A configuration only the before side reads, which may predate today's format. */
  private async readOwnRootModules(
    configurationPath: string | undefined,
  ): Promise<ResolvedCodependixConfiguration["nestjsRootModules"]> {
    if (configurationPath === undefined) return {};

    try {
      const own = await this.configurationService.loadConfiguration({
        configurationPath,
      });

      return own.nestjsRootModules;
    } catch {
      return {};
    }
  }

  // 🌎 Public Methods

  /** Every dependency and cycle of the covered projects. */
  public async measure(args: MeasureArguments): Promise<CodependixMeasurement> {
    const context = await this.readContext(args);
    const moduleImports = await this.moduleImportsService.measure(context);

    return {
      graphs: {
        fileImports: this.describeGraph(this.measureFileImports(context)),
        nestjsModules: this.describeGraph(moduleImports),
        nxProjects: this.describeGraph(this.measureProjects(context)),
      },
      projects: context.covered.map(({ absoluteRoot, name }) => ({
        name,
        root: path
          .relative(context.workingDirectory, absoluteRoot)
          .replaceAll("\\", "/"),
      })),
    };
  }
}
