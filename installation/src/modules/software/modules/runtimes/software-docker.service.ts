import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import {
  CommandLocatorService,
  ExecutionService,
  ProcessSupervisorService,
} from "@codebase/processes";

import { ReporterService } from "../../../reporter/reporter.service";
import { DOCKER_READINESS_ATTEMPTS } from "../../software.constants";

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
    private readonly locator: CommandLocatorService,
    private readonly supervisor: ProcessSupervisorService,
    private readonly reporter: ReporterService,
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
    this.reporter.print("🚀 Starting Docker Desktop...");
    this.execution.executeOrThrow(["open", "-a", "Docker"], {
      output: "inherit",
    });
    this.reporter.print("⏳ Waiting for Docker daemon to be ready...");

    for (let attempt = 0; attempt < DOCKER_READINESS_ATTEMPTS; attempt += 1) {
      if (this.isRunning()) {
        break;
      }

      await this.supervisor.wait(2);
    }

    if (this.isRunning()) {
      this.reporter.print(`✅ Docker is running: ${this.readVersion()}`);
    } else {
      this.reporter.print(
        "⚠️  Docker daemon is taking longer than expected to start.",
      );
      this.reporter.print(
        "   Please wait for Docker Desktop to finish launching, then re-run setup.",
      );
    }
  }

  // 🌎 Public Methods

  /** Installs Docker Desktop and starts its daemon when either is missing. */
  public async installDocker(): Promise<void> {
    this.reporter.print("🔍 Checking for Docker installation...");

    if (this.locator.locate("docker") === undefined) {
      this.reporter.print(
        "📦 Docker not found. Installing Docker Desktop via Homebrew...",
      );
      this.execution.executeOrThrow(["brew", "install", "--cask", "docker"], {
        output: "inherit",
      });
      this.reporter.print("✅ Docker Desktop installed");
    }

    this.reporter.print("🐳 Ensuring Docker daemon is running...");

    if (this.isRunning()) {
      this.reporter.print(`👍 Docker is running: ${this.readVersion()}`);
    } else {
      await this.startDaemon();
    }
  }
}
