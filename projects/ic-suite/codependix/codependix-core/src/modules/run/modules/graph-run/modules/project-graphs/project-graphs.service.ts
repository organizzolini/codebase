import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import {
  DeliveryService,
  FILE_IMPORTS_MARKDOWN_SUBHEADING,
  MARKDOWN_SECTION_INTRO_LINE,
  MermaidService,
  NESTJS_MODULES_MARKDOWN_SUBHEADING,
  NX_PROJECTS_MARKDOWN_SUBHEADING,
} from "@codependix/output";
import { Injectable } from "@nestjs/common";

import { NestjsProjectService } from "../../../../../nestjs-project/nestjs-project.service";
import { TypescriptService } from "../../../../../typescript/typescript.service";
import { GraphReaderService } from "../../../graph-reader/graph-reader.service";
import {
  FILE_IMPORTS_GRAPH_TYPE,
  NESTJS_MODULES_GRAPH_TYPE,
  NX_PROJECTS_GRAPH_TYPE,
} from "../../graph-run.constants";

import type { NxProject } from "../../../../../neighborhood/neighborhood.types";
import type { NestjsProject } from "../../../../../nestjs-project/nestjs-project.types";
import type { TypescriptProject } from "../../../../../typescript/typescript.types";
import type { BuiltGraphs } from "../../../graph-reader/graph-reader.types";
import type { GraphRunContext } from "../../../run-context/run-context.types";
import type {
  NestjsModuleGraphExport,
  TypescriptImportGraphExport,
} from "../../graph-run.types";
import type { ResolvedCodependixGraphOutput } from "@codependix/input";
import type {
  CodependixGraphType,
  CodependixRunMode,
  GraphRunOutcome,
  MarkdownSectionArguments,
  Neighborhood,
  NxNeighborhoodExport,
  ProjectRunFailure,
  ProjectRunResult,
} from "@codependix/interface";

/**
 * Builds, renders, and delivers each included project's graph for the three per-project graph types.
 * Each method isolates one project's failure: it is collected as a `ProjectRunFailure`.
 */
@Injectable()
export class ProjectGraphsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly deliveryService: DeliveryService,
    private readonly graphReaderService: GraphReaderService,
    private readonly mermaidService: MermaidService,
    private readonly nestjsProjectService: NestjsProjectService,
    private readonly typescriptService: TypescriptService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds the section heading a graph type's anchored Markdown destination
   * auto-creates when it is missing.
   */
  private buildMarkdownSection(subheading: string): MarkdownSectionArguments {
    return { introLine: MARKDOWN_SECTION_INTRO_LINE, subheading };
  }

  /** Turns a neighborhood into the JSON shape it is exported as. */
  private buildNeighborhoodJsonExport(
    neighborhood: Neighborhood,
  ): NxNeighborhoodExport {
    return {
      dependencies: neighborhood.dependencies,
      dependents: neighborhood.dependents,
      edges: neighborhood.edges,
      projectName: neighborhood.projectName,
    };
  }

  /** Turns a raised error into a `ProjectRunFailure` for the given project. */
  private collectProjectFailure(
    projectName: string,
    error: unknown,
  ): ProjectRunFailure {
    return {
      error: error instanceof Error ? error.message : String(error),
      projectName,
    };
  }

  /** Builds, renders, and delivers one project's file-level import Graph. */
  private exportImportProject(args: {
    builtGraphs: BuiltGraphs;
    mode: CodependixRunMode;
    project: TypescriptProject;
    resolvedOutput: ResolvedCodependixGraphOutput;
  }): ProjectRunResult {
    const { mode, project, resolvedOutput } = args;
    const importGraph = this.graphReaderService.readTypescriptGraph(
      args.builtGraphs,
      project,
    );
    const jsonExport: TypescriptImportGraphExport = importGraph;

    return this.deliveryService.deliverGraphOutput({
      jsonContent:
        resolvedOutput.json === undefined
          ? undefined
          : this.deliveryService.renderJson(jsonExport),
      markdownContent:
        resolvedOutput.markdown === undefined
          ? undefined
          : this.mermaidService.renderTypescriptImportGraph(importGraph),
      markdownSection: this.buildMarkdownSection(
        FILE_IMPORTS_MARKDOWN_SUBHEADING,
      ),
      mode,
      project,
      resolvedOutput,
    });
  }

  /** Explores, renders, and delivers one NestJS project's module graph. */
  private async exportNestjsProject(args: {
    builtGraphs: BuiltGraphs;
    mode: CodependixRunMode;
    project: NestjsProject;
    resolvedOutput: ResolvedCodependixGraphOutput;
  }): Promise<ProjectRunResult> {
    const { mode, project, resolvedOutput } = args;
    const { graph: moduleGraph } =
      await this.graphReaderService.readModuleGraph(args.builtGraphs, project);
    const jsonExport: NestjsModuleGraphExport = moduleGraph;

    return this.deliveryService.deliverGraphOutput({
      jsonContent:
        resolvedOutput.json === undefined
          ? undefined
          : this.deliveryService.renderJson(jsonExport),
      markdownContent:
        resolvedOutput.markdown === undefined
          ? undefined
          : this.mermaidService.renderModuleGraph(moduleGraph),
      markdownSection: this.buildMarkdownSection(
        NESTJS_MODULES_MARKDOWN_SUBHEADING,
      ),
      mode,
      project,
      resolvedOutput,
    });
  }

  /** Renders and delivers one project's Nx Neighborhood. */
  private exportNxProject(args: {
    mode: CodependixRunMode;
    neighborhood: Neighborhood;
    project: NxProject;
    resolvedOutput: ResolvedCodependixGraphOutput;
  }): ProjectRunResult {
    const { mode, neighborhood, project, resolvedOutput } = args;

    return this.deliveryService.deliverGraphOutput({
      jsonContent:
        resolvedOutput.json === undefined
          ? undefined
          : this.deliveryService.renderJson(
              this.buildNeighborhoodJsonExport(neighborhood),
            ),
      markdownContent:
        resolvedOutput.markdown === undefined
          ? undefined
          : this.mermaidService.renderNeighborhood(neighborhood),
      markdownSection: this.buildMarkdownSection(
        NX_PROJECTS_MARKDOWN_SUBHEADING,
      ),
      mode,
      project,
      resolvedOutput,
    });
  }

  /** Resolves one project's export target for a graph type, carrying its root/tags. */
  private resolveProjectOutput(args: {
    context: GraphRunContext;
    graphType: CodependixGraphType;
    project: { absoluteRoot: string; name: string };
  }): ResolvedCodependixGraphOutput {
    const { context, graphType, project } = args;

    return this.configurationService.resolveForProject({
      configuration: context.configuration,
      graphType,
      projectConfiguration: context.projectConfigurations.get(project.name),
      projectName: project.name,
      projectRoot: path.relative(
        context.workingDirectory,
        project.absoluteRoot,
      ),
      projectTags: context.projects.find(
        (candidate) => candidate.name === project.name,
      )?.tags,
    });
  }

  // 🌎 Public Methods

  /** Builds, renders, and delivers every included TypeScript project's own file-level import graph. */
  exportFileImportsProjects(context: GraphRunContext): GraphRunOutcome {
    const typescriptProjects = this.typescriptService.discoverProjects(
      context.projects,
      context.configuration.projectTsconfigPath,
    );
    const results: GraphRunOutcome["results"] = [];
    const failures: ProjectRunFailure[] = [];

    for (const project of typescriptProjects) {
      const resolvedOutput = this.resolveProjectOutput({
        context,
        graphType: FILE_IMPORTS_GRAPH_TYPE,
        project,
      });

      if (resolvedOutput.target === "none") {
        continue;
      }

      try {
        results.push(
          this.exportImportProject({
            builtGraphs: context.builtGraphs,
            mode: context.mode,
            project,
            resolvedOutput,
          }),
        );
      } catch (error) {
        failures.push(this.collectProjectFailure(project.name, error));
      }
    }

    return { failures, results };
  }

  /** Explores, builds, renders, and delivers every included NestJS project's own module graph. */
  async exportNestjsModulesProjects(
    context: GraphRunContext,
  ): Promise<GraphRunOutcome> {
    const nestjsProjects = this.nestjsProjectService.discoverProjects(
      context.projects,
      context.configuration.nestjsRootModules,
    );
    const results: GraphRunOutcome["results"] = [];
    const failures: ProjectRunFailure[] = [];

    for (const project of nestjsProjects) {
      const resolvedOutput = this.resolveProjectOutput({
        context,
        graphType: NESTJS_MODULES_GRAPH_TYPE,
        project,
      });

      if (resolvedOutput.target === "none") {
        continue;
      }

      try {
        results.push(
          await this.exportNestjsProject({
            builtGraphs: context.builtGraphs,
            mode: context.mode,
            project,
            resolvedOutput,
          }),
        );
      } catch (error) {
        failures.push(this.collectProjectFailure(project.name, error));
      }
    }

    return { failures, results };
  }

  /** Renders and delivers every included project's own Nx Neighborhood. */
  exportNxProjectsGraphs(args: {
    context: GraphRunContext;
    neighborhoods: Map<string, Neighborhood>;
  }): GraphRunOutcome {
    const { context, neighborhoods } = args;
    const results: GraphRunOutcome["results"] = [];
    const failures: ProjectRunFailure[] = [];

    for (const project of context.projects) {
      const neighborhood = neighborhoods.get(project.name);
      const resolvedOutput = this.resolveProjectOutput({
        context,
        graphType: NX_PROJECTS_GRAPH_TYPE,
        project,
      });

      if (neighborhood === undefined || resolvedOutput.target === "none") {
        continue;
      }

      try {
        results.push(
          this.exportNxProject({
            mode: context.mode,
            neighborhood,
            project,
            resolvedOutput,
          }),
        );
      } catch (error) {
        failures.push(this.collectProjectFailure(project.name, error));
      }
    }

    return { failures, results };
  }
}
