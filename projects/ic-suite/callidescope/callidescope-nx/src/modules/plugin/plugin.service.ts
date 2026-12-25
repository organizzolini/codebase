import { existsSync } from "node:fs";
import path from "node:path";

import {
  CallidescopeService,
  FileFilterService,
  RunService,
} from "@callidescope/core";
import {
  ConfigurationService,
  DEFAULT_PREVIEW_COUNT,
} from "@callidescope/input";
import { MarkdownReportService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { WORKSPACE_PROJECT_ROOT } from "../options/options.constants";
import { OptionsService } from "../options/options.service";
import { ProjectsService } from "../projects/projects.service";

import { ReportOutputsService } from "./modules/report-outputs/report-outputs.service";
import { TargetsService } from "./modules/targets/targets.service";
import { VerdictService } from "./modules/verdict/verdict.service";
import {
  ProjectConfigurationPathMismatchError,
  ProjectTsconfigPathMismatchError,
} from "./plugin.constants";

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
  FileFilter,
  MeasureArguments,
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

  /**
   * Builds the predicate for projects the workspace configuration excludes from every trace.
   * A configuration that cannot load excludes nothing.
   */
  private buildExclusionFilter(args: {
    configuration: ResolvedCallidescopeConfiguration | undefined;
    pluginOptions: CallidescopePluginOptions;
    workspaceRoot: string;
  }): FileFilter {
    const { configuration, pluginOptions } = args;

    if (configuration === undefined) {
      return { isExcluded: (): boolean => false };
    }

    // The registration's path keys the cache and the configuration's path
    // drives the trace, so two values for one fact would judge a project by
    // one file and cache it by another.
    if (
      configuration.projectConfigurationPath !==
      pluginOptions.projectConfigurationPath
    ) {
      throw new ProjectConfigurationPathMismatchError({
        configurationPath: pluginOptions.configurationPath,
        declared: configuration.projectConfigurationPath,
        registered: pluginOptions.projectConfigurationPath,
      });
    }

    // The same fact in two places, for the same reason: this registration
    // decides which projects hold a program, the configuration decides which
    // are traced.
    if (
      configuration.projectTsconfigPath !== pluginOptions.projectTsconfigPath
    ) {
      throw new ProjectTsconfigPathMismatchError({
        configurationPath: pluginOptions.configurationPath,
        declared: configuration.projectTsconfigPath,
        registered: pluginOptions.projectTsconfigPath,
      });
    }

    return this.fileFilterService.buildFileFilter({
      exclude: configuration.exclude,
      excludeFrom: configuration.excludeFrom,
      workspaceRoot: args.workspaceRoot,
    });
  }

  /** The deepest project holding the workspace configuration, which stands for the workspace. */
  private findWorkspaceProject(args: {
    configurationPath: string;
    projectRoots: readonly string[];
  }): string | undefined {
    return args.projectRoots
      .filter(
        (root) =>
          root === WORKSPACE_PROJECT_ROOT ||
          args.configurationPath.startsWith(`${root}/`),
      )
      .toSorted((first, second) => second.length - first.length)[0];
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

  /** Each project this plugin has a target for, and what it may be asked of. */
  private readProjects(args: {
    fileFilter: FileFilter;
    pluginOptions: CallidescopePluginOptions;
    projectConfigurationFiles: readonly string[];
    workspaceRoot: string;
  }): InferredProject[] {
    const { projectTsconfigPath } = args.pluginOptions;
    const roots = args.projectConfigurationFiles.map((file) =>
      path.dirname(file),
    );
    const workspaceProject = this.findWorkspaceProject({
      configurationPath: args.pluginOptions.configurationPath,
      projectRoots: roots,
    });

    return roots.flatMap((root) => {
      const isWorkspace = root === workspaceProject;
      // The workspace root's own program is every other project's files.
      const holdsProgram =
        root !== WORKSPACE_PROJECT_ROOT &&
        this.holdsProgram({
          projectRoot: root,
          projectTsconfigPath,
          workspaceRoot: args.workspaceRoot,
        });
      const isCovered =
        holdsProgram &&
        !this.isExcludedProject({
          fileFilter: args.fileFilter,
          projectRoot: root,
          projectTsconfigPath,
        });

      return holdsProgram || isWorkspace
        ? [{ holdsProgram, isCovered, isWorkspace, root }]
        : [];
    });
  }

  /**
   * Turns one traced outcome into a check's result, printing the verdict's findings or its
   * reason. A check fails unread projects.
   */
  private renderVerdict(args: {
    judgedProjectNames: readonly string[];
    outcome: CallidescopeMeasurement;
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
   * Infers this plugin's targets onto every project holding a tsconfig at `projectTsconfigPath`, and onto the
   * one holding the workspace configuration, which measures and compares the whole workspace.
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
    const fileFilter = this.buildExclusionFilter({
      configuration,
      pluginOptions,
      workspaceRoot,
    });
    const projects = this.readProjects({
      fileFilter,
      pluginOptions,
      projectConfigurationFiles: args.projectConfigurationFiles,
      workspaceRoot,
    });
    const reports = await this.reportOutputsService.collectReports({
      configuration,
      projectConfigurationPath: pluginOptions.projectConfigurationPath,
      projects,
      workspaceRoot,
    });
    const workspaceGlobs = [
      "*.cts",
      "*.mts",
      "*.ts",
      "*.tsx",
      ...(configuration?.excludeFrom ?? []),
    ];
    return new Map(
      projects.map((project) => [
        project.root,
        {
          ...(project.holdsProgram
            ? this.targetsService.buildLookupTargets(pluginOptions)
            : {}),
          ...(project.isCovered || project.isWorkspace
            ? this.targetsService.buildCallStackTargets({
                pluginOptions,
                project,
                reports: project.isWorkspace
                  ? reports.workspace
                  : (reports.byRoot.get(project.root) ?? []),
                workspaceGlobs,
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
      directories: [...new Set(args.tasks.flatMap((task) => task.directories))],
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
