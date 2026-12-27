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
  FileImportsWorkspaceGraphExport,
  NestjsModulesWorkspaceGraphExport,
  NxWorkspaceGraphExport,
  WorkspaceGraphRunOutcome,
} from "../../graph-run.types";
import type { ResolvedCodependixGraphOutput } from "@codependix/input";
import type {
  MarkdownSectionArguments,
  ProjectRunResult,
} from "@codependix/interface";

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

  /** Builds the section heading a graph type's anchored Markdown destination auto-creates when it is missing. */
  private buildMarkdownSection(subheading?: string): MarkdownSectionArguments {
    return { introLine: MARKDOWN_SECTION_INTRO_LINE, subheading };
  }

  /**
   * Writes or checks a built graph's workspace destinations, unless projects were selected: a
   * partial graph never meets the committed whole one.
   */
  private deliverWorkspaceGraph(args: {
    context: GraphRunContext;
    jsonExport: unknown;
    markdownContent: string;
    markdownSubheading: string | undefined;
    resolvedOutput: ResolvedCodependixGraphOutput;
  }): ProjectRunResult | undefined {
    const { configuration, mode, workingDirectory } = args.context;

    if (
      this.configurationService.hasCommandLineSelection(configuration.selection)
    ) {
      return undefined;
    }

    return this.deliveryService.deliverGraphOutput({
      jsonContent:
        args.resolvedOutput.json === undefined
          ? undefined
          : this.deliveryService.renderJson(args.jsonExport),
      markdownContent:
        args.resolvedOutput.markdown === undefined
          ? undefined
          : args.markdownContent,
      markdownSection: this.buildMarkdownSection(args.markdownSubheading),
      mode,
      project: {
        absoluteRoot: workingDirectory,
        name: WORKSPACE_GRAPH_PROJECT_NAME,
      },
      resolvedOutput: args.resolvedOutput,
    });
  }

  // 🌎 Public Methods

  /**
   * Builds, renders, and delivers the whole-workspace file-level import graph. Not built at all
   * when the target is `"none"`.
   */
  exportFileImportsWorkspaceGraph(
    context: GraphRunContext,
  ): WorkspaceGraphRunOutcome {
    const { configuration } = context;
    const resolvedOutput = this.configurationService.resolveForWorkspace(
      configuration,
      FILE_IMPORTS_GRAPH_TYPE,
    );

    if (resolvedOutput.target === "none") {
      return { entry: undefined, result: undefined };
    }

    const workspaceGraph = this.measurementService.measureFileImports(
      context,
      context.selectedProjects,
    );
    const jsonExport: FileImportsWorkspaceGraphExport = workspaceGraph;
    const markdownContent =
      this.mermaidService.renderFileImportsWorkspaceGraph(workspaceGraph);

    return {
      entry: { json: jsonExport, markdown: markdownContent },
      result: this.deliverWorkspaceGraph({
        context,
        jsonExport,
        markdownContent,
        markdownSubheading: FILE_IMPORTS_MARKDOWN_SUBHEADING,
        resolvedOutput,
      }),
    };
  }

  /**
   * Builds and delivers the whole-workspace NestJS module graph, skipped when its target is `"none"`.
   */
  async exportNestjsModulesWorkspaceGraph(
    context: GraphRunContext,
  ): Promise<WorkspaceGraphRunOutcome> {
    const { configuration } = context;
    const resolvedOutput = this.configurationService.resolveForWorkspace(
      configuration,
      NESTJS_MODULES_GRAPH_TYPE,
    );

    if (resolvedOutput.target === "none") {
      return { entry: undefined, result: undefined };
    }

    const workspaceGraph = await this.measurementService.measureNestjsModules(
      context,
      context.selectedProjects,
    );
    const jsonExport: NestjsModulesWorkspaceGraphExport = workspaceGraph;
    const markdownContent =
      this.mermaidService.renderNestjsModulesWorkspaceGraph(workspaceGraph);

    return {
      entry: { json: jsonExport, markdown: markdownContent },
      result: this.deliverWorkspaceGraph({
        context,
        jsonExport,
        markdownContent,
        markdownSubheading: NESTJS_MODULES_MARKDOWN_SUBHEADING,
        resolvedOutput,
      }),
    };
  }

  /**
   * Measures, renders, and delivers the Nx Workspace Graph's configured destinations. Skipped when the resolved target is `"none"`.
   */
  exportNxWorkspaceGraph(context: GraphRunContext): WorkspaceGraphRunOutcome {
    const { configuration } = context;
    const resolvedOutput = this.configurationService.resolveForWorkspace(
      configuration,
      NX_PROJECTS_GRAPH_TYPE,
    );

    if (resolvedOutput.target === "none") {
      return { entry: undefined, result: undefined };
    }

    const workspaceGraph = this.measurementService.measureNxProjects(
      context,
      context.selectedProjects,
    );
    const jsonExport: NxWorkspaceGraphExport = workspaceGraph;
    const markdownContent =
      this.mermaidService.renderWorkspaceGraph(workspaceGraph);

    return {
      entry: { json: jsonExport, markdown: markdownContent },
      result: this.deliverWorkspaceGraph({
        context,
        jsonExport,
        markdownContent,
        markdownSubheading: undefined,
        resolvedOutput,
      }),
    };
  }
}
