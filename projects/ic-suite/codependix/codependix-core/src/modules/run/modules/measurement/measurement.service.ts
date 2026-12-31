import {
  ConfigurationService,
  PythonService,
  TypescriptService,
} from "@codependix/input";
import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { ModuleGraphService } from "../../../module-graph/module-graph.service";
import { NeighborhoodService } from "../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../nestjs-project/nestjs-project.service";
import { describeRoot } from "../run-context/run-context.constants";

import { describeNoSource, NO_PYTHON_FILE } from "./measurement.constants";
import { FileImportsWorkspaceGraphService } from "./modules/file-imports-workspace-graph/file-imports-workspace-graph.service";
import { NestjsModulesWorkspaceGraphService } from "./modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service";
import { WorkspaceGraphService } from "./modules/workspace-graph/workspace-graph.service";

import type { NxProject } from "../../../neighborhood/neighborhood.types";
import type { NestjsProject } from "../../../nestjs-project/nestjs-project.types";
import type {
  BuiltModuleGraph,
  FileImportGraphs,
  Measured,
  MeasurementContext,
} from "./measurement.types";
import type {
  FileImportGraph,
  ProjectFolder,
  PythonProject,
  TypescriptProject,
} from "@codependix/input";
import type {
  FileImportsWorkspaceGraph,
  Neighborhood,
  NestjsModulesWorkspaceGraph,
  PythonImportGraph,
  TypescriptImportGraph,
  WorkspaceGraph,
} from "@codependix/interface";

/**
 * Measures the file imports, NestJS modules and Nx dependencies of projects, building each graph
 * once, when first read: graph files, boundary checks, path queries and comparisons all read it.
 */
@Injectable()
export class MeasurementService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly fileImportsWorkspaceGraphService: FileImportsWorkspaceGraphService,
    private readonly logger: LoggerService,
    private readonly moduleGraphService: ModuleGraphService,
    private readonly neighborhoodService: NeighborhoodService,
    private readonly nestjsModulesWorkspaceGraphService: NestjsModulesWorkspaceGraphService,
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

  /** Builds a project's file imports, saying so when there is no file to read. */
  private buildFileImports<Graph extends FileImportGraph>(
    project: string,
    reason: string,
    build: () => Graph,
  ): Graph {
    const graph = build();
    if (graph.fileNames.length === 0) this.reportEmpty(project, reason);

    return graph;
  }

  /** Explores a container, forgetting one that fails so that the next reader tries again. */
  private async buildModuleGraph(
    { builtGraphs }: MeasurementContext,
    project: NestjsProject,
  ): Promise<BuiltModuleGraph> {
    try {
      const tree = await this.nestjsProjectService.exploreProject(project);
      const graph = this.moduleGraphService.buildGraph(tree, project.name);

      if (graph.nodes.length === 0) {
        this.reportEmpty(
          project.name,
          this.nestjsProjectService.explainMissingModules(project),
        );
      }

      return { graph, tree };
    } catch (error) {
      builtGraphs.nestjs.delete(project.name);
      throw error;
    }
  }

  /** The projects a level may read: all that `exclude` does not name. */
  private listIncluded(
    context: MeasurementContext,
    projects: NxProject[],
  ): NxProject[] {
    const excluded = new Set(this.listExcluded(context, projects));

    return projects.filter((project) => !excluded.has(project));
  }

  /** What was built under a name, building it the first time. */
  private readOnce<Graph>(
    built: Map<string, Graph>,
    name: string,
    build: () => Graph,
  ): Graph {
    const graph = built.get(name) ?? build();
    built.set(name, graph);

    return graph;
  }

  /** Names a project of a level that holds nothing the level could judge. */
  private reportEmpty(project: string, reason: string): void {
    this.logger.info(
      "🫙 Read a project that holds nothing to judge",
      undefined,
      {
        project,
        reason,
      },
    );
  }

  // 🌎 Public Methods

  /** The projects that `exclude` names, which no level but the Nx one reads. */
  public listExcluded(
    { configuration, workingDirectory }: MeasurementContext,
    projects: NxProject[],
  ): NxProject[] {
    return projects.filter((project) =>
      this.configurationService.isProjectExcluded({
        configuration,
        projectName: project.name,
        projectRoot: describeRoot(workingDirectory, project),
      }),
    );
  }

  /** The projects holding TypeScript or Python, each with the file imports of both to read. */
  public listFileImportsProjects(
    context: MeasurementContext,
    projects: NxProject[],
  ): Measured<ProjectFolder, FileImportGraphs>[] {
    const byName = <Project extends { name: string }>(
      found: Project[],
    ): Map<string, Project> =>
      new Map(found.map((project) => [project.name, project]));
    const python = byName(this.listPythonProjects(context, projects));
    const typescript = byName(this.listTypescriptProjects(context, projects));

    return [
      ...new Map<string, ProjectFolder>([...typescript, ...python]).values(),
    ].map(({ absoluteRoot, name }) => ({
      absoluteRoot,
      name,
      read: () => ({
        python: python.get(name)?.read(),
        typescript: typescript.get(name)?.read(),
      }),
    }));
  }

  /** The NestJS projects, each with its own module graph to read. */
  public listNestjsProjects(
    context: MeasurementContext,
    projects: NxProject[],
  ): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] {
    return this.nestjsProjectService
      .discoverProjects(
        this.listIncluded(context, projects),
        context.configuration,
        context.workingDirectory,
      )
      .map((project) => ({
        ...project,
        read: async () =>
          this.readOnce(context.builtGraphs.nestjs, project.name, async () =>
            this.buildModuleGraph(context, project),
          ),
      }));
  }

  /** The projects, each with the Nx dependencies touching it to read. */
  public listNxProjects(
    { builtGraphs, graph }: MeasurementContext,
    projects: NxProject[],
  ): Measured<NxProject, Neighborhood>[] {
    const names = projects.map(({ name }) => name);

    return projects.map((project) => ({
      ...project,
      read: () =>
        this.readOnce(
          builtGraphs.neighborhoods,
          [project.name, ...names].join("\n"),
          () =>
            this.neighborhoodService.buildNeighborhood(
              graph,
              projects,
              project.name,
            ),
        ),
    }));
  }

  /** The Python projects, each with its own file imports to read. */
  public listPythonProjects(
    context: MeasurementContext,
    projects: NxProject[],
  ): Measured<PythonProject, PythonImportGraph>[] {
    const { builtGraphs, configuration } = context;

    return this.pythonService
      .discoverProjects(this.listIncluded(context, projects), configuration)
      .map((project) => ({
        ...project,
        read: () =>
          this.readOnce(builtGraphs.python, project.name, () =>
            this.buildFileImports(project.name, NO_PYTHON_FILE, () =>
              this.pythonService.buildGraph(project),
            ),
          ),
      }));
  }

  /** The TypeScript projects, each with its own file imports to read. */
  public listTypescriptProjects(
    context: MeasurementContext,
    projects: NxProject[],
  ): Measured<TypescriptProject, TypescriptImportGraph>[] {
    const { projectTsconfigPath } = context.configuration;

    return this.typescriptService
      .discoverProjects(
        this.listIncluded(context, projects),
        projectTsconfigPath,
      )
      .map((project) => ({
        ...project,
        read: () =>
          this.readOnce(context.builtGraphs.typescript, project.name, () =>
            this.buildFileImports(
              project.name,
              describeNoSource(projectTsconfigPath),
              () =>
                this.typescriptService.buildGraph(
                  this.typescriptService.buildProgram(project),
                ),
            ),
          ),
      }));
  }

  /** The file imports of every TypeScript and Python project, as one graph. */
  public measureFileImports(
    context: MeasurementContext,
    projects: NxProject[],
  ): FileImportsWorkspaceGraph {
    const typescriptGraphs = this.listTypescriptProjects(context, projects).map(
      (project) => project.read(),
    );
    const pythonGraphs = this.listPythonProjects(context, projects).map(
      (project) => project.read(),
    );

    return this.fileImportsWorkspaceGraphService.buildWorkspaceGraph({
      pythonGraphs,
      typescriptGraphs,
    });
  }

  /** The module imports of every NestJS project, as one graph. */
  public async measureNestjsModules(
    context: MeasurementContext,
    projects: NxProject[],
  ): Promise<NestjsModulesWorkspaceGraph> {
    const graphs: BuiltModuleGraph["graph"][] = [];

    // One container at a time: modules sharing a file must not race to load it.
    for (const project of this.listNestjsProjects(context, projects)) {
      const { graph } = await project.read();
      graphs.push(graph);
    }

    return this.nestjsModulesWorkspaceGraphService.buildWorkspaceGraph(graphs);
  }

  /** The Nx dependencies among the projects, as one graph. */
  public measureNxProjects(
    { builtGraphs, graph }: MeasurementContext,
    projects: NxProject[],
  ): WorkspaceGraph {
    return this.readOnce(
      builtGraphs.nx,
      projects.map(({ name }) => name).join("\n"),
      () => this.workspaceGraphService.buildWorkspaceGraph(graph, projects),
    );
  }
}
