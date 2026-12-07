import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService, LocatorService } from "@codebase/processes";

/**
 * Installs a Homebrew formula when its command is missing, and says when an
 * installed one has an upgrade waiting.
 */
@Injectable()
export class SoftwareBrewService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly locator: LocatorService,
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
    console.info(`🔍 Checking for ${name} installation...`);

    if (this.locator.locate(name) === undefined) {
      console.info(`📦 ${name} not found. Installing via Homebrew...`);
      this.execution.executeOrThrow(["brew", "install", formula], {
        output: "inherit",
      });
      console.info(`✅ ${name} installed via Homebrew`);

      return;
    }

    console.info(`👍 ${name} is already installed`);

    if (this.listOutdated().includes(name)) {
      console.info(
        `🔄 ${name} is outdated. To update, run: brew upgrade ${formula}`,
      );
    }
  }

  /** Lists the Homebrew formulae with an upgrade available. */
  public listOutdated(): string {
    return this.execution.execute(["brew", "outdated"]).stdout;
  }
}
