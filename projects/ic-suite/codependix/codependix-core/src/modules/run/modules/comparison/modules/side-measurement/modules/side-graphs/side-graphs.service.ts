import { existsSync } from "node:fs";
import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import { Injectable } from "@nestjs/common";
import { ZodError } from "zod";

import { LoggerService } from "@codebase/observability";

import { NestjsProjectService } from "../../../../../../../nestjs-project/nestjs-project.service";
import { BoundaryCyclesService } from "../../../../../boundaries/modules/boundary-cycles/boundary-cycles.service";
import { createBuiltGraphs } from "../../../../../measurement/measurement.constants";
import { MeasurementService } from "../../../../../measurement/measurement.service";
import { RunContextService } from "../../../../../run-context/run-context.service";
import { compareNodes, identifyNode } from "../../../../comparison.constants";

import { ModuleImportsService } from "./modules/module-imports/module-imports.service";
import { describeError, nodeOfProject } from "./side-graphs.constants";

import type { NxProject } from "../../../../../../../neighborhood/neighborhood.types";
import type { SelectionMatch } from "../../side-measurement.types";
import type {
  MatchSelectionArguments,
  MeasuredEdges,
  MeasureSideArguments,
  ProjectImports,
  SideContext,
} from "./side-graphs.types";
import type { ResolvedCodependixConfiguration } from "@codependix/input";
import type {
  CodependixMeasurement,
  MeasuredGraph,
  MeasuredNode,
} from "@codependix/interface";

/**
 * Tells one side's measurement in names both sides share: the dependencies of
 * its Nx projects, NestJS modules and files, and the cycles of those three graphs.
 */
@Injectable()
export class SideGraphsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly boundaryCyclesService: BoundaryCyclesService,
    private readonly configurationService: ConfigurationService,
    private readonly logger: LoggerService,
    private readonly measurementService: MeasurementService,
    private readonly moduleImportsService: ModuleImportsService,
    private readonly nestjsProjectService: NestjsProjectService,
    private readonly runContextService: RunContextService,
  ) {
    this.logger.setContext(SideGraphsService.name);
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

  /** A project's folder, from the workspace root. */
  private describeRoot(
    workingDirectory: string,
    { absoluteRoot }: { readonly absoluteRoot: string },
  ): string {
    return path.relative(workingDirectory, absoluteRoot).replaceAll("\\", "/");
  }

  /** One project's imports between its files, by workspace-relative path. */
  private measureFileGraph(
    context: SideContext,
    project: ProjectImports,
  ): MeasuredEdges {
    const root = this.describeRoot(context.workingDirectory, project);
    const node = (file: string): MeasuredNode => ({
      name: path.posix.join(root, file),
      project: project.name,
    });

    try {
      return project.read().edges.map(({ source, target }) => ({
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
  private measureFileImports(context: SideContext): MeasuredEdges {
    return [
      ...this.measurementService.measureTypescriptProjects(
        context,
        context.covered,
      ),
      ...this.measurementService.measurePythonProjects(
        context,
        context.covered,
      ),
    ].flatMap((project) => this.measureFileGraph(context, project));
  }

  /** The Nx dependencies touching a covered project. */
  private measureProjects(context: SideContext): MeasuredEdges {
    const covered = new Set(context.covered.map(({ name }) => name));
    return this.measurementService
      .measureNxProjects(context, context.projects)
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
    args: MeasureSideArguments,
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
  private async readContext(args: MeasureSideArguments): Promise<SideContext> {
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
  ): Promise<Pick<SideContext, "graph" | "projects">> {
    try {
      return await this.runContextService.readWorkspace(workingDirectory);
    } catch (error) {
      throw new Error(
        `❌ the Nx project graph could not be built: ${describeError(error)}`,
        {
          cause: error,
        },
      );
    }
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

    return this.runContextService
      .matchSelection({ configuration, projects, workingDirectory })
      .map((match) => ({
        entry: match.entry,
        roots: match.projects.map((project) =>
          this.describeRoot(workingDirectory, project),
        ),
      }));
  }

  /** Every dependency and cycle of the covered projects. */
  public async measure(
    args: MeasureSideArguments,
  ): Promise<CodependixMeasurement> {
    const context = await this.readContext(args);
    const moduleImports = await this.moduleImportsService.measure(context);

    return {
      graphs: {
        fileImports: this.describeGraph(this.measureFileImports(context)),
        nestjsModules: this.describeGraph(moduleImports),
        nxProjects: this.describeGraph(this.measureProjects(context)),
      },
      projects: context.covered.map((project) => ({
        name: project.name,
        root: this.describeRoot(context.workingDirectory, project),
      })),
    };
  }
}
