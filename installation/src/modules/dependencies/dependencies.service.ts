import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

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
    private readonly execution: ExecutionService,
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
      console.info(
        "⚠️  Skipping Nx cache reset inside an Nx task. Run `nx reset` yourself.",
      );

      return;
    }

    console.info("🔄 Resetting Nx cache...");
    this.execution.executeOrThrow(["nx", "reset"], { output: "inherit" });
    console.info("✅ Nx cache reset");
  }

  // 🌎 Public Methods

  /** Installs every dependency. */
  public installDependencies(): void {
    console.info("📦 Installing Node dependencies...");
    this.execution.executeOrThrow(["pnpm", "install"], { output: "inherit" });
    console.info("✅ Node dependencies installed");

    // Nx caches task outputs keyed by input hashes. Resetting on first setup
    // keeps stale cache hits from leaking across developer machines.
    this.resetNxCache();

    console.info("🐍 Setting up Python virtual environment...");
    this.execution.executeOrThrow(
      ["uv", "sync", "--project", UV_WORKSPACE_PROJECT_PATH],
      { output: "inherit" },
    );
    console.info("✅ Python dependencies installed (.venv)");
  }
}
