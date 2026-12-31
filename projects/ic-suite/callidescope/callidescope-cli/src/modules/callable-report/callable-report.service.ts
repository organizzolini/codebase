import { AddressLookupService } from "@callidescope/core";
import { ConfigurationService } from "@callidescope/input";
import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  readRefusalHeadline,
  readRejectionHeadline,
  REJECTED_ADDRESS,
} from "../measure/measure.constants";

import type {
  CallableReportArguments,
  CallableReportCommand,
} from "./callable-report.types";
import type { LocatedWorkspace } from "@callidescope/core";
import type { AddressCommandOptions } from "@callidescope/input";
import type { LogData } from "@codebase/observability";

/**
 * Prints the report the `breadth` and `depth` commands ask for about addressed callables.
 */
@Injectable()
export class CallableReportService {
  // 🏗 Dependency Injection

  constructor(
    private readonly addressLookupService: AddressLookupService,
    private readonly configurationService: ConfigurationService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(CallableReportService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Logs one refusal under its headline and fails the run.
   * Shows a message, not a stack trace, since the cause is user input.
   */
  private reject(headline: string, data: LogData): void {
    this.logger.error(headline, undefined, data);
    process.exitCode = 1;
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

  /**
   * Reads `--addresses`, prompting with the traced callables when the flag is absent.
   * Refuses rather than prompting when stdin is not a terminal.
   */
  private async resolveAddresses(args: {
    command: CallableReportCommand;
    options: AddressCommandOptions;
    workspace: LocatedWorkspace;
  }): Promise<readonly string[]> {
    const addresses = args.options.addresses ?? [];

    if (addresses.length > 0) {
      return addresses;
    }

    return this.configurationService.promptForAutocompleteMultiselect({
      message: "Which callables? (file#qualified-name)",
      subject: `At least one callable address, as in "${args.command} --addresses src/foo.service.ts#FooService.bar"`,
      suggestions: this.addressLookupService.listAddresses(args.workspace),
    });
  }

  // 🌎 Public Methods

  /**
   * Prints one command's report. Catches refusals caused by user-written
   * files or command lines; anything else propagates.
   */
  public async print(args: CallableReportArguments): Promise<void> {
    const { command } = args;

    try {
      const options = await this.configurationService.resolveFormatOption(
        args.options,
      );
      // Traced before the addresses are read, not after: the trace is what the
      // prompt completes against, and it is the same trace the lookup needs, so
      // asking first would either offer nothing or cost a second one.
      const located = await this.addressLookupService.locate(
        options,
        process.cwd(),
      );

      if (located.failed) {
        this.reject(readRejectionHeadline(located.rejection), {
          reason: located.rejection.reasons.join(" "),
        });
        return;
      }

      const { workspace } = located;
      const addresses = await this.resolveAddresses({
        command,
        options,
        workspace,
      });
      const rendered =
        command === "breadth"
          ? this.addressLookupService.renderBreadth({ addresses, workspace })
          : this.addressLookupService.renderDepth({ addresses, workspace });

      if (rendered.failed) {
        this.reject(REJECTED_ADDRESS, { problems: rendered.rejection.reasons });
        return;
      }

      process.stdout.write(rendered.report);
    } catch (error) {
      this.reportRefusal(error);
    }
  }
}
