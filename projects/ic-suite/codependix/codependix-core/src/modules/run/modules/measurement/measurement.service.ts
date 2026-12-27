import { PythonService, TypescriptService } from "@codependix/input";
import { Injectable } from "@nestjs/common";

import { ModuleGraphService } from "../../../module-graph/module-graph.service";
import { NeighborhoodService } from "../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../nestjs-project/nestjs-project.service";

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
    private readonly fileImportsWorkspaceGraphService: FileImportsWorkspaceGraphService,
    private readonly moduleGraphService: ModuleGraphService,
    private readonly neighborhoodService: NeighborhoodService,
    private readonly nestjsModulesWorkspaceGraphService: NestjsModulesWorkspaceGraphService,
    private readonly nestjsProjectService: NestjsProjectService,
    private readonly pythonService: PythonService,
    private readonly typescriptService: TypescriptService,
    private readonly workspaceGraphService: WorkspaceGraphService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Explores a container, forgetting one that fails so that the next reader tries again. */
  private async buildModuleGraph(
    { builtGraphs }: MeasurementContext,
    project: NestjsProject,
  ): Promise<BuiltModuleGraph> {
    try {
      const tree = await this.nestjsProjectService.exploreProject(project);

      return {
        graph: this.moduleGraphService.buildGraph(tree, project.name),
        tree,
      };
    } catch (error) {
      builtGraphs.nestjs.delete(project.name);
      throw error;
    }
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

  // 🌎 Public Methods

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
        projects,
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
    { builtGraphs, configuration }: MeasurementContext,
    projects: NxProject[],
  ): Measured<PythonProject, PythonImportGraph>[] {
    return this.pythonService
      .discoverProjects(projects, configuration)
      .map((project) => ({
        ...project,
        read: () =>
          this.readOnce(builtGraphs.python, project.name, () =>
            this.pythonService.buildGraph(project),
          ),
      }));
  }

  /** The TypeScript projects, each with its own file imports to read. */
  public listTypescriptProjects(
    { builtGraphs, configuration }: MeasurementContext,
    projects: NxProject[],
  ): Measured<TypescriptProject, TypescriptImportGraph>[] {
    return this.typescriptService
      .discoverProjects(projects, configuration.projectTsconfigPath)
      .map((project) => ({
        ...project,
        read: () =>
          this.readOnce(builtGraphs.typescript, project.name, () =>
            this.typescriptService.buildGraph(
              this.typescriptService.buildProgram(project),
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
