import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { CommandLocatorService, ExecutionService } from "@codebase/processes";

import { ReporterService } from "../../../reporter/reporter.service";

/**
 * Installs a Homebrew formula when its command is missing, and says when an
 * installed one has an upgrade waiting.
 */
@Injectable()
export class SoftwareBrewService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly locator: CommandLocatorService,
    private readonly reporter: ReporterService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwareBrewService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /**
   * Installs `formula` through Homebrew unless `name` is already a command.
   */
  public installOrCheck(name: string, formula: string = name): void {
    this.reporter.print(`🔍 Checking for ${name} installation...`);

    if (this.locator.locate(name) === undefined) {
      this.reporter.print(`📦 ${name} not found. Installing via Homebrew...`);
      this.execution.executeOrThrow(["brew", "install", formula], {
        output: "inherit",
      });
      this.reporter.print(`✅ ${name} installed via Homebrew`);

      return;
    }

    this.reporter.print(`👍 ${name} is already installed`);

    if (this.listOutdated().includes(name)) {
      this.reporter.print(
        `🔄 ${name} is outdated. To update, run: brew upgrade ${formula}`,
      );
    }
  }

  /** Lists the Homebrew formulae with an upgrade available. */
  public listOutdated(): string {
    return this.execution.execute(["brew", "outdated"]).stdout;
  }
}
