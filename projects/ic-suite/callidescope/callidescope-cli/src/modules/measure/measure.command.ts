import { CallidescopeService, RunService } from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { CHECK_NAMES } from "@callidescope/interface";
import { ReportFindingsService } from "@callidescope/output";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import {
  buildArgumentMessage,
  NO_DIRECTORIES,
  readRefusalHeadline,
  readRejectionHeadline,
  REJECTED_COMMAND_LINE,
} from "./measure.constants";

import type { RunRejection, TracedRunArguments } from "@callidescope/core";
import type { CallidescopeCommandOptions } from "@callidescope/input";
import type {
  CallGraphResult,
  CallGraphSummary,
} from "@callidescope/interface";
import type { LogData } from "@codebase/observability";

/**
 * CLI entry point for the call-stack tracing workflow.
 */
@Command({
  description:
    "Trace and print the call stacks, checking depth and breadth unless --write",
  name: "measure",
})
@Injectable()
export class MeasureCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly callidescopeService: CallidescopeService,
    private readonly configurationService: ConfigurationService,
    private readonly reportFindingsService: ReportFindingsService,
    private readonly runService: RunService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(MeasureCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Prints the report, then syncs every destination and weighs what the run found. A
   * rejection from rendering stops it before anything prints or is written.
   */
  private deliver(args: TracedRunArguments): void {
    const { outcome, prepared } = args;
    const rendered = this.runService.render(args);

    if (rendered.failed) {
      this.reportRejection(rendered.rejection);
      return;
    }

    process.stdout.write(rendered.report);

    const stalePaths = this.runService.sync(args);

    this.logFinish({ result: outcome.result, stalePaths });
    this.reportFindingsService.reportFindings({
      mode: prepared.mode,
      result: outcome.result,
      stalePaths,
    });
  }

  /**
   * Logs what the analysis found. The depth is named `maximumDepthTraced`, never `maximumDepth`:
   * a scoped run traces its dependency closure, so the number can belong to a project the run
   * was never pointed at, and under the bare name it would read as that project's limit.
   */
  private logAnalysis(summary: CallGraphSummary): void {
    this.logger.info("🔬 Finished an analysis", undefined, {
      callableCount: summary.callableCount,
      edgeCount: summary.edgeCount,
      entryPointCount: summary.entryPointCount,
      maximumDepthTraced: summary.maximumDepth,
    });
  }

  /** Logs how the run ended, before its findings are weighed. */
  private logFinish(args: {
    result: CallGraphResult;
    stalePaths: readonly string[];
  }): void {
    this.logger.info("🔬 Finished a call-stack trace", undefined, {
      deepStackCount: args.result.deepStacks.length,
      staleReportCount: args.stalePaths.length,
      wideCallableCount: args.result.wideCallables.length,
    });
  }

  /** Logs the two lines every run opens with: what it was asked for, and where it traces. */
  private logStart(args: {
    requestedFormat: string | undefined;
    workspaceRoot: string;
  }): void {
    // The format as it was typed rather than as it resolved: this line says
    // what the run was asked for, and an absent flag is part of that.
    this.logger.debug("🔬 Starting a call-stack trace", undefined, {
      format: args.requestedFormat,
      workspaceRoot: args.workspaceRoot,
    });
    this.logger.info("🔬 Tracing a workspace", undefined, {
      workspaceRoot: args.workspaceRoot,
    });
  }

  /**
   * Logs one refusal under its headline and fails the run.
   * Shows a message, not a stack trace, since the cause is user input.
   */
  private reject(headline: string, data: LogData): void {
    this.logger.error(headline, undefined, data);
    process.exitCode = 1;
  }

  /**
   * Refuses an argument, which `measure` has none of, and `--directories` naming none. Says whether it did.
   */
  private rejectCommandLine(
    passedParameters: string[],
    options: CallidescopeCommandOptions,
  ): boolean {
    const [unexpected] = passedParameters;

    // `-d ""` splits to no names, which the run would read as every project.
    const reason =
      unexpected === undefined
        ? options.directories?.length === 0
          ? NO_DIRECTORIES
          : undefined
        : buildArgumentMessage(unexpected);

    if (reason === undefined) {
      return false;
    }

    this.reject(REJECTED_COMMAND_LINE, { reason });
    return true;
  }

  /**
   * Logs a refusal the reader can act on under its headline and fails the run.
   * Anything else is the tool's own fault and keeps its stack.
   */
  private reportRefusal(error: unknown): void {
    const headline = readRefusalHeadline(error);

    if (headline === undefined || !(error instanceof Error)) {
      throw error;
    }

    this.reject(headline, { reason: error.message });
  }

  /** Logs a rejection the run returned under the headline its kind names. */
  private reportRejection(rejection: RunRejection): void {
    this.reject(
      readRejectionHeadline(rejection),
      rejection.kind === "command-line"
        ? { reasons: rejection.reasons }
        : { reason: rejection.reasons.join(" ") },
    );
  }

  // 🌎 Public Methods

  /**
   * Parses the set of checks that fail the run. A `--check` with no value is refused later.
   */
  @Option({
    description: `Fail on a comma-separated set drawn from ${CHECK_NAMES.map((name) => `"${name}"`).join(" and ")} (depth and breadth when omitted; nothing when --write stands alone)`,
    flags: "--check [check]",
  })
  public parseCheck(value: string): string {
    return value;
  }

  /** Parses `--config`, which every command that loads a configuration requires. */
  @Option({
    description:
      "Path to the workspace callidescope configuration file (required)",
    flags: "--config <config>",
    required: true,
  })
  public parseConfig(value: string | undefined): string {
    return this.configurationService.requireConfigurationPath(
      value,
      "--config",
    );
  }

  /** Parses `--directories`, a comma-separated list of project directories. */
  @Option({
    description: "Comma-separated project directories to trace",
    flags: "-d, --directories <directories>",
  })
  public parseDirectories(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses `--entry-point-addresses`, overriding `entryPoints.addresses`. */
  @Option({
    description: "Comma-separated callable addresses to root stacks at",
    flags: "--entry-point-addresses <entryPointAddresses>",
  })
  public parseEntryPointAddresses(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses `--entry-point-decorators`, overriding `entryPoints.decorators`. */
  @Option({
    description: "Comma-separated decorators whose methods a framework invokes",
    flags: "--entry-point-decorators <entryPointDecorators>",
  })
  public parseEntryPointDecorators(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses `--exclude`, overriding `exclude`. */
  @Option({
    description: "Comma-separated globs to leave untraced",
    flags: "--exclude <exclude>",
  })
  public parseExclude(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses `--exclude-callees`, overriding `excludeCallees`. */
  @Option({
    description: "Comma-separated display-name globs to drop calls landing on",
    flags: "--exclude-callees <excludeCallees>",
  })
  public parseExcludeCallees(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /**
   * Parses `--format`, which decides what the run prints. Carried through as written, so the resolver refuses unknown values.
   */
  @Option({
    description: "What to print: markdown, mermaid, or json",
    flags: "-f, --format <format>",
  })
  public parseFormat(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Parses `--include-exports`, carried through as written like `--format`.
   */
  @Option({
    description:
      'Treat every callable a package exports as a root: "true" or "false"',
    flags: "--include-exports [includeExports]",
  })
  public parseIncludeExports(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--include-orphans`, overriding the entry-point rule. */
  @Option({
    description: 'Promote callables nothing calls: "true" or "false"',
    flags: "--include-orphans [includeOrphans]",
  })
  public parseIncludeOrphans(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--include-tests`, overriding the entry-point rule. */
  @Option({
    description: 'Trace test files too: "true" or "false"',
    flags: "--include-tests [includeTests]",
  })
  public parseIncludeTests(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--json`. */
  @Option({
    description:
      "Where the JSON report goes when --write or --check reports asks for it",
    flags: "--json <json>",
  })
  public parseJson(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--markdown`. */
  @Option({
    description:
      "Where the markdown block goes when --write or --check reports asks for it",
    flags: "-m, --markdown <markdown>",
  })
  public parseMarkdown(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Parses `--maximum-callable-breadth`, overriding `limits.maximumCallableBreadth`. Its
   * value is required, so a bare flag is refused by commander.
   */
  @Option({
    description: "Override the configured limits.maximumCallableBreadth",
    flags: "--maximum-callable-breadth <maximumCallableBreadth>",
  })
  public parseMaximumCallableBreadth(
    value: string | undefined,
  ): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--maximum-callable-depth`, overriding `limits.maximumCallableDepth`. */
  @Option({
    description: "Override the configured limits.maximumCallableDepth",
    flags: "--maximum-callable-depth <maximumCallableDepth>",
  })
  public parseMaximumCallableDepth(
    value: string | undefined,
  ): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--maximum-component-breadth`, overriding its configured React limit. */
  @Option({
    description: "Override limits.maximumComponentBreadth",
    flags: "--maximum-component-breadth <maximumComponentBreadth>",
  })
  public parseMaximumComponentBreadth(
    value: string | undefined,
  ): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--maximum-component-depth`, overriding its configured React limit. */
  @Option({
    description: "Override limits.maximumComponentDepth",
    flags: "--maximum-component-depth <maximumComponentDepth>",
  })
  public parseMaximumComponentDepth(
    value: string | undefined,
  ): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--maximum-dom-breadth`, overriding its configured React limit. */
  @Option({
    description: "Override limits.maximumDomBreadth",
    flags: "--maximum-dom-breadth <maximumDomBreadth>",
  })
  public parseMaximumDomBreadth(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--maximum-dom-depth`, overriding its configured React limit. */
  @Option({
    description: "Override limits.maximumDomDepth",
    flags: "--maximum-dom-depth <maximumDomDepth>",
  })
  public parseMaximumDomDepth(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--mermaid`. */
  @Option({
    description:
      "Where the mermaid block goes when --write or --check reports asks for it",
    flags: "--mermaid <mermaid>",
  })
  public parseMermaid(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Parses `--write`, which asks for every configured destination to be rewritten.
   * Presence is the signal: a bare boolean flag arrives as `undefined`.
   */
  @Option({
    description: "Write every configured destination",
    flags: "--write",
  })
  public parseWrite(value: boolean | undefined): boolean {
    return value ?? true;
  }

  /**
   * Traces the workspace, reports, and sets the exit code. An argument is
   * refused rather than ignored.
   *
   * The run is four calls around the host's own logging, so the lines read in the
   * order the run happened. A refusal anywhere in it is logged under its headline.
   */
  public async run(
    passedParameters: string[],
    options: CallidescopeCommandOptions,
  ): Promise<void> {
    if (this.rejectCommandLine(passedParameters, options)) {
      return;
    }

    try {
      const preparation = await this.runService.prepare({
        options,
        workingDirectory: process.cwd(),
      });

      if (preparation.failed) {
        this.reportRejection(preparation.rejection);
        return;
      }

      const { prepared } = preparation;

      this.logStart({
        requestedFormat: prepared.requestedFormat,
        workspaceRoot: prepared.trace.workspaceRoot,
      });

      const outcome = await this.callidescopeService.measure(prepared.trace);

      this.logAnalysis(outcome.result.summary);
      this.deliver({ outcome, prepared });
    } catch (error) {
      this.reportRefusal(error);
    }
  }
}
