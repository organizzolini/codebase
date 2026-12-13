import {
  CHECK_NAMES,
  ConfigurationService,
  DEFAULT_JSON_INDENTATION,
  DEFAULT_PREVIEW_COUNT,
  DEFAULT_RUN_HEADING,
} from "@callidescope/configuration";
import {
  MarkdownReportService,
  OutputJsonService,
  ReportFindingsService,
  WriteDestinationsService,
} from "@callidescope/output";
import { AddressService } from "@callidescope/trace";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { ADDRESS_NOT_FOUND_ADVICE } from "../address-lookup/address-lookup.constants";

import {
  buildUnknownCommandMessage,
  readRefusalHeadline,
  REJECTED_COMMAND_LINE,
  UnresolvedEntryPointAddressError,
} from "./callidescope.constants";
import { CallidescopeService } from "./callidescope.service";

import type {
  CallidescopeCommandOptions,
  CallidescopeOutputFormat,
  ProjectLimitsLookup,
  ResolvedCallidescopeConfiguration,
  RunPreparation,
} from "@callidescope/configuration";
import type { CallGraphResult } from "@callidescope/core";
import type { ReportFindingsArguments } from "@callidescope/output";
import type { UnresolvedEntryPointAddress } from "@callidescope/trace";
import type { LogData } from "@codebase/observability";

/**
 * CLI entry point for the call-stack tracing workflow.
 *
 * `isDefault` lets `callidescope --check depth` run without a subcommand name.
 * The named command stays so the Nx targets that spell it out keep working.
 */
@Command({
  description: "Run the callidescope command",
  name: "callidescope",
  options: { isDefault: true },
})
@Injectable()
export class CallidescopeCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly addressService: AddressService,
    private readonly callidescopeService: CallidescopeService,
    private readonly configurationService: ConfigurationService,
    private readonly outputJsonService: OutputJsonService,
    private readonly markdownReportService: MarkdownReportService,
    private readonly reportFindingsService: ReportFindingsService,
    private readonly writeDestinationsService: WriteDestinationsService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(CallidescopeCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Refuses the run when a declared entry-point address resolved to nothing usable. */
  private assertAddressesResolved(
    unresolvedAddresses: readonly UnresolvedEntryPointAddress[],
  ): void {
    if (unresolvedAddresses.length > 0) {
      throw new UnresolvedEntryPointAddressError(
        unresolvedAddresses.map((unresolvedAddress) =>
          this.describeUnresolvedAddress(unresolvedAddress),
        ),
      );
    }
  }

  /**
   * Explains why a declared address failed to resolve, naming its project and field.
   * Candidates are rendered by `AddressService`, as in `depth` and `breadth`.
   */
  private describeUnresolvedAddress(
    unresolvedAddress: UnresolvedEntryPointAddress,
  ): string {
    const label =
      unresolvedAddress.projectName ?? "the workspace configuration";
    const { address, resolution } = unresolvedAddress;

    if (resolution.kind === "not-found") {
      return `${label} declares an entryPoints.addresses entry that resolves to nothing: "${address}". ${ADDRESS_NOT_FOUND_ADVICE}`;
    }

    if (resolution.kind === "invalid") {
      return `${label} declares an invalid entryPoints.addresses entry. ${resolution.reason}`;
    }

    return `${label} declares an entryPoints.addresses entry that matches more than one declaration: "${address}". ${this.addressService.describeCandidates(
      { address, candidates: resolution.candidates },
    )}`;
  }

  /** Logs that the run finished, then weighs the findings and sets the exit code. */
  private finish(args: ReportFindingsArguments): void {
    this.logger.info("🔬 Finished a call-stack trace", undefined, {
      deepStackCount: args.result.deepStacks.length,
      staleReportCount: args.stalePaths.length,
      wideCallableCount: args.result.wideCallables.length,
    });

    this.reportFindingsService.reportFindings(args);
  }

  /** Resolves the format option, then plans the run from the options. */
  private async prepare(options: CallidescopeCommandOptions): Promise<
    RunPreparation & {
      requestedFormat: CallidescopeCommandOptions["format"];
    }
  > {
    const resolvedOptions =
      await this.configurationService.resolveFormatOption(options);
    const preparation =
      await this.configurationService.prepareRun(resolvedOptions);

    // As typed, not as resolved: the start-of-run log says what was asked for.
    return { ...preparation, requestedFormat: resolvedOptions.format };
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
   * Prints the run in the requested format. Markdown unless asked otherwise, since it
   * reads well in a terminal and matches the file destinations.
   */
  private report(args: {
    configuration: ResolvedCallidescopeConfiguration;
    format: CallidescopeOutputFormat;
    projectLimits: ProjectLimitsLookup;
    result: CallGraphResult;
  }): void {
    const { json } = args.configuration.write;

    if (args.format === "json") {
      process.stdout.write(
        this.outputJsonService.buildReport({
          destination: json ?? {
            indentation: DEFAULT_JSON_INDENTATION,
            path: "",
          },
          result: args.result,
        }),
      );

      return;
    }

    process.stdout.write(
      this.markdownReportService.renderRun({
        // Printed rather than spliced, so there is no destination to take a
        // heading or a description from and nothing above it to sit under.
        description: undefined,
        heading: DEFAULT_RUN_HEADING,
        limits: args.projectLimits,
        // The tool's own default rather than a destination's: a printed run
        // lands in a terminal, which is nobody's document to have configured.
        previewCount: DEFAULT_PREVIEW_COUNT,
        rendering: args.format === "mermaid" ? "diagram" : "tree",
        result: args.result,
      }),
    );
  }

  /** Traces the workspace, reports, and sets the exit code. */
  private async traceWorkspace(
    options: CallidescopeCommandOptions,
  ): Promise<void> {
    const { errors, requestedFormat, run } = await this.prepare(options);

    if (run === undefined) {
      // The one headline every refused command line is reported under,
      // whichever of the two gates in the configuration layer refused it.
      this.reject(REJECTED_COMMAND_LINE, { reasons: errors });
      return;
    }

    this.logger.debug("🔬 Starting a call-stack trace", undefined, {
      format: requestedFormat,
      workspaceRoot: run.workspaceRoot,
    });

    const {
      authoredLimits,
      configuration,
      configurationPath,
      format,
      limitOverrides,
      mode,
      workspaceRoot,
    } = run;

    const outcome = await this.callidescopeService.trace({
      authoredLimits,
      configuration,
      configurationPath,
      // Read off the configuration rather than the options: the flag and the
      // configured list were already merged by the one resolver that does
      // that, so choosing between them again here is how they came to
      // disagree.
      directories: configuration.directories,
      // Carried past the resolved configuration: a limit is enforced per
      // project, so an override left in the workspace's copy alone would be a
      // flag no gate ever reads.
      limitOverrides,
      workspaceRoot,
    });

    // Checked before anything is printed or written, like every other refusal.
    this.assertAddressesResolved(outcome.unresolvedAddresses);

    this.report({
      configuration,
      format,
      projectLimits: outcome.projectLimits,
      result: outcome.result,
    });

    // Reports are produced before either finding is weighed, so a run that
    // writes and gates leaves its reports behind even when the gate trips.
    const stalePaths = this.configurationService.touchesFiles(mode)
      ? this.writeDestinationsService.syncDestinations({
          check: mode.checksReports,
          configuration,
          projectLimits: outcome.projectLimits,
          result: outcome.result,
          startingProjectRoots: outcome.startingProjectRoots,
          writeByProject: outcome.writeByProject,
        })
      : [];

    this.finish({ mode, result: outcome.result, stalePaths });
  }

  // 🌎 Public Methods

  /**
   * Parses the set of checks that fail the run. A `--check` with no value is refused later.
   */
  @Option({
    description: `Fail on a comma-separated set drawn from ${CHECK_NAMES.map((name) => `"${name}"`).join(" and ")}`,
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
    flags: "-d, --directories [directories]",
  })
  public parseDirectories(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses `--entry-point-addresses`, overriding `entryPoints.addresses`. */
  @Option({
    description: "Comma-separated callable addresses to root stacks at",
    flags: "--entry-point-addresses [entryPointAddresses]",
  })
  public parseEntryPointAddresses(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses `--entry-point-decorators`, overriding `entryPoints.decorators`. */
  @Option({
    description: "Comma-separated decorators whose methods a framework invokes",
    flags: "--entry-point-decorators [entryPointDecorators]",
  })
  public parseEntryPointDecorators(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses `--exclude`, overriding `exclude`. */
  @Option({
    description: "Comma-separated globs to leave untraced",
    flags: "--exclude [exclude]",
  })
  public parseExclude(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /** Parses `--exclude-callees`, overriding `excludeCallees`. */
  @Option({
    description: "Comma-separated display-name globs to drop calls landing on",
    flags: "--exclude-callees [excludeCallees]",
  })
  public parseExcludeCallees(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
  }

  /**
   * Parses `--format`, which decides what the run prints. Carried through as written, so the resolver refuses unknown values.
   */
  @Option({
    description: "What to print: markdown, mermaid, or json",
    flags: "-f, --format [format]",
  })
  public parseFormat(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /**
   * Parses `--include-exported-functions`, carried through as written like `--format`.
   */
  @Option({
    description: 'Treat every src/index.ts export as a root: "true" or "false"',
    flags: "--include-exported-functions [includeExportedFunctions]",
  })
  public parseIncludeExportedFunctions(
    value: string | undefined,
  ): string | undefined {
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
    flags: "--json [json]",
  })
  public parseJson(value: string | undefined): string | undefined {
    return this.configurationService.parseOptionalOption(value);
  }

  /** Parses `--markdown`. */
  @Option({
    description:
      "Where the markdown block goes when --write or --check reports asks for it",
    flags: "-m, --markdown [markdown]",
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
    flags: "--mermaid [mermaid]",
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
   * Traces the workspace and reports. A positional argument is refused, since a
   * mistyped subcommand would otherwise trace everything.
   */
  public async run(
    passedParameters: string[],
    options: CallidescopeCommandOptions,
  ): Promise<void> {
    const [unexpected] = passedParameters;

    if (unexpected !== undefined) {
      this.reject(REJECTED_COMMAND_LINE, {
        reason: buildUnknownCommandMessage(unexpected),
      });
      return;
    }

    try {
      await this.traceWorkspace(options);
    } catch (error) {
      const headline = readRefusalHeadline(error);

      if (headline === undefined || !(error instanceof Error)) {
        throw error;
      }

      this.reject(headline, { reason: error.message });
    }
  }
}
