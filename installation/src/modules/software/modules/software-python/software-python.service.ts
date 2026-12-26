import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService, LocatorService } from "@codebase/processes";

import { PYTHON_VERSION_CHECK } from "../../software.constants";
import { SoftwareBrewService } from "../software-brew/software-brew.service";

/**
 * Installs uv and Python 3.14 or newer.
 *
 * uv manages the shared virtual environment of the Python workspace and
 * installs Python itself. 3.14 is the floor because the project's code uses
 * `match` statements and `tomllib`.
 */
@Injectable()
export class SoftwarePythonService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly locator: LocatorService,
    private readonly softwareBrewService: SoftwareBrewService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwarePythonService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether `python3` exists and is 3.14 or newer. */
  private hasSupportedPython(): boolean {
    return (
      this.locator.locate("python3") !== undefined &&
      this.execution.execute(["python3", "-c", PYTHON_VERSION_CHECK]).status ===
        0
    );
  }

  /** Installs uv through Homebrew unless it is present. */
  private installUv(): void {
    console.info("🔍 Checking for uv installation...");

    if (this.locator.locate("uv") === undefined) {
      console.info("📦 uv not found. Installing via Homebrew...");
      this.execution.executeOrThrow(["brew", "install", "uv"], {
        output: "inherit",
      });
      console.info(
        `✅ uv installed via Homebrew, version: ${this.readUvVersion()}`,
      );

      return;
    }

    console.info(
      `👍 uv is already installed, version: ${this.readUvVersion()}`,
    );

    if (this.softwareBrewService.listOutdated().split("\n").includes("uv")) {
      console.info("🔄 uv is outdated. To update, run: brew upgrade uv");
    }
  }

  /** Reads `uv --version`, trimmed. */
  private readUvVersion(): string {
    return this.execution.execute(["uv", "--version"]).stdout.trim();
  }

  // 🌎 Public Methods

  /** Installs uv, then Python through it when the system one is too old. */
  public async installPython(): Promise<void> {
    this.installUv();
    await this.installPythonThroughUv();
  }

  /**
   * Installs Python through uv when the system one is too old, for a machine
   * where uv is already installed some other way.
   */
  public async installPythonThroughUv(): Promise<void> {
    console.info("🔍 Checking for Python 3.14+ installation...");

    if (this.hasSupportedPython()) {
      const version = this.execution.execute(["python3", "--version"]);

      console.info(`👍 Python is already installed: ${version.stdout.trim()}`);

      return;
    }

    console.info("📦 Python 3.14+ not found. Installing via uv...");
    await this.execution.executeAsyncOrThrow([
      "uv",
      "python",
      "install",
      "3.14",
    ]);
    console.info("✅ Python installed via uv");
  }
}
