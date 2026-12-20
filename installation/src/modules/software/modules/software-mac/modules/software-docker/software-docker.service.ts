import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import {
  ExecutionService,
  LocatorService,
  SupervisorService,
} from "@codebase/processes";

import { DOCKER_READINESS_ATTEMPTS } from "../../../../software.constants";

/**
 * Installs Docker Desktop and makes sure its daemon is running.
 *
 * docker-compose services (SearxNG, Open WebUI) need it for the affirmancy
 * application, and caelundas container images are built with it.
 */
@Injectable()
export class SoftwareDockerService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly locator: LocatorService,
    private readonly supervisor: SupervisorService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwareDockerService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the daemon answers `docker info`. */
  private isRunning(): boolean {
    return this.execution.execute(["docker", "info"]).status === 0;
  }

  /** Reads `docker --version`, trimmed. */
  private readVersion(): string {
    return this.execution.execute(["docker", "--version"]).stdout.trim();
  }

  /** Launches Docker Desktop and waits for its daemon. */
  private async startDaemon(): Promise<void> {
    console.info("🚀 Starting Docker Desktop...");
    this.execution.executeOrThrow(["open", "-a", "Docker"], {
      output: "inherit",
    });
    console.info("⏳ Waiting for Docker daemon to be ready...");

    for (let attempt = 0; attempt < DOCKER_READINESS_ATTEMPTS; attempt += 1) {
      if (this.isRunning()) {
        break;
      }

      await this.supervisor.wait(2);
    }

    if (this.isRunning()) {
      console.info(`✅ Docker is running: ${this.readVersion()}`);
    } else {
      console.info(
        "⚠️  Docker daemon is taking longer than expected to start.",
      );
      console.info(
        "   Please wait for Docker Desktop to finish launching, then re-run setup.",
      );
    }
  }

  // 🌎 Public Methods

  /** Installs Docker Desktop and starts its daemon when either is missing. */
  public async installDocker(): Promise<void> {
    console.info("🔍 Checking for Docker installation...");

    if (this.locator.locate("docker") === undefined) {
      console.info(
        "📦 Docker not found. Installing Docker Desktop via Homebrew...",
      );
      this.execution.executeOrThrow(["brew", "install", "--cask", "docker"], {
        output: "inherit",
      });
      console.info("✅ Docker Desktop installed");
    }

    console.info("🐳 Ensuring Docker daemon is running...");

    if (this.isRunning()) {
      console.info(`👍 Docker is running: ${this.readVersion()}`);
    } else {
      await this.startDaemon();
    }
  }
}
