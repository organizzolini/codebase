import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  describeProjectFailure,
  EMPTY_GRAPH_TYPE_PASS_OUTCOME,
  FILE_IMPORTS_GRAPH_TYPE,
  NESTJS_MODULES_GRAPH_TYPE,
  NX_PROJECTS_GRAPH_TYPE,
  WORKSPACE_GRAPH_PROJECT_NAME,
} from "./graph-run.constants";
import { ProjectGraphsService } from "./modules/project-graphs/project-graphs.service";
import { WorkspaceGraphsService } from "./modules/workspace-graphs/workspace-graphs.service";

import type { GraphRunContext } from "../run-context/run-context.types";
import type {
  GraphTypePassOutcome,
  MeasureRunResult,
  WorkspaceGraphRunOutcome,
} from "./graph-run.types";
import type { GraphRunOutcome } from "@codependix/interface";
import type { CombinedGraphExports } from "@codependix/output";

/**
 * Orchestrates every configured graph export, one pass per graph type. Each pass isolates a
 * project's failure, which is collected rather than aborting the loop.
 *
 * Per-project and per-workspace rendering lives in `ProjectGraphsService` and `WorkspaceGraphsService`.
 */
@Injectable()
export class GraphRunService {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly projectGraphsService: ProjectGraphsService,
    private readonly workspaceGraphsService: WorkspaceGraphsService,
  ) {
    this.logger.setContext(GraphRunService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Collects every active graph type's whole-workspace data for `CombinedOutputService`, dropping
   * a type that built no whole-workspace graph.
   */
  private collectCombinedGraphs(args: {
    importsOutcome: GraphTypePassOutcome;
    nestjsOutcome: GraphTypePassOutcome;
    nxOutcome: GraphTypePassOutcome;
  }): CombinedGraphExports {
    const { importsOutcome, nestjsOutcome, nxOutcome } = args;
    const combinedGraphs: CombinedGraphExports = {};

    if (nxOutcome.workspaceEntry !== undefined) {
      combinedGraphs.nxProjects = nxOutcome.workspaceEntry;
    }

    if (importsOutcome.workspaceEntry !== undefined) {
      combinedGraphs.fileImports = importsOutcome.workspaceEntry;
    }

    if (nestjsOutcome.workspaceEntry !== undefined) {
      combinedGraphs.nestjsModules = nestjsOutcome.workspaceEntry;
    }

    return combinedGraphs;
  }

  /** Runs one whole-workspace pass, adding what it delivered to its projects' outcome. */
  private async collectWorkspaceOutcome(
    { failures, results }: GraphRunOutcome,
    exported: Promise<WorkspaceGraphRunOutcome>,
  ): Promise<GraphTypePassOutcome> {
    let workspaceEntry: GraphTypePassOutcome["workspaceEntry"];

    try {
      const { entry, result } = await exported;

      workspaceEntry = entry;

      if (result !== undefined) results.push(result);
    } catch (error) {
      failures.push(
        describeProjectFailure(WORKSPACE_GRAPH_PROJECT_NAME, error),
      );
    }

    return { failures, results, workspaceEntry };
  }

  // 🌎 Public Methods

  /**
   * Runs every configured graph export. Every pass is attempted, since the graph types are independent.
   */
  async exportGraphs(context: GraphRunContext): Promise<MeasureRunResult> {
    const { enabledGraphTypes } = context;
    const nxOutcome = enabledGraphTypes.has(NX_PROJECTS_GRAPH_TYPE)
      ? await this.exportNxGraphs(context)
      : EMPTY_GRAPH_TYPE_PASS_OUTCOME;
    const nestjsOutcome = enabledGraphTypes.has(NESTJS_MODULES_GRAPH_TYPE)
      ? await this.exportNestjsGraphs(context)
      : EMPTY_GRAPH_TYPE_PASS_OUTCOME;
    const importsOutcome = enabledGraphTypes.has(FILE_IMPORTS_GRAPH_TYPE)
      ? await this.exportImportGraphs(context)
      : EMPTY_GRAPH_TYPE_PASS_OUTCOME;
    const pythonImportsOutcome = enabledGraphTypes.has(FILE_IMPORTS_GRAPH_TYPE)
      ? await this.exportPythonImportGraphs(context)
      : EMPTY_GRAPH_TYPE_PASS_OUTCOME;

    return {
      combinedGraphs: this.collectCombinedGraphs({
        importsOutcome,
        nestjsOutcome,
        nxOutcome,
      }),
      outcome: {
        failures: [
          ...nxOutcome.failures,
          ...nestjsOutcome.failures,
          ...importsOutcome.failures,
          ...pythonImportsOutcome.failures,
        ],
        results: [
          ...nxOutcome.results,
          ...nestjsOutcome.results,
          ...importsOutcome.results,
          ...pythonImportsOutcome.results,
        ],
      },
    };
  }

  /** Exports the file imports: each TypeScript project's, then the whole workspace's. */
  async exportImportGraphs(
    context: GraphRunContext,
  ): Promise<GraphTypePassOutcome> {
    return this.collectWorkspaceOutcome(
      await this.projectGraphsService.exportFileImportsProjects(context),
      this.workspaceGraphsService.exportFileImportsWorkspaceGraph(context),
    );
  }

  /** Exports the NestJS module graphs: each project's, then the whole workspace's. */
  async exportNestjsGraphs(
    context: GraphRunContext,
  ): Promise<GraphTypePassOutcome> {
    return this.collectWorkspaceOutcome(
      await this.projectGraphsService.exportNestjsModulesProjects(context),
      this.workspaceGraphsService.exportNestjsModulesWorkspaceGraph(context),
    );
  }

  /** Exports the Nx graphs: each project's Neighborhood, then the Workspace Graph. */
  async exportNxGraphs(
    context: GraphRunContext,
  ): Promise<GraphTypePassOutcome> {
    return this.collectWorkspaceOutcome(
      await this.projectGraphsService.exportNxProjectsGraphs(context),
      this.workspaceGraphsService.exportNxWorkspaceGraph(context),
    );
  }

  /**
   * Exports each Python project's file imports. The whole workspace's are already in the `fileImports` entry.
   */
  async exportPythonImportGraphs(
    context: GraphRunContext,
  ): Promise<GraphRunOutcome> {
    return this.projectGraphsService.exportPythonImportsProjects(context);
  }
}
