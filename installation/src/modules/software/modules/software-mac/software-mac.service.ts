import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import { SoftwareDatabaseService } from "../software-database/software-database.service";
import { SoftwareNamedService } from "../software-named/software-named.service";
import { SoftwarePythonService } from "../software-python/software-python.service";

import { SoftwareDockerService } from "./modules/software-docker/software-docker.service";
import { SoftwareGpgService } from "./modules/software-gpg/software-gpg.service";
import { SoftwareInfraService } from "./modules/software-infra/software-infra.service";
import { SoftwareOllamaService } from "./modules/software-ollama/software-ollama.service";

/**
 * Installs the developer tools a Mac with Homebrew gets, in order: Python,
 * Ollama, Docker, GPG signing, infrastructure tools, and database tools.
 */
@Injectable()
export class SoftwareMacService {
  // 🏗 Dependency Injection

  constructor(
    private readonly softwarePythonService: SoftwarePythonService,
    private readonly softwareOllamaService: SoftwareOllamaService,
    private readonly softwareDockerService: SoftwareDockerService,
    private readonly softwareGpgService: SoftwareGpgService,
    private readonly softwareInfraService: SoftwareInfraService,
    private readonly softwareNamedService: SoftwareNamedService,
    private readonly softwareDatabaseService: SoftwareDatabaseService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwareMacService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Installs what a Mac with Homebrew gets, in order. */
  public async installWithHomebrew(): Promise<void> {
    await this.softwarePythonService.installPython();
    await this.softwareOllamaService.installOllama();
    await this.softwareDockerService.installDocker();
    this.softwareGpgService.installGpgSigning();
    this.softwareInfraService.installInfrastructureTools();
    await this.softwareNamedService.install(["infrastructure"]);
    await this.softwareDatabaseService.installDatabaseTools();
  }
}
