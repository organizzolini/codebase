import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { LocatorService } from "@codebase/processes";

import { SshSigningService } from "../ssh-signing/ssh-signing.service";

import { SoftwareLinuxService } from "./modules/software-linux/software-linux.service";
import { SoftwareMacService } from "./modules/software-mac/software-mac.service";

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
    private readonly softwareMacService: SoftwareMacService,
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

  // 🌎 Public Methods

  /** Installs what this operating system gets, then makes SSH signatures verifiable. */
  public async installSoftware(): Promise<void> {
    if (this.locator.platform() === "darwin") {
      await this.softwareMacService.installWithHomebrew();
    } else {
      this.softwareLinuxService.installLinuxTools();
    }

    this.sshSigningService.configureSshSigning();
  }
}
