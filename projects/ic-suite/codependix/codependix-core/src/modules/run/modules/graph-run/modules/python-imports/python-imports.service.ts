import path from "node:path";

import { ConfigurationService } from "@codependix/input";
import {
  DeliveryService,
  MARKDOWN_SECTION_INTRO_LINE,
  MermaidService,
  PYTHON_IMPORTS_MARKDOWN_SUBHEADING,
} from "@codependix/output";
import { Injectable } from "@nestjs/common";

import { PythonService } from "../../../../../python/python.service";
import { GraphReaderService } from "../../../graph-reader/graph-reader.service";
import { FILE_IMPORTS_GRAPH_TYPE } from "../../graph-run.constants";

import type { PythonProject } from "../../../../../python/python.types";
import type { GraphRunContext } from "../../../run-context/run-context.types";
import type { PythonImportGraphExport } from "../../graph-run.types";
import type { ResolvedCodependixGraphOutput } from "@codependix/input";
import type {
  CodependixRunMode,
  GraphRunOutcome,
  MarkdownSectionArguments,
  ProjectRunFailure,
  ProjectRunResult,
  PythonImportGraph,
} from "@codependix/interface";

/**
 * Builds and delivers every configured Python file-level import graph export.
 *
 * Split out of `GraphRunService` to keep that file under the per-file line limit. The pass follows
 * `GraphRunService.exportImportGraphs`, with one collaborator per language rather than one compiler-backed `ts.Program` per project.
 */
@Injectable()
export class PythonImportsService {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly deliveryService: DeliveryService,
    private readonly graphReaderService: GraphReaderService,
    private readonly mermaidService: MermaidService,
    private readonly pythonService: PythonService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds the section heading a missing anchor auto-creates. */
  private buildMarkdownSection(): MarkdownSectionArguments {
    return {
      introLine: MARKDOWN_SECTION_INTRO_LINE,
      subheading: PYTHON_IMPORTS_MARKDOWN_SUBHEADING,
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

  /** Builds, renders, and delivers one project's Python import graph. */
  private exportProject(args: {
    graph: PythonImportGraph;
    mode: CodependixRunMode;
    project: PythonProject;
    resolvedOutput: ResolvedCodependixGraphOutput;
  }): ProjectRunResult {
    const { mode, project, resolvedOutput } = args;

    const jsonExport: PythonImportGraphExport = args.graph;

    return this.deliveryService.deliverGraphOutput({
      jsonContent:
        resolvedOutput.json === undefined
          ? undefined
          : this.deliveryService.renderJson(jsonExport),
      markdownContent:
        resolvedOutput.markdown === undefined
          ? undefined
          : this.mermaidService.renderPythonImportGraph(args.graph),
      markdownSection: this.buildMarkdownSection(),
      mode,
      project,
      resolvedOutput,
    });
  }

  /**
   * Resolves one project's export target, matching `include`/`exclude` against its root and tags.
   */
  private resolveProjectOutput(args: {
    context: GraphRunContext;
    project: { absoluteRoot: string; name: string };
  }): ResolvedCodependixGraphOutput {
    const { context, project } = args;

    return this.configurationService.resolveForProject({
      configuration: context.configuration,
      graphType: FILE_IMPORTS_GRAPH_TYPE,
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

  /**
   * Builds and delivers the Python file-level import graphs. Only `language:python` projects
   * participate; a project that raises is recorded as a failure, not an abort.
   */
  exportGraphs(context: GraphRunContext): GraphRunOutcome {
    const pythonProjects = this.pythonService.discoverProjects(
      context.projects,
    );
    const results: GraphRunOutcome["results"] = [];
    const failures: ProjectRunFailure[] = [];

    for (const project of pythonProjects) {
      const resolvedOutput = this.resolveProjectOutput({ context, project });

      if (resolvedOutput.target === "none") {
        continue;
      }

      try {
        const graph = this.graphReaderService.readPythonGraph(
          context.builtGraphs,
          project,
        );

        results.push(
          this.exportProject({
            graph,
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
}
