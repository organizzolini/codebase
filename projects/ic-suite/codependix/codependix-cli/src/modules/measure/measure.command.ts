import { RunService } from "@codependix/core";
import { ConfigurationService } from "@codependix/input";
import { CHECK_NAMES } from "@codependix/interface";
import {
  FORMAT_MARKDOWN,
  FORMAT_NAMES,
  ReportingService,
} from "@codependix/output";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import type { MeasureRun } from "@codependix/core";
import type { MeasureCommandOptions } from "@codependix/interface";

/**
 * CLI entry point for the codependix dependency graph workflow.
 *
 * `--write` publishes every configured export. `--check` fails on `boundaries`
 * (broken rules, the default) and `reports` (stale destinations). Staleness moves
 * with the workspace, so it gates apart from breakage.
 */
@Command({
  description:
    "Measure the dependency graphs, checking the boundaries unless --write",
  name: "measure",
})
@Injectable()
export class MeasureCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly configurationService: ConfigurationService,
    private readonly logger: LoggerService,
    private readonly reportingService: ReportingService,
    private readonly runService: RunService,
  ) {
    super();
    this.logger.setContext(MeasureCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Logs what a run found, in the order it found it, and fails the run when a pass did. Both
   * passes are weighed independently, so one failure never hides the other's.
   */
  private report(run: MeasureRun, options: MeasureCommandOptions): void {
    if (run.rejection !== undefined) {
      this.reportingService.reportRejection(run.rejection);
      return;
    }

    if (run.unmatched !== undefined) {
      this.reportingService.reportUnmatchedSelection(run.unmatched);
    }

    if (run.exportRun !== undefined) {
      this.reportingService.reportEmptySelection(
        run.exportRun.outcome.results.length +
          run.exportRun.outcome.failures.length,
        options,
      );
    }

    if (run.failure !== undefined) {
      this.reportingService.reportFailure(run.failure.error);
      return;
    }

    if (
      !this.reportingService.reportPassOutcomes({
        boundaryOutcome: run.boundaryOutcome,
        exportRun: run.exportRun,
        selectedProjects: run.selectedProjects,
      })
    ) {
      process.exitCode = 1;
      return;
    }

    this.reportingService.reportSuccess({
      boundaryOutcome: run.boundaryOutcome,
      exportOutcome: run.exportRun?.outcome,
    });
  }

  // 🌎 Public Methods

  /**
   * Parses the findings the run fails on. Runs only when `--check` has a value; a bare `--check` is refused later.
   */
  @Option({
    description: `Fail on a comma-separated set drawn from ${CHECK_NAMES.map((name) => `"${name}"`).join(" and ")} (boundaries when omitted; nothing when --write stands alone)`,
    flags: "--check [check]",
  })
  public parseCheck(value: string): string {
    return value;
  }

  /** Parses the required configuration path from command-line input. */
  @Option({
    description: "Path to the codependix configuration file (required)",
    flags: "--config <config>",
    required: true,
  })
  public parseConfig(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Builds `--projects`/`--tags` graphs over the named projects' dependency
   * closure — the default, so this exists only for symmetry with
   * `--no-dependencies`.
   */
  @Option({
    description:
      "Build --check boundaries over the dependencies of the projects --projects or --tags named, reporting their findings as notes (default). No effect without --projects or --tags",
    flags: "--dependencies",
  })
  public parseDependencies(): true {
    return true;
  }

  /** Parses the directory whose Nx workspace this run reads. */
  @Option({
    description: "Directory whose Nx workspace this run reads",
    flags: "-d, --directory [directory]",
  })
  public parseDirectory(value: string | undefined): string {
    return this.configurationService.parsePathOption(value);
  }

  /**
   * Parses `--exclude`, overriding the configured `exclude`. Refused later when the configuration never declared `exclude`.
   */
  @Option({
    description:
      "Comma-separated globs overriding the configured exclude. Refused when exclude was never configured",
    flags: "--exclude [exclude]",
  })
  public parseExclude(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Enables the `fileImports` graph type for this run. */
  @Option({
    description: "Build, check, and write the fileImports graph type",
    flags: "--file-imports",
  })
  public parseFileImports(): true {
    return true;
  }

  /**
   * Parses what `--format` prints to standard output. Validated later by `CombinedOutputService.resolveFormat`.
   */
  @Option({
    description: `What to print to standard output, one of ${FORMAT_NAMES.join(" and ")} (default: ${FORMAT_MARKDOWN}). A graph type prints only when this run also configured a workspace destination for it, even if its own toggle flag enabled it. A --check boundaries run adds its findings, under a boundaries key in json and a Boundaries section in markdown`,
    flags: "-f, --format [format]",
  })
  public parseFormat(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Parses `--include`, a comma-separated list of globs overriding the
   * configured `include`. Refused later, alongside `--exclude`, when the
   * configuration never declared `include`.
   */
  @Option({
    description:
      "Comma-separated globs overriding the configured include. Refused when include was never configured",
    flags: "--include [include]",
  })
  public parseInclude(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /**
   * Parses `--json-output`, the path to write every active graph type's
   * combined JSON data to, keyed by graph type name.
   */
  @Option({
    description:
      "Write every active graph type's data, combined into one JSON file at this path, keyed by graph type name. A type appears only when this run also configured a workspace destination for it. A --check boundaries run adds its findings under a boundaries key",
    flags: "--json-output [jsonOutput]",
  })
  public parseJsonOutput(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Parses `--markdown-output`, the path to write every active graph type's
   * combined, anchor-spliced Markdown diagram to.
   */
  @Option({
    description:
      "Write every active graph type's rendered diagram, combined into one Markdown file at this path. A type appears only when this run also configured a workspace destination for it. A --check boundaries run adds its findings as a Boundaries section",
    flags: "--markdown-output [markdownOutput]",
  })
  public parseMarkdownOutput(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Enables the `nestjsModules` graph type for this run. */
  @Option({
    description: "Build, check, and write the nestjsModules graph type",
    flags: "--nestjs-modules",
  })
  public parseNestjsModules(): true {
    return true;
  }

  /**
   * Builds the `--projects`/`--tags` graphs over the named projects alone. Faster, but a finding
   * they inherit from a dependency is no longer noted.
   */
  @Option({
    description:
      "Build --check boundaries over only the projects --projects or --tags named, not their dependencies. No effect without --projects or --tags",
    flags: "--no-dependencies",
  })
  public parseNoDependencies(): false {
    return false;
  }

  /** Disables the `fileImports` graph type for this run. */
  @Option({
    description: "Skip the fileImports graph type for this run",
    flags: "--no-file-imports",
  })
  public parseNoFileImports(): false {
    return false;
  }

  /** Disables the `nestjsModules` graph type for this run. */
  @Option({
    description: "Skip the nestjsModules graph type for this run",
    flags: "--no-nestjs-modules",
  })
  public parseNoNestjsModules(): false {
    return false;
  }

  /** Disables the `nxProjects` graph type for this run. */
  @Option({
    description: "Skip the nxProjects graph type for this run",
    flags: "--no-nx-projects",
  })
  public parseNoNxProjects(): false {
    return false;
  }

  /** Enables the `nxProjects` graph type for this run. */
  @Option({
    description: "Build, check, and write the nxProjects graph type",
    flags: "--nx-projects",
  })
  public parseNxProjects(): true {
    return true;
  }

  /**
   * Parses the projects a run selects, replacing `include`. Narrows the printed Workspace Graph and boundary gate.
   */
  @Option({
    description:
      "Comma-separated project names or roots, as globs: only these get per-project graphs, instead of those include selects. The workspace's own files are neither written nor checked; a printed Workspace Graph is narrowed to them, and --check boundaries fails only on findings charged to them",
    flags: "--projects [projects]",
  })
  public parseProjects(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Parses the Nx tags a run exports for, matched exactly against a project's
   * own tags. Selects exactly as `--projects` does.
   */
  @Option({
    description:
      "Comma-separated Nx tags: only the tagged projects get per-project graphs, instead of those include selects. Narrows the run and leaves the workspace's own files alone, as --projects does",
    flags: "--tags [tags]",
  })
  public parseTags(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses the `--write` flag from command-line input. */
  @Option({
    description: "Write every configured export",
    flags: "--write",
  })
  public parseWrite(value: boolean | undefined): boolean {
    return this.configurationService.parseFlagOption(value);
  }

  /** Runs what the command line asked for in the working directory, then logs what it found. */
  async run(
    passedParameters: string[],
    options: MeasureCommandOptions = {},
  ): Promise<void> {
    const [unexpected] = passedParameters;

    // Ignored, `--check boundaries reports` would drop `reports` and pass.
    if (unexpected !== undefined) {
      this.reportingService.reportRejection({
        kind: "command-line",
        reasons: [
          `measure takes no arguments, so ${unexpected} is refused. Name projects with --projects.`,
        ],
      });
      return;
    }

    this.report(
      await this.runService.measureWorkspace(options, process.cwd()),
      options,
    );
  }
}
