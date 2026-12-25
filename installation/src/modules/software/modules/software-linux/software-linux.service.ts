import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { UV_WORKSPACE_PROJECT_PATH } from "../../../dependencies/dependencies.constants";
import { RELEASE_ARCHIVE_TOOLS } from "../../../release-archives/release-archives.constants";
import { ReleaseArchivesService } from "../../../release-archives/release-archives.service";
import { SoftwareDatabaseService } from "../software-database/software-database.service";
import { SoftwarePythonService } from "../software-python/software-python.service";
import { StepTimerService } from "../step-timer/step-timer.service";

import type { ReleaseArchiveTool } from "../../../release-archives/release-archives.types";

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
    private readonly stepTimerService: StepTimerService,
    private readonly execution: ExecutionService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwareLinuxService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Runs and times one step, and says what failed and how to retry rather than throwing. */
  private async attempt(
    step: string,
    install: () => Promise<unknown>,
  ): Promise<void> {
    await this.stepTimerService.time(step, async () => {
      try {
        await install();
      } catch (error) {
        console.info(
          `⚠️  ${step} was not installed (${String(error)}). Retry with: pnpm exec nx run installation:start:software`,
        );
      }
    });
  }

  /** Installs one release archive tool. */
  private async installRelease(tool: ReleaseArchiveTool): Promise<void> {
    await this.attempt(tool.name, async () => {
      await this.releaseArchivesService.install(tool);
    });
  }

  /** Installs uv, then Python through it, then what needs both. */
  private async installUvTools(): Promise<void> {
    for (const tool of RELEASE_ARCHIVE_TOOLS.filter(
      ({ name }) => name === "uv",
    )) {
      await this.installRelease(tool);
    }

    await this.attempt("Python", async () => {
      await this.softwarePythonService.installPythonThroughUv();
    });
    await Promise.all([
      this.attempt("The Python environment", async () =>
        this.execution.executeAsyncOrThrow([
          "uv",
          "sync",
          "--project",
          UV_WORKSPACE_PROJECT_PATH,
        ]),
      ),
      this.attempt("linode-cli", async () =>
        this.execution.executeAsyncOrThrow([
          "uv",
          "tool",
          "install",
          "linode-cli",
        ]),
      ),
    ]);
  }

  // 🌎 Public Methods

  /**
   * Installs every tool Linux gets, all at once except what needs uv.
   * Only PostgreSQL uses apt, which one process at a time can lock.
   */
  public async installLinuxTools(): Promise<void> {
    await Promise.all([
      ...RELEASE_ARCHIVE_TOOLS.filter(({ name }) => name !== "uv").map(
        async (tool) => this.installRelease(tool),
      ),
      this.installUvTools(),
      this.attempt("squawk", async () => {
        await this.softwareDatabaseService.installSquawk();
      }),
      this.attempt("PostgreSQL 18", async () => {
        await this.softwareDatabaseService.installPostgres();
      }),
    ]);
  }
}
