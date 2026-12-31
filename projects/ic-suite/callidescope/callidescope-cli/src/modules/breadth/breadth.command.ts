import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { CallableReportService } from "../callable-report/callable-report.service";

import type { AddressCommandOptions } from "@callidescope/input";

/**
 * CLI entry point that prints one callable's direct callers and callees.
 */
@Command({
  description:
    "Print the direct callers and callees of one or more callables, each addressed as <file>#<qualified-name>",
  name: "breadth",
})
@Injectable()
export class BreadthCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly callableReportService: CallableReportService,
    private readonly configurationService: ConfigurationService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(BreadthCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--addresses`, a comma-separated list of callable addresses. */
  @Option({
    description:
      "Comma-separated callable addresses, each <file>#<qualified-name>",
    flags: "-a, --addresses [addresses]",
  })
  public parseAddresses(value: string | undefined): string[] {
    return this.configurationService.parseCommaDelimitedOption(value);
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
   * Parses `--format`, carried through as written: the resolver that knows the formats refuses an unknown one.
   */
  @Option({
    description: "What to print: markdown, mermaid, or json",
    flags: "-f, --format [format]",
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

  /**
   * Prints each callable's direct callers and callees. Catches refusals caused by
   * user-written files or command lines; anything else propagates.
   */
  public async run(
    _passedParameters: string[],
    options: AddressCommandOptions,
  ): Promise<void> {
    await this.callableReportService.print({ command: "breadth", options });
  }
}
