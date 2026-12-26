import { existsSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import { Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { LoggerService } from "@codebase/observability";

import { NeighborhoodService } from "../../../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../../../nestjs-project/nestjs-project.service";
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
  MatchSelectionArguments,
  MeasureArguments,
  MeasuredEdges,
  MeasurementContext,
  ProjectFileGraph,
  SelectionMatch,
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
    private readonly logger: LoggerService,
    private readonly moduleImportsService: ModuleImportsService,
    private readonly neighborhoodService: NeighborhoodService,
    private readonly nestjsProjectService: NestjsProjectService,
    private readonly pythonService: PythonService,
    private readonly typescriptService: TypescriptService,
    private readonly workspaceGraphService: WorkspaceGraphService,
  ) {
    this.logger.setContext(MeasurementService.name);
  }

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
    projects: { all: readonly NxProject[]; covered: readonly NxProject[] },
  ): Promise<ResolvedCodependixConfiguration> {
    const configuration = await this.configurationService.loadConfiguration({
      configurationPath: args.configurationPath,
    });
    const isHeld = (
      { absoluteRoot, name }: NxProject,
      entries: ResolvedCodependixConfiguration["nestjsRootModules"],
    ): boolean => {
      const entry = entries[name];

      return (
        entry !== undefined && existsSync(path.join(absoluteRoot, entry.file))
      );
    };
    const shared = configuration.nestjsRootModules;
    const own = await this.readOwnRootModules(
      args.ownConfigurationPath,
      projects.covered
        .filter(
          (project) =>
            this.nestjsProjectService.isNestjsProject(project) &&
            !isHeld(project, shared),
        )
        .map(({ name }) => name),
    );
    const rootModules = projects.all.flatMap((project) => {
      const found = [shared, own].find((entries) => isHeld(project, entries));
      const entry = found?.[project.name];

      return entry === undefined ? [] : [[project.name, entry] as const];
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
    const { graph, projects } = await this.readWorkspace(workingDirectory);
    const named = new Set(
      directories.map((directory) => path.resolve(workingDirectory, directory)),
    );

    const covered = projects.filter(
      ({ absoluteRoot }) =>
        named.size === 0 || named.has(path.resolve(absoluteRoot)),
    );

    return {
      builtGraphs: createBuiltGraphs(),
      configuration: await this.readConfiguration(args, {
        all: projects,
        covered,
      }),
      covered,
      graph,
      projects,
      workingDirectory,
    };
  }

  /**
   * This checkout's own root modules, read only for the projects the shared configuration misses. An older format is ignored.
   */
  private async readOwnRootModules(
    configurationPath: string | undefined,
    projects: readonly string[],
  ): Promise<ResolvedCodependixConfiguration["nestjsRootModules"]> {
    if (configurationPath === undefined || projects.length === 0) return {};

    try {
      const own = await this.configurationService.loadConfiguration({
        configurationPath,
      });

      return own.nestjsRootModules;
    } catch (error) {
      if (error instanceof ZodError) {
        this.logger.warn(
          "⚠️ Ignored this side's configuration, which is of an older format",
          undefined,
          { error: error.message, projects },
        );

        return {};
      }

      throw new Error(
        `❌ the configuration of ${projects.join(", ")} could not be read: ${describeError(error)}`,
        { cause: error },
      );
    }
  }

  /** The Nx project graph of this process's workspace, and its projects. */
  private async readWorkspace(
    workingDirectory: string,
  ): Promise<{ graph: NxProjectGraph; projects: NxProject[] }> {
    let graph: NxProjectGraph;

    try {
      graph = await this.neighborhoodService.readProjectGraph();
    } catch (error) {
      throw new Error(
        `❌ the Nx project graph could not be built: ${describeError(error)}`,
        { cause: error },
      );
    }

    return {
      graph,
      projects: this.neighborhoodService.readProjects(graph, workingDirectory),
    };
  }

  // 🌎 Public Methods

  /**
   * The project folders each `--projects` glob and `--tags` tag names here, matched as `measure` selects.
   */
  public async matchSelection(
    args: MatchSelectionArguments,
  ): Promise<SelectionMatch[]> {
    const { configurationPath, workingDirectory } = args;
    const configuration = await this.configurationService.loadConfiguration({
      configurationPath,
      selection: args.selection,
    });
    const { projects } = await this.readWorkspace(workingDirectory);
    const { selection } = configuration;
    const match = (
      entry: string,
      only: { projects: string[]; tags: string[] },
    ): SelectionMatch => ({
      entry,
      roots: projects.flatMap(({ absoluteRoot, name, tags }) => {
        const root = path
          .relative(workingDirectory, absoluteRoot)
          .replaceAll("\\", "/");
        const isNamed = this.configurationService.isProjectSelected({
          configuration: {
            ...configuration,
            selection: { ...selection, ...only },
          },
          projectName: name,
          projectRoot: root,
          projectTags: tags,
        });

        return isNamed ? [root] : [];
      }),
    });

    return [
      ...selection.projects.map((entry) =>
        match(entry, { projects: [entry], tags: [] }),
      ),
      ...selection.tags.map((entry) =>
        match(entry, { projects: [], tags: [entry] }),
      ),
    ];
  }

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
