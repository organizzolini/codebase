import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { NeighborhoodService } from "../../../neighborhood/neighborhood.service";

import {
  EMPTY_GRAPH_RUN_OUTCOME,
  EMPTY_GRAPH_TYPE_PASS_OUTCOME,
  FILE_IMPORTS_GRAPH_TYPE,
  NESTJS_MODULES_GRAPH_TYPE,
  NX_PROJECTS_GRAPH_TYPE,
  WORKSPACE_GRAPH_PROJECT_NAME,
} from "./graph-run.constants";
import { ProjectGraphsService } from "./modules/project-graphs/project-graphs.service";
import { PythonImportsService } from "./modules/python-imports/python-imports.service";
import { WorkspaceGraphsService } from "./modules/workspace-graphs/workspace-graphs.service";

import type { GraphRunContext } from "../run-context/run-context.types";
import type { GraphTypePassOutcome, MapRunResult } from "./graph-run.types";
import type { WorkspaceGraphRunOutcome } from "./modules/workspace-graphs/workspace-graphs.types";
import type { GraphRunOutcome, ProjectRunFailure } from "@codependix/interface";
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
    private readonly neighborhoodService: NeighborhoodService,
    private readonly projectGraphsService: ProjectGraphsService,
    private readonly pythonImportsService: PythonImportsService,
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

  /**
   * Runs one synchronous whole-workspace builder, pushing its delivery outcome and returning its
   * combined-output entry. `exportNestjsGraphs` is async and keeps its own `try`/`catch`.
   */
  private collectWorkspaceOutcome(args: {
    build: () => WorkspaceGraphRunOutcome;
    failures: ProjectRunFailure[];
    results: GraphRunOutcome["results"];
  }): GraphTypePassOutcome["workspaceEntry"] {
    try {
      const outcome = args.build();

      if (outcome.result !== undefined) {
        args.results.push(outcome.result);
      }

      return outcome.entry;
    } catch (error) {
      args.failures.push(
        this.collectProjectFailure(WORKSPACE_GRAPH_PROJECT_NAME, error),
      );
      return undefined;
    }
  }

  // 🌎 Public Methods

  /**
   * Runs every configured graph export. Every pass is attempted, since the graph types are independent.
   */
  async exportGraphs(context: GraphRunContext): Promise<MapRunResult> {
    const { enabledGraphTypes } = context;
    const nxOutcome = enabledGraphTypes.has(NX_PROJECTS_GRAPH_TYPE)
      ? this.exportNxGraphs(context)
      : EMPTY_GRAPH_TYPE_PASS_OUTCOME;
    const nestjsOutcome = enabledGraphTypes.has(NESTJS_MODULES_GRAPH_TYPE)
      ? await this.exportNestjsGraphs(context)
      : EMPTY_GRAPH_TYPE_PASS_OUTCOME;
    const importsOutcome = enabledGraphTypes.has(FILE_IMPORTS_GRAPH_TYPE)
      ? this.exportImportGraphs(context)
      : EMPTY_GRAPH_TYPE_PASS_OUTCOME;
    const pythonImportsOutcome = enabledGraphTypes.has(FILE_IMPORTS_GRAPH_TYPE)
      ? this.exportPythonImportGraphs(context)
      : EMPTY_GRAPH_RUN_OUTCOME;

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

  /**
   * Builds and delivers the file-level import graphs: each project's, then the whole-workspace one.
   */
  exportImportGraphs(context: GraphRunContext): GraphTypePassOutcome {
    const { failures, results } =
      this.projectGraphsService.exportFileImportsProjects(context);
    const workspaceEntry = this.collectWorkspaceOutcome({
      build: () =>
        this.workspaceGraphsService.exportFileImportsWorkspaceGraph(context),
      failures,
      results,
    });

    return { failures, results, workspaceEntry };
  }

  /**
   * Builds and delivers the NestJS module graphs: each project's own graph, and the whole-workspace one.
   */
  async exportNestjsGraphs(
    context: GraphRunContext,
  ): Promise<GraphTypePassOutcome> {
    const { failures, results } =
      await this.projectGraphsService.exportNestjsModulesProjects(context);

    let workspaceEntry: GraphTypePassOutcome["workspaceEntry"];

    try {
      const workspaceOutcome =
        await this.workspaceGraphsService.exportNestjsModulesWorkspaceGraph(
          context,
        );

      workspaceEntry = workspaceOutcome.entry;

      if (workspaceOutcome.result !== undefined) {
        results.push(workspaceOutcome.result);
      }
    } catch (error) {
      failures.push(
        this.collectProjectFailure(WORKSPACE_GRAPH_PROJECT_NAME, error),
      );
    }

    return { failures, results, workspaceEntry };
  }

  /**
   * Builds and delivers every configured Nx graph export — each included
   * project's Neighborhood, from `ProjectGraphsService`, and the
   * whole-workspace Workspace Graph, from `WorkspaceGraphsService`.
   */
  exportNxGraphs(context: GraphRunContext): GraphTypePassOutcome {
    const neighborhoods = this.neighborhoodService.buildNeighborhoods(
      context.graph,
      context.projects,
    );
    const { failures, results } =
      this.projectGraphsService.exportNxProjectsGraphs({
        context,
        neighborhoods,
      });
    const workspaceEntry = this.collectWorkspaceOutcome({
      build: () => this.workspaceGraphsService.exportNxWorkspaceGraph(context),
      failures,
      results,
    });

    return { failures, results, workspaceEntry };
  }

  /**
   * Builds and delivers the Python file-level import graphs. Reports no whole-workspace data: those
   * are already folded into the `fileImports` entry.
   */
  exportPythonImportGraphs(context: GraphRunContext): GraphRunOutcome {
    return this.pythonImportsService.exportGraphs(context);
  }
}
