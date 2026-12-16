import { existsSync } from "node:fs";
import path from "node:path";

import {
  CallidescopeService,
  FileFilterService,
  RunService,
} from "@callidescope/core";
import {
  ConfigurationService,
  DEFAULT_OUTPUT_FORMAT,
  DEFAULT_PREVIEW_COUNT,
} from "@callidescope/input";
import { MarkdownReportService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  CALLIDESCOPE_NX_PLUGIN_NAME,
  WORKSPACE_PROJECT_ROOT,
} from "../options/options.constants";
import { OptionsService } from "../options/options.service";
import { ProjectsService } from "../projects/projects.service";
import { VerdictService } from "../verdict/verdict.service";

import {
  ProjectConfigurationPathMismatchError,
  ProjectTsconfigPathMismatchError,
} from "./plugin.constants";

import type { CallidescopePluginOptions } from "../options/options.types";
import type {
  InferredTargets,
  InferTargetsArguments,
  ResolvedTraceScope,
  ResolveTraceScopeArguments,
  RunGateArguments,
  RunGateBatchArguments,
  RunTraceArguments,
  RunTraceResult,
} from "./plugin.types";
import type {
  FileFilter,
  RunRejection,
  TraceArguments,
  TraceOutcome,
} from "@callidescope/core";
import type { ResolvedCallidescopeConfiguration } from "@callidescope/input";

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
    private readonly configurationService: ConfigurationService,
    private readonly fileFilterService: FileFilterService,
    private readonly markdownReportService: MarkdownReportService,
    private readonly optionsService: OptionsService,
    private readonly projectsService: ProjectsService,
    private readonly runService: RunService,
    private readonly verdictService: VerdictService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(PluginService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Builds the predicate for projects the workspace configuration excludes from every trace.
   * A configuration that cannot load excludes nothing.
   */
  private async buildExclusionFilter(args: {
    configurationPath: string;
    projectConfigurationPath: string;
    projectTsconfigPath: string;
    workspaceRoot: string;
  }): Promise<FileFilter> {
    const configuration = await this.loadWorkspaceConfiguration(
      path.resolve(args.workspaceRoot, args.configurationPath),
    );

    if (configuration === undefined) {
      return { isExcluded: (): boolean => false };
    }

    // The registration's path keys the cache and the configuration's path
    // drives the trace, so two values for one fact would judge a project by
    // one file and cache it by another.
    if (
      configuration.projectConfigurationPath !== args.projectConfigurationPath
    ) {
      throw new ProjectConfigurationPathMismatchError({
        configurationPath: args.configurationPath,
        declared: configuration.projectConfigurationPath,
        registered: args.projectConfigurationPath,
      });
    }

    // The same fact in two places, for the same reason: this registration
    // decides which projects hold a program, the configuration decides which
    // are traced.
    if (configuration.projectTsconfigPath !== args.projectTsconfigPath) {
      throw new ProjectTsconfigPathMismatchError({
        configurationPath: args.configurationPath,
        declared: configuration.projectTsconfigPath,
        registered: args.projectTsconfigPath,
      });
    }

    return this.fileFilterService.buildFileFilter({
      exclude: configuration.exclude,
      excludeFrom: configuration.excludeFrom,
      workspaceRoot: args.workspaceRoot,
    });
  }

  /**
   * Builds one project's targets, with the gate only when the project is not excluded. An
   * excluded gate would pass without reading anything.
   */
  private buildInferredTargets(args: {
    isExcluded: boolean;
    pluginOptions: CallidescopePluginOptions;
  }): InferredTargets {
    const { pluginOptions } = args;
    // The configured limits decide whether a run passes, so a cache hit taken
    // across an edit to them would report the old verdict. A dependency's
    // sources join them through `^${sourceInput}`, because the trace follows the Nx
    // graph into them even though the verdict does not.
    const inputs = [
      pluginOptions.sourceInput,
      `^${pluginOptions.sourceInput}`,
      `{workspaceRoot}/${pluginOptions.configurationPath}`,
    ];
    // Per project rather than workspace-wide, so one project's edit to its
    // limits never invalidates another's gate.
    const projectConfigurationInput = `{projectRoot}/${pluginOptions.projectConfigurationPath}`;
    // Every executor requires the path, so it is written onto each target
    // rather than left for a run to look up: there is nowhere else it could
    // come from, since nothing searches for it.
    const options = { configuration: pluginOptions.configurationPath };
    const targets: InferredTargets = {
      [pluginOptions.breadthTargetName]: {
        cache: true,
        executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:breadth`,
        inputs,
        options,
      },
      [pluginOptions.depthTargetName]: {
        cache: true,
        executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:depth`,
        inputs,
        options,
      },
      [pluginOptions.traceTargetName]: {
        cache: true,
        executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:trace`,
        inputs,
        options,
      },
    };

    if (args.isExcluded) {
      return targets;
    }

    return {
      ...targets,
      [pluginOptions.gateTargetName]: {
        cache: true,
        executor: `${CALLIDESCOPE_NX_PLUGIN_NAME}:gate`,
        inputs: [...inputs, projectConfigurationInput],
        options,
      },
    };
  }

  /**
   * Answers a task whose configuration was refused with the reasons in place of a
   * report, failing it, so the executor prints them rather than a stack.
   */
  private describeRefusedPlan(rejection: RunRejection): RunTraceResult {
    return { ok: false, report: rejection.reasons.join(" ") };
  }

  /** Whether a project's directory holds a TypeScript program to trace. */
  private holdsProgram(args: {
    projectRoot: string;
    projectTsconfigPath: string;
    workspaceRoot: string;
  }): boolean {
    return existsSync(
      path.join(args.workspaceRoot, args.projectRoot, args.projectTsconfigPath),
    );
  }

  /**
   * Whether the workspace configuration excludes this project, judged by its tsconfig
   * path in POSIX form.
   */
  private isExcludedProject(args: {
    fileFilter: FileFilter;
    projectRoot: string;
    projectTsconfigPath: string;
  }): boolean {
    return args.fileFilter.isExcluded(
      path.posix.join(args.projectRoot, args.projectTsconfigPath),
    );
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
   * Turns one traced outcome into the gate's result, printing the verdict's findings or its
   * reason. A gate alone fails unread projects.
   */
  private renderGateVerdict(args: {
    judgedProjectNames: readonly string[];
    outcome: TraceOutcome;
  }): RunTraceResult {
    const verdict = this.verdictService.judge({
      judgedProjectNames: args.judgedProjectNames,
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
   * Traces a workspace, writing the same two log lines `callidescope` does, so a gate and a
   * command line read alike.
   */
  private async traceWorkspace(args: TraceArguments): Promise<TraceOutcome> {
    this.logger.info("🔬 Tracing a workspace", undefined, {
      workspaceRoot: args.workspaceRoot,
    });

    const outcome = await this.callidescopeService.trace(args);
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
   * Infers this plugin's targets onto every project holding a tsconfig at `projectTsconfigPath`, skipping the
   * workspace root and projects without a program.
   */
  public async inferTargets(
    args: InferTargetsArguments,
  ): Promise<Map<string, InferredTargets>> {
    const pluginOptions = this.optionsService.resolvePluginOptions(
      args.options,
    );
    const fileFilter = await this.buildExclusionFilter({
      configurationPath: pluginOptions.configurationPath,
      projectConfigurationPath: pluginOptions.projectConfigurationPath,
      projectTsconfigPath: pluginOptions.projectTsconfigPath,
      workspaceRoot: args.workspaceRoot,
    });
    const targetsByProjectRoot = new Map<string, InferredTargets>();

    for (const projectConfigurationFile of args.projectConfigurationFiles) {
      const projectRoot = path.dirname(projectConfigurationFile);

      if (
        projectRoot === WORKSPACE_PROJECT_ROOT ||
        !this.holdsProgram({
          projectRoot,
          projectTsconfigPath: pluginOptions.projectTsconfigPath,
          workspaceRoot: args.workspaceRoot,
        })
      ) {
        continue;
      }

      targetsByProjectRoot.set(
        projectRoot,
        this.buildInferredTargets({
          isExcluded: this.isExcludedProject({
            fileFilter,
            projectRoot,
            projectTsconfigPath: pluginOptions.projectTsconfigPath,
          }),
          pluginOptions,
        }),
      );
    }

    return targetsByProjectRoot;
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

    return {
      directories: this.projectsService.resolveDirectories({
        graph,
        projectNames,
      }).directories,
      knownNames: selected.knownNames,
      knownTags: selected.knownTags,
      projectNames,
      selectedDirectories: this.projectsService.resolveDirectories({
        graph,
        projectNames: selected.projectNames,
      }).directories,
      unknownNames: selected.unknownNames,
      unmatchedTags: selected.unmatchedTags,
    };
  }

  /**
   * Traces the resolved directories and judges the findings against each in-scope project's
   * declared limits.
   */
  public async runGate(args: RunGateArguments): Promise<RunTraceResult> {
    const planned = await this.runService.plan({
      configurationPath: args.configurationPath,
      directories: args.directories,
      workspaceRoot: args.workspaceRoot,
    });

    if (planned.failed) {
      return this.describeRefusedPlan(planned.rejection);
    }

    const outcome = await this.traceWorkspace(planned.trace);

    return this.renderGateVerdict({
      judgedProjectNames: args.judgedProjectNames,
      outcome,
    });
  }

  /**
   * Gates every task of a batch from one trace of their combined scope, judging each task by
   * the projects it owns.
   */
  public async runGateBatch(
    args: RunGateBatchArguments,
  ): Promise<Record<string, RunTraceResult>> {
    if (args.tasks.length === 0) {
      return {};
    }

    const planned = await this.runService.plan({
      configurationPath: args.configurationPath,
      directories: [...new Set(args.tasks.flatMap((task) => task.directories))],
      workspaceRoot: args.workspaceRoot,
    });

    if (planned.failed) {
      const refused = this.describeRefusedPlan(planned.rejection);

      return Object.fromEntries(args.tasks.map((task) => [task.id, refused]));
    }

    const outcome = await this.traceWorkspace(planned.trace);

    return Object.fromEntries(
      args.tasks.map((task) => [
        task.id,
        this.renderGateVerdict({
          judgedProjectNames: task.judgedProjectNames,
          outcome,
        }),
      ]),
    );
  }

  /**
   * Traces the resolved directories and renders the report, judged by the gate's predicate.
   * Unread projects print but do not fail.
   */
  public async runTrace(args: RunTraceArguments): Promise<RunTraceResult> {
    // Presentation rather than declared: the console format is a
    // per-invocation choice this executor's own flag makes, never something
    // a configuration file writes down.
    const format = args.format ?? DEFAULT_OUTPUT_FORMAT;

    const planned = await this.runService.plan({
      configurationPath: args.configurationPath,
      directories: args.directories,
      workspaceRoot: args.workspaceRoot,
    });

    if (planned.failed) {
      return this.describeRefusedPlan(planned.rejection);
    }

    const outcome = await this.traceWorkspace(planned.trace);
    const verdict = this.verdictService.judge({
      judgedProjectNames: args.judgedProjectNames,
      projectLimits: outcome.projectLimits,
      result: outcome.result,
    });
    const report = this.runService.renderMarkdown({
      format,
      projectLimits: outcome.projectLimits,
      result: outcome.result,
    });
    const explanation = this.verdictService.explain(verdict);

    return {
      ok: verdict.ok,
      report: explanation === undefined ? report : `${report}\n${explanation}`,
    };
  }
}
