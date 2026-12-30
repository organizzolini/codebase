import { ConfigurationService } from "@codependix/input";
import {
  DeliveryService,
  FILE_IMPORTS_MARKDOWN_SUBHEADING,
  MARKDOWN_SECTION_INTRO_LINE,
  MermaidService,
  NESTJS_MODULES_MARKDOWN_SUBHEADING,
  NX_PROJECTS_MARKDOWN_SUBHEADING,
  PYTHON_IMPORTS_MARKDOWN_SUBHEADING,
} from "@codependix/output";
import { Injectable } from "@nestjs/common";

import { MeasurementService } from "../../../measurement/measurement.service";
import { describeRoot } from "../../../run-context/run-context.constants";
import {
  describeProjectFailure,
  FILE_IMPORTS_GRAPH_TYPE,
  NESTJS_MODULES_GRAPH_TYPE,
  NX_PROJECTS_GRAPH_TYPE,
} from "../../graph-run.constants";

import type { GraphRunContext } from "../../../run-context/run-context.types";
import type { ExportProjectsArguments } from "../../graph-run.types";
import type { ResolvedCodependixGraphOutput } from "@codependix/input";
import type {
  CodependixGraphType,
  GraphRunOutcome,
  ProjectRunFailure,
} from "@codependix/interface";

/**
 * Builds, renders, and delivers each included project's own graph of every type.
 * One project's failure is collected as a `ProjectRunFailure`, and the rest still run.
 */
@Injectable()
export class ProjectGraphsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly deliveryService: DeliveryService,
    private readonly measurementService: MeasurementService,
    private readonly mermaidService: MermaidService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Exports the graph of every project whose configuration names a destination. */
  private async exportProjects<Graph>({
    context,
    graphType,
    projects,
    render,
    subheading,
  }: ExportProjectsArguments<Graph>): Promise<GraphRunOutcome> {
    const results: GraphRunOutcome["results"] = [];
    const failures: ProjectRunFailure[] = [];

    for (const project of projects) {
      const resolvedOutput = this.resolveProjectOutput({
        context,
        graphType,
        project,
      });

      if (resolvedOutput.target === "none") continue;

      try {
        const graph = await project.read();

        results.push(
          this.deliveryService.deliverGraphOutput({
            jsonContent:
              resolvedOutput.json === undefined
                ? undefined
                : this.deliveryService.renderJson(graph),
            markdownContent:
              resolvedOutput.markdown === undefined ? undefined : render(graph),
            markdownSection: {
              introLine: MARKDOWN_SECTION_INTRO_LINE,
              subheading,
            },
            mode: context.mode,
            project,
            resolvedOutput,
          }),
        );
      } catch (error) {
        failures.push(describeProjectFailure(project.name, error));
      }
    }

    return { failures, results };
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
      projectRoot: describeRoot(context.workingDirectory, project),
      projectTags: context.projects.find(
        (candidate) => candidate.name === project.name,
      )?.tags,
    });
  }

  // 🌎 Public Methods

  /** Exports the file imports of every included TypeScript project. */
  async exportFileImportsProjects(
    context: GraphRunContext,
  ): Promise<GraphRunOutcome> {
    return this.exportProjects({
      context,
      graphType: FILE_IMPORTS_GRAPH_TYPE,
      projects: this.measurementService.listTypescriptProjects(
        context,
        context.projects,
      ),
      render: (graph) => this.mermaidService.renderTypescriptImportGraph(graph),
      subheading: FILE_IMPORTS_MARKDOWN_SUBHEADING,
    });
  }

  /** Exports the module graph of every included NestJS project. */
  async exportNestjsModulesProjects(
    context: GraphRunContext,
  ): Promise<GraphRunOutcome> {
    return this.exportProjects({
      context,
      graphType: NESTJS_MODULES_GRAPH_TYPE,
      projects: this.measurementService
        .listNestjsProjects(context, context.projects)
        .map((project) => ({
          ...project,
          read: async () => {
            const { graph } = await project.read();

            return graph;
          },
        })),
      render: (graph) => this.mermaidService.renderModuleGraph(graph),
      subheading: NESTJS_MODULES_MARKDOWN_SUBHEADING,
    });
  }

  /** Exports the Nx Neighborhood of every included project. */
  async exportNxProjectsGraphs(
    context: GraphRunContext,
  ): Promise<GraphRunOutcome> {
    return this.exportProjects({
      context,
      graphType: NX_PROJECTS_GRAPH_TYPE,
      projects: this.measurementService.listNxProjects(
        context,
        context.projects,
      ),
      render: (graph) => this.mermaidService.renderNeighborhood(graph),
      subheading: NX_PROJECTS_MARKDOWN_SUBHEADING,
    });
  }

  /** Exports the file imports of every included Python project. */
  async exportPythonImportsProjects(
    context: GraphRunContext,
  ): Promise<GraphRunOutcome> {
    return this.exportProjects({
      context,
      graphType: FILE_IMPORTS_GRAPH_TYPE,
      projects: this.measurementService.listPythonProjects(
        context,
        context.projects,
      ),
      render: (graph) => this.mermaidService.renderPythonImportGraph(graph),
      subheading: PYTHON_IMPORTS_MARKDOWN_SUBHEADING,
    });
  }
}
