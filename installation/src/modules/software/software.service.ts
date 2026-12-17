import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { LocatorService } from "@codebase/processes";

import { SshSigningService } from "../ssh-signing/ssh-signing.service";

import { SoftwareDatabaseService } from "./modules/software-database/software-database.service";
import { SoftwareDockerService } from "./modules/software-docker/software-docker.service";
import { SoftwareGpgService } from "./modules/software-gpg/software-gpg.service";
import { SoftwareInfraService } from "./modules/software-infra/software-infra.service";
import { SoftwareLinuxService } from "./modules/software-linux/software-linux.service";
import { SoftwareNamedService } from "./modules/software-named/software-named.service";
import { SoftwareOllamaService } from "./modules/software-ollama/software-ollama.service";
import { SoftwarePythonService } from "./modules/software-python/software-python.service";

/**
 * Installs developer tools after Node, with a different set on each platform.
 *
 * A Mac gets Python, Ollama, Docker, GPG, infrastructure tools, and database tools.
 * Linux gets the tools a commit and the security gate need.
 * Homebrew, nvm, Node, and pnpm are installed beforehand by `scripts/installation.sh`.
 */
@Injectable()
export class SoftwareService {
  // 🏗 Dependency Injection

  constructor(
    private readonly softwarePythonService: SoftwarePythonService,
    private readonly softwareOllamaService: SoftwareOllamaService,
    private readonly softwareDockerService: SoftwareDockerService,
    private readonly softwareGpgService: SoftwareGpgService,
    private readonly softwareInfraService: SoftwareInfraService,
    private readonly softwareNamedService: SoftwareNamedService,
    private readonly softwareDatabaseService: SoftwareDatabaseService,
    private readonly softwareLinuxService: SoftwareLinuxService,
    private readonly sshSigningService: SshSigningService,
    private readonly locator: LocatorService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SoftwareService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Installs what a Mac with Homebrew gets, in order. */
  private async installWithHomebrew(): Promise<void> {
    this.softwarePythonService.installPython();
    await this.softwareOllamaService.installOllama();
    await this.softwareDockerService.installDocker();
    this.softwareGpgService.installGpgSigning();
    this.softwareInfraService.installInfrastructureTools();
    this.softwareNamedService.install(["infrastructure"]);
    this.softwareDatabaseService.installDatabaseTools();
  }

  // 🌎 Public Methods

  /** Installs what this operating system gets, then makes SSH signatures verifiable. */
  public async installSoftware(): Promise<void> {
    if (this.locator.platform() === "darwin") {
      await this.installWithHomebrew();
    } else {
      this.softwareLinuxService.installLinuxTools();
    }

    this.sshSigningService.configureSshSigning();
  }
}
