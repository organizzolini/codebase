import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService, SupervisorService } from "@codebase/processes";

import {
  OLLAMA_DEFAULT_MODEL,
  OLLAMA_READINESS_ATTEMPTS,
  OLLAMA_VERSION_ENDPOINT,
} from "../../../../software.constants";
import { SoftwareBrewService } from "../../../software-brew/software-brew.service";

/**
 * Installs Ollama, makes sure its daemon is running, and pulls the default
 * model.
 *
 * Ollama serves local language models over HTTP. The affirmancy application
 * uses it as its LangChain backend.
 */
@Injectable()
export class SoftwareOllamaService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly supervisor: SupervisorService,
    private readonly softwareBrewService: SoftwareBrewService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwareOllamaService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Whether the daemon answers on its port. */
  private isRunning(): boolean {
    return (
      this.execution.execute(["curl", "-sf", OLLAMA_VERSION_ENDPOINT])
        .status === 0
    );
  }

  /** Starts the daemon, as a Homebrew service when it is one. */
  private start(): void {
    console.info("🚀 Starting Ollama...");

    const services = this.execution.execute(["brew", "services", "list"]);

    if (services.stdout.includes("ollama")) {
      this.execution.executeOrThrow(["brew", "services", "start", "ollama"], {
        output: "inherit",
      });
    } else {
      this.supervisor.detach(["ollama", "serve"]);
    }
  }

  /** Waits for the daemon to answer, for up to the readiness attempts. */
  private async waitUntilReady(): Promise<void> {
    console.info("⏳ Waiting for Ollama to be ready...");

    for (let attempt = 0; attempt < OLLAMA_READINESS_ATTEMPTS; attempt += 1) {
      if (this.isRunning()) {
        return;
      }

      await this.supervisor.wait(1);
    }
  }

  // 🌎 Public Methods

  /** Installs Ollama, ensures it is running, and pulls the default model. */
  public async installOllama(): Promise<void> {
    this.softwareBrewService.installOrCheck("ollama");

    console.info("🦙 Ensuring Ollama is running...");

    if (!this.isRunning()) {
      this.start();
      await this.waitUntilReady();
    }

    console.info("✅ Ollama is running");
    console.info(`🦙 Pulling default model (${OLLAMA_DEFAULT_MODEL})...`);
    this.execution.executeOrThrow(["ollama", "pull", OLLAMA_DEFAULT_MODEL], {
      output: "inherit",
    });
  }
}
