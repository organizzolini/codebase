import path from "node:path";

import { CallidescopeService, RunService } from "@callidescope/core";
import {
  ConfigurationService,
  DEFAULT_PREVIEW_COUNT,
} from "@callidescope/input";
import { MarkdownReportService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ConfigurationInputsService } from "@codebase/processes";

import { WORKSPACE_PROJECT_ROOT } from "../options/options.constants";
import { OptionsService } from "../options/options.service";
import { ProjectsService } from "../projects/projects.service";

import { InferredProjectsService } from "./modules/inferred-projects/inferred-projects.service";
import { ReportOutputsService } from "./modules/report-outputs/report-outputs.service";
import { TargetsService } from "./modules/targets/targets.service";
import { VerdictService } from "./modules/verdict/verdict.service";

import type { CallidescopePluginOptions } from "../options/options.types";
import type {
  InferredProject,
  InferredTargets,
  InferTargetsArguments,
  ResolvedTraceScope,
  ResolveTraceScopeArguments,
  RunCheckArguments,
  RunCheckBatchArguments,
  RunTraceResult,
} from "./plugin.types";
import type {
  CallidescopeMeasurement,
  MeasureArguments,
} from "@callidescope/core";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";
import type { ConfigurationInputs } from "@codebase/processes";

/**
 * Everything this plugin does, behind one injectable.
 *
 * Nx calls plugins from module-level functions with no injection of their own,
 * so the bare entry points in `index.ts` and the executor build nothing
 * themselves — they resolve this service and hand it the arguments.
 */
@Injectable()
export class PluginService {
  // 🏗 Dependency Injection

  constructor(
    private readonly callidescopeService: CallidescopeService,
    private readonly configurationInputsService: ConfigurationInputsService,
    private readonly configurationService: ConfigurationService,
    private readonly inferredProjectsService: InferredProjectsService,
    private readonly markdownReportService: MarkdownReportService,
    private readonly optionsService: OptionsService,
    private readonly projectsService: ProjectsService,
    private readonly reportOutputsService: ReportOutputsService,
    private readonly runService: RunService,
    private readonly targetsService: TargetsService,
    private readonly verdictService: VerdictService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(PluginService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** What each project's targets read their limits from, warning when git cannot say what it ignores. */
  private listConfigurationInputs(args: {
    excludeFrom: readonly string[];
    pluginOptions: CallidescopePluginOptions;
    projects: readonly InferredProject[];
    workspaceRoot: string;
  }): ReadonlyMap<InferredProject, ConfigurationInputs> {
    const { pluginOptions, workspaceRoot } = args;
    const shared = [pluginOptions.configurationPath, ...args.excludeFrom];
    const { problem, projects } = this.configurationInputsService.list({
      configurations: new Map(
        args.projects.map((project) => [
          project,
          [
            ...shared,
            path.join(project.root, pluginOptions.projectConfigurationPath),
          ].map((file) => path.resolve(workspaceRoot, file)),
        ]),
      ),
      workspaceRoot,
    });

    if (problem !== undefined) {
      this.logger.warn(
        "🔬 Cached no callidescope target, as git could not say which configurations it ignores",
        undefined,
        { problem },
      );
    }

    return projects;
  }

  /** Loads the workspace configuration, or `undefined` when it cannot be read. */
  private async loadWorkspaceConfiguration(
    configurationPath: string,
  ): Promise<ResolvedCallidescopeConfiguration | undefined> {
    try {
      const { configuration } =
        await this.configurationService.loadConfigurationFile({
          configurationPath,
        });

      return configuration;
    } catch {
      return undefined;
    }
  }

  /**
   * Turns one traced outcome into a check's result, printing the verdict's findings or its
   * reason. A check fails unread projects.
   */
  private renderVerdict(args: {
    judgedProjectNames: readonly string[] | undefined;
    outcome: CallidescopeMeasurement;
  }): RunTraceResult {
    const verdict = this.verdictService.judge({
      judgedProjectNames: args.judgedProjectNames ?? [
        ...args.outcome.startingProjectRoots.keys(),
      ],
      projectLimits: args.outcome.projectLimits,
      result: args.outcome.result,
    });

    return {
      ...((verdict.findings.reactResults ?? []).some(
        (finding) => finding.isUnresolved === true,
      )
        ? { hasUnresolvedRender: true }
        : {}),
      ok: verdict.ok && verdict.unreadProjectNames.length === 0,
      report:
        this.verdictService.explain(verdict) ??
        this.markdownReportService.renderFindings({
          ...verdict.findings,
          // Returned to an executor to print rather than spliced into a
          // document, so no destination's count applies.
          previewCount: DEFAULT_PREVIEW_COUNT,
        }),
    };
  }

  /**
   * Traces a workspace, writing the same two log lines `callidescope` does, so a check and a
   * command line read alike.
   */
  private async traceWorkspace(
    args: MeasureArguments,
  ): Promise<CallidescopeMeasurement> {
    this.logger.info("🔬 Tracing a workspace", undefined, {
      workspaceRoot: args.workspaceRoot,
    });

    const outcome = await this.callidescopeService.measure(args);
    const { summary } = outcome.result;

    // `maximumDepthTraced`, never `maximumDepth`: a scoped run traces its dependency
    // closure, so the deepest stack can belong to a project it was never pointed at.
    this.logger.info("🔬 Finished an analysis", undefined, {
      callableCount: summary.callableCount,
      edgeCount: summary.edgeCount,
      entryPointCount: summary.entryPointCount,
      maximumDepthTraced: summary.maximumDepth,
    });

    return outcome;
  }

  // 🌎 Public Methods

  /**
   * States what a selection asked for that the workspace does not have, naming every typo at once.
   */
  public describeRefusedScope(scope: ResolvedTraceScope): string {
    return [
      scope.unknownNames.length > 0
        ? `Unknown Nx projects: ${scope.unknownNames.join(", ")}. Known: ${scope.knownNames.join(", ")}.`
        : undefined,
      scope.unmatchedTags.length > 0
        ? `Unmatched Nx tags: ${scope.unmatchedTags.join(", ")}. Known: ${scope.knownTags.join(", ")}.`
        : undefined,
    ]
      .filter((reason) => reason !== undefined)
      .join(" ");
  }

  /**
   * Infers targets onto every Nx project holding a `projectTsconfigPath`, and onto the
   * workspace configuration's project.
   */
  public async inferTargets(
    args: InferTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const pluginOptions = this.optionsService.resolvePluginOptions(
      args.options,
    );
    const { configurationPath } = pluginOptions;
    const { workspaceRoot } = args;
    const configuration = await this.loadWorkspaceConfiguration(
      path.resolve(workspaceRoot, configurationPath),
    );
    const projects = this.inferredProjectsService.read({
      configuration,
      pluginOptions,
      projectConfigurationFiles: args.projectConfigurationFiles,
      workspaceRoot,
    });
    const reports = await this.reportOutputsService.collectReports({
      projectConfigurationPath: pluginOptions.projectConfigurationPath,
      projects,
      workspaceRoot,
    });

    const configurationInputs = this.listConfigurationInputs({
      excludeFrom: configuration?.excludeFrom ?? [],
      pluginOptions,
      projects,
      workspaceRoot,
    });

    return new Map(
      [...configurationInputs].map(([project, configurations]) => [
        project.root,
        {
          ...(project.holdsProgram
            ? this.targetsService.buildLookupTargets(
                pluginOptions,
                configurations,
              )
            : {}),
          ...(project.isCovered || project.isWorkspace
            ? this.targetsService.buildCallStackTargets({
                configurations,
                pluginOptions,
                project,
                reports: reports.get(project.root) ?? {},
              })
            : {}),
        },
      ]),
    );
  }

  /**
   * Resolves an executor's `projects`/`tags` selection into directories, widened along the Nx
   * graph unless told not to.
   */
  public async resolveTraceScope(
    args: ResolveTraceScopeArguments,
  ): Promise<ResolvedTraceScope> {
    const graph = await this.projectsService.readProjectGraph();
    const selected = this.projectsService.resolveProjectNames({
      graph,
      projectNames: args.projectNames,
      tags: args.tags,
    });
    const projectNames = args.withDependencies
      ? this.projectsService.resolveDependencyClosure({
          graph,
          projectNames: selected.projectNames,
        })
      : selected.projectNames;

    const selectedDirectories = this.projectsService.toDirectories({
      graph,
      projectNames: selected.projectNames,
    });

    return {
      // No call is followed into the root, so depending on it adds nothing.
      directories: this.projectsService
        .toDirectories({ graph, projectNames })
        .filter(
          (directory) =>
            directory !== WORKSPACE_PROJECT_ROOT ||
            selectedDirectories.includes(directory),
        ),
      knownNames: selected.knownNames,
      knownTags: selected.knownTags,
      projectNames,
      selectedDirectories,
      unknownNames: selected.unknownNames,
      unmatchedTags: selected.unmatchedTags,
    };
  }

  /**
   * Traces the resolved directories and judges the findings against each in-scope project's
   * declared limits.
   */
  public async runCheck(args: RunCheckArguments): Promise<RunTraceResult> {
    const planned = await this.runService.plan({
      configurationPath: args.configurationPath,
      directories: args.directories,
      workspaceRoot: args.workspaceRoot,
    });

    if (planned.failed) {
      return { ok: false, report: planned.rejection.reasons.join(" ") };
    }

    const outcome = await this.traceWorkspace(planned.trace);

    return this.renderVerdict({
      judgedProjectNames: args.judgedProjectNames,
      outcome,
    });
  }

  /**
   * Checks every task of a batch from one trace of their combined scope, judging each task by
   * the projects it owns.
   */
  public async runCheckBatch(
    args: RunCheckBatchArguments,
  ): Promise<Record<string, RunTraceResult>> {
    if (args.tasks.length === 0) {
      return {};
    }

    const planned = await this.runService.plan({
      configurationPath: args.configurationPath,
      // A task naming none reads every project, those of the others included.
      directories: args.tasks.some((task) => task.directories.length === 0)
        ? []
        : [...new Set(args.tasks.flatMap((task) => task.directories))],
      workspaceRoot: args.workspaceRoot,
    });

    if (planned.failed) {
      const refused: RunTraceResult = {
        ok: false,
        report: planned.rejection.reasons.join(" "),
      };

      return Object.fromEntries(args.tasks.map((task) => [task.id, refused]));
    }

    const outcome = await this.traceWorkspace(planned.trace);

    return Object.fromEntries(
      args.tasks.map((task) => [
        task.id,
        this.renderVerdict({
          judgedProjectNames: task.judgedProjectNames,
          outcome,
        }),
      ]),
    );
  }
}
