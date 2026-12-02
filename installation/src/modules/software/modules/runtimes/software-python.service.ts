import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { CommandLocatorService, ExecutionService } from "@codebase/processes";

import { ReporterService } from "../../../reporter/reporter.service";
import { PYTHON_VERSION_CHECK } from "../../software.constants";
import { SoftwareBrewService } from "../platform/software-brew.service";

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
    private readonly locator: CommandLocatorService,
    private readonly reporter: ReporterService,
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
    this.reporter.print("🔍 Checking for uv installation...");

    if (this.locator.locate("uv") === undefined) {
      this.reporter.print("📦 uv not found. Installing via Homebrew...");
      this.execution.executeOrThrow(["brew", "install", "uv"], {
        output: "inherit",
      });
      this.reporter.print(
        `✅ uv installed via Homebrew, version: ${this.readUvVersion()}`,
      );

      return;
    }

    this.reporter.print(
      `👍 uv is already installed, version: ${this.readUvVersion()}`,
    );

    if (this.softwareBrewService.listOutdated().split("\n").includes("uv")) {
      this.reporter.print("🔄 uv is outdated. To update, run: brew upgrade uv");
    }
  }

  /** Reads `uv --version`, trimmed. */
  private readUvVersion(): string {
    return this.execution.execute(["uv", "--version"]).stdout.trim();
  }

  // 🌎 Public Methods

  /** Installs uv, then Python through it when the system one is too old. */
  public installPython(): void {
    this.installUv();
    this.installPythonThroughUv();
  }

  /**
   * Installs Python through uv when the system one is too old, for a machine
   * where uv is already installed some other way.
   */
  public installPythonThroughUv(): void {
    this.reporter.print("🔍 Checking for Python 3.14+ installation...");

    if (this.hasSupportedPython()) {
      const version = this.execution.execute(["python3", "--version"]);

      this.reporter.print(
        `👍 Python is already installed: ${version.stdout.trim()}`,
      );

      return;
    }

    this.reporter.print("📦 Python 3.14+ not found. Installing via uv...");
    this.execution.executeOrThrow(["uv", "python", "install", "3.14"], {
      output: "inherit",
    });
    this.reporter.print("✅ Python installed via uv");
  }
}
