import { Injectable } from "@nestjs/common";

import { ModuleGraphService } from "../../../module-graph/module-graph.service";
import { NeighborhoodService } from "../../../neighborhood/neighborhood.service";
import { NestjsProjectService } from "../../../nestjs-project/nestjs-project.service";
import { PythonService } from "../../../python/python.service";
import { TypescriptService } from "../../../typescript/typescript.service";
import { WorkspaceGraphService } from "../../../workspace-graph/workspace-graph.service";

import { FileImportsWorkspaceGraphService } from "./modules/file-imports-workspace-graph/file-imports-workspace-graph.service";
import { NestjsModulesWorkspaceGraphService } from "./modules/nestjs-modules-workspace-graph/nestjs-modules-workspace-graph.service";

import type { NxProject } from "../../../neighborhood/neighborhood.types";
import type { NestjsProject } from "../../../nestjs-project/nestjs-project.types";
import type { PythonProject } from "../../../python/python.types";
import type { TypescriptProject } from "../../../typescript/typescript.types";
import type {
  BuiltModuleGraph,
  Measured,
  MeasurementContext,
} from "./measurement.types";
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

  /** A project's module graph. A container that fails is tried again by the next reader. */
  private async readModuleGraph(
    { builtGraphs }: MeasurementContext,
    project: NestjsProject,
  ): Promise<BuiltModuleGraph> {
    const built = builtGraphs.nestjs.get(project.name);

    if (built !== undefined) return built;

    const tree = await this.nestjsProjectService.exploreProject(project);
    const read = {
      graph: this.moduleGraphService.buildGraph(tree, project.name),
      tree,
    };
    builtGraphs.nestjs.set(project.name, read);

    return read;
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

  /** The file imports of every TypeScript and Python project, as one graph. */
  public measureFileImports(
    context: MeasurementContext,
    projects: NxProject[],
  ): FileImportsWorkspaceGraph {
    const typescriptGraphs = this.measureTypescriptProjects(
      context,
      projects,
    ).map((project) => project.read());
    const pythonGraphs = this.measurePythonProjects(context, projects).map(
      (project) => project.read(),
    );

    return this.fileImportsWorkspaceGraphService.buildWorkspaceGraph({
      pythonGraphs,
      typescriptGraphs,
    });
  }

  /** The projects, each with the Nx dependencies touching it. */
  public measureNeighborhoods(
    { graph }: MeasurementContext,
    projects: NxProject[],
  ): Measured<NxProject, Neighborhood>[] {
    return projects.map((project) => ({
      ...project,
      read: () =>
        this.neighborhoodService.buildNeighborhood(
          graph,
          projects,
          project.name,
        ),
    }));
  }

  /** The module imports of every NestJS project, as one graph. */
  public async measureNestjsModules(
    context: MeasurementContext,
    projects: NxProject[],
  ): Promise<NestjsModulesWorkspaceGraph> {
    const graphs: BuiltModuleGraph["graph"][] = [];

    // One container at a time: modules sharing a file must not race to load it.
    for (const project of this.measureNestjsProjects(context, projects)) {
      const { graph } = await project.read();
      graphs.push(graph);
    }

    return this.nestjsModulesWorkspaceGraphService.buildWorkspaceGraph(graphs);
  }

  /** The NestJS projects, each with its own module graph. */
  public measureNestjsProjects(
    context: MeasurementContext,
    projects: NxProject[],
  ): Measured<NestjsProject, Promise<BuiltModuleGraph>>[] {
    return this.nestjsProjectService
      .discoverProjects(projects, context.configuration.nestjsRootModules)
      .map((project) => ({
        ...project,
        read: async () => this.readModuleGraph(context, project),
      }));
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

  /** The Python projects, each with its own file imports. */
  public measurePythonProjects(
    { builtGraphs }: MeasurementContext,
    projects: NxProject[],
  ): Measured<PythonProject, PythonImportGraph>[] {
    return this.pythonService.discoverProjects(projects).map((project) => ({
      ...project,
      read: () =>
        this.readOnce(builtGraphs.python, project.name, () =>
          this.pythonService.buildGraph(project),
        ),
    }));
  }

  /** The TypeScript projects, each with its own file imports. */
  public measureTypescriptProjects(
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
}
