import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { UV_WORKSPACE_PROJECT_PATH } from "../../../dependencies/dependencies.constants";
import { RELEASE_ARCHIVE_TOOLS } from "../../../release-archives/release-archives.constants";
import { ReleaseArchivesService } from "../../../release-archives/release-archives.service";
import { ReporterService } from "../../../reporter/reporter.service";
import { SoftwarePythonService } from "../runtimes/software-python.service";
import { SoftwareDatabaseService } from "../tooling/software-database.service";

/**
 * Installs the Linux developer tools a commit and the security gate need.
 *
 * Linux has no Homebrew, so tools come from release archives, uv, the PostgreSQL apt repository, and pnpm.
 * Docker, Ollama, and GPG signing stay Mac-only. Steps warn rather than fail.
 */
@Injectable()
export class SoftwareLinuxService {
  // 🏗 Dependency Injection

  constructor(
    private readonly releaseArchivesService: ReleaseArchivesService,
    private readonly softwarePythonService: SoftwarePythonService,
    private readonly softwareDatabaseService: SoftwareDatabaseService,
    private readonly execution: ExecutionService,
    private readonly reporter: ReporterService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwareLinuxService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Runs one step, and says what failed and how to retry rather than throwing. */
  private attempt(step: string, install: () => void): void {
    try {
      install();
    } catch (error) {
      this.reporter.print(
        `⚠️  ${step} was not installed (${String(error)}). Retry with: pnpm exec nx run installation:start:software`,
      );
    }
  }

  // 🌎 Public Methods

  /** Installs every tool Linux gets, in the order each needs the one before. */
  public installLinuxTools(): void {
    for (const tool of RELEASE_ARCHIVE_TOOLS) {
      this.attempt(tool.name, () => {
        this.releaseArchivesService.install(tool);
      });
    }

    this.attempt("Python", () => {
      this.softwarePythonService.installPythonThroughUv();
    });
    this.attempt("The Python environment", () => {
      this.execution.executeOrThrow(
        ["uv", "sync", "--project", UV_WORKSPACE_PROJECT_PATH],
        { output: "inherit" },
      );
    });
    this.attempt("linode-cli", () => {
      this.execution.executeOrThrow(["uv", "tool", "install", "linode-cli"], {
        output: "inherit",
      });
    });
    this.attempt("squawk", () => {
      this.softwareDatabaseService.installSquawk();
    });
    this.attempt("PostgreSQL 18", () => {
      this.softwareDatabaseService.installPostgres();
    });
  }
}
