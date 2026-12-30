import { ConfigurationService } from "@codependix/input";
import {
  DeliveryService,
  FILE_IMPORTS_MARKDOWN_SUBHEADING,
  MARKDOWN_SECTION_INTRO_LINE,
  MermaidService,
  NESTJS_MODULES_MARKDOWN_SUBHEADING,
} from "@codependix/output";
import { Injectable } from "@nestjs/common";

import { MeasurementService } from "../../../measurement/measurement.service";
import {
  FILE_IMPORTS_GRAPH_TYPE,
  NESTJS_MODULES_GRAPH_TYPE,
  NX_PROJECTS_GRAPH_TYPE,
  WORKSPACE_GRAPH_PROJECT_NAME,
} from "../../graph-run.constants";

import type { GraphRunContext } from "../../../run-context/run-context.types";
import type {
  ExportWorkspaceGraphArguments,
  WorkspaceGraphRunOutcome,
} from "../../graph-run.types";

/**
 * Builds and delivers every whole-workspace graph: the Nx Workspace Graph, the file-imports graph,
 * and the NestJS module graph. Each run returns its rendered data as well as its delivery outcome,
 * for combined output.
 */
@Injectable()
export class WorkspaceGraphsService {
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

  /**
   * Measures, renders and delivers one whole-workspace graph, unless its target is `"none"`. Selecting projects delivers nothing: a partial graph never meets the committed one.
   */
  private async exportWorkspaceGraph<Graph>({
    context,
    graphType,
    measure,
    render,
    subheading,
  }: ExportWorkspaceGraphArguments<Graph>): Promise<WorkspaceGraphRunOutcome> {
    const { configuration, mode, workingDirectory } = context;
    const resolvedOutput = this.configurationService.resolveForWorkspace(
      configuration,
      graphType,
    );

    if (resolvedOutput.target === "none") {
      return { entry: undefined, result: undefined };
    }

    const graph = await measure();
    const entry = { json: graph, markdown: render(graph) };

    if (
      this.configurationService.hasCommandLineSelection(configuration.selection)
    ) {
      return { entry, result: undefined };
    }

    return {
      entry,
      result: this.deliveryService.deliverGraphOutput({
        jsonContent:
          resolvedOutput.json === undefined
            ? undefined
            : this.deliveryService.renderJson(graph),
        markdownContent:
          resolvedOutput.markdown === undefined ? undefined : entry.markdown,
        markdownSection: { introLine: MARKDOWN_SECTION_INTRO_LINE, subheading },
        mode,
        project: {
          absoluteRoot: workingDirectory,
          name: WORKSPACE_GRAPH_PROJECT_NAME,
        },
        resolvedOutput,
      }),
    };
  }

  // 🌎 Public Methods

  /** Exports the file-level import graph of the whole workspace. */
  async exportFileImportsWorkspaceGraph(
    context: GraphRunContext,
  ): Promise<WorkspaceGraphRunOutcome> {
    return this.exportWorkspaceGraph({
      context,
      graphType: FILE_IMPORTS_GRAPH_TYPE,
      measure: () =>
        this.measurementService.measureFileImports(
          context,
          context.selectedProjects,
        ),
      render: (graph) =>
        this.mermaidService.renderFileImportsWorkspaceGraph(graph),
      subheading: FILE_IMPORTS_MARKDOWN_SUBHEADING,
    });
  }

  /** Exports the NestJS module graph of the whole workspace. */
  async exportNestjsModulesWorkspaceGraph(
    context: GraphRunContext,
  ): Promise<WorkspaceGraphRunOutcome> {
    return this.exportWorkspaceGraph({
      context,
      graphType: NESTJS_MODULES_GRAPH_TYPE,
      measure: async () =>
        this.measurementService.measureNestjsModules(
          context,
          context.selectedProjects,
        ),
      render: (graph) =>
        this.mermaidService.renderNestjsModulesWorkspaceGraph(graph),
      subheading: NESTJS_MODULES_MARKDOWN_SUBHEADING,
    });
  }

  /** Exports the Nx Workspace Graph. */
  async exportNxWorkspaceGraph(
    context: GraphRunContext,
  ): Promise<WorkspaceGraphRunOutcome> {
    return this.exportWorkspaceGraph({
      context,
      graphType: NX_PROJECTS_GRAPH_TYPE,
      measure: () =>
        this.measurementService.measureNxProjects(
          context,
          context.selectedProjects,
        ),
      render: (graph) => this.mermaidService.renderWorkspaceGraph(graph),
    });
  }
}
