import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { ProcessRunnerService } from "../process-runner/process-runner.service";
import { ReporterService } from "../reporter/reporter.service";

import { UV_WORKSPACE_PROJECT_PATH } from "./dependencies.constants";

/**
 * Installs the workspace's dependencies: Node packages, the Nx cache, and the
 * Python environment.
 *
 * Needs `pnpm`, `nx`, and `uv` on `PATH`, which the software step and
 * `scripts/installation.sh` provide.
 */
@Injectable()
export class DependenciesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly processRunner: ProcessRunnerService,
    private readonly reporter: ReporterService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DependenciesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * Resets the Nx cache unless already running inside an Nx task.
   * `nx reset` would delete the workspace data of the process running it.
   */
  private resetNxCache(): void {
    if (process.env["NX_TASK_TARGET_PROJECT"] !== undefined) {
      this.reporter.print(
        "⚠️  Skipping Nx cache reset inside an Nx task. Run `nx reset` yourself.",
      );

      return;
    }

    this.reporter.print("🔄 Resetting Nx cache...");
    this.processRunner.runOrThrow("nx", ["reset"]);
    this.reporter.print("✅ Nx cache reset");
  }

  // 🌎 Public Methods

  /** Installs every dependency. */
  public installDependencies(): void {
    this.reporter.print("📦 Installing Node dependencies...");
    this.processRunner.runOrThrow("pnpm", ["install"]);
    this.reporter.print("✅ Node dependencies installed");

    // Nx caches task outputs keyed by input hashes. Resetting on first setup
    // keeps stale cache hits from leaking across developer machines.
    this.resetNxCache();

    this.reporter.print("🐍 Setting up Python virtual environment...");
    this.processRunner.runOrThrow("uv", [
      "sync",
      "--project",
      UV_WORKSPACE_PROJECT_PATH,
    ]);
    this.reporter.print("✅ Python dependencies installed (.venv)");
  }
}
