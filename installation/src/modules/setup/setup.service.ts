import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { LocatorService } from "@codebase/processes";

import { DependenciesService } from "../dependencies/dependencies.service";
import { ShellConfigurationService } from "../shell-configuration/shell-configuration.service";
import { StepTimerService } from "../software/modules/step-timer/step-timer.service";
import { SoftwareService } from "../software/software.service";

import { EnvironmentFilesService } from "./modules/environment-files/environment-files.service";
import { KubeconfigService } from "./modules/kubeconfig/kubeconfig.service";
import { LocalServicesService } from "./modules/local-services/local-services.service";
import { RemoteCacheService } from "./modules/remote-cache/remote-cache.service";
import { STARTUP_FILES } from "./setup.constants";

/**
 * Runs every step of a machine's setup after Node, in order.
 * Shell configuration goes first so completions are wired on a second run.
 *
 * Linux has no Homebrew or shell to configure, so only environment files, software, and local services apply.
 */
@Injectable()
export class SetupService {
  // 🏗 Dependency Injection

  constructor(
    private readonly shellConfigurationService: ShellConfigurationService,
    private readonly softwareService: SoftwareService,
    private readonly environmentFilesService: EnvironmentFilesService,
    private readonly dependenciesService: DependenciesService,
    private readonly localServicesService: LocalServicesService,
    private readonly kubeconfigService: KubeconfigService,
    private readonly remoteCacheService: RemoteCacheService,
    private readonly stepTimerService: StepTimerService,
    private readonly locator: LocatorService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(SetupService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Says setup is done, and how to pick the shell configuration up now. */
  private printCompletion(): void {
    const shell = path.basename(process.env["SHELL"] ?? "");
    // Matched against the table rather than indexed by the environment's
    // value, so what is printed is always one of the table's own literals.
    const startupFile = Object.entries(STARTUP_FILES).find(
      ([name]) => name === shell,
    )?.[1];

    console.info("");
    console.info(
      "🎉 Setup complete! All tools and shell configuration are ready.",
    );
    console.info(
      "   New terminal windows will automatically have all tools available.",
    );

    if (startupFile !== undefined) {
      console.info("");
      console.info("   To activate in this terminal, run:");
      console.info(`   source ~/${startupFile}`);
    }
  }

  /** Sets up a Linux machine: the files, the software it can have, and the services. */
  private async setUpLinux(): Promise<void> {
    this.environmentFilesService.createEnvironmentFiles();
    await this.stepTimerService.time("Software", async () => {
      await this.softwareService.installSoftware();
    });
    await this.stepTimerService.time("Local services", async () => {
      await this.localServicesService.startLocalServices();
    });
    console.info("");
    console.info("✅ Linux setup complete.");
  }

  /** Sets up a developer's Mac. */
  private async setUpMac(): Promise<void> {
    this.shellConfigurationService.configureShell();
    await this.softwareService.installSoftware();
    this.environmentFilesService.createEnvironmentFiles();
    this.remoteCacheService.setUpRemoteCache();
    this.kubeconfigService.writeKubeconfig();
    this.dependenciesService.installDependencies();
    this.printCompletion();
  }

  // 🌎 Public Methods

  /**
   * Runs the steps for this operating system, stopping at the first that
   * fails.
   *
   * @throws Error - When this is neither macOS nor Linux.
   */
  public async setUp(): Promise<void> {
    const platform = this.locator.platform();

    if (platform === "darwin") {
      await this.setUpMac();
    } else if (platform === "linux") {
      await this.stepTimerService.time("Linux setup", async () => {
        await this.setUpLinux();
      });
    } else {
      throw new Error(
        `Unsupported operating system: ${platform}. Use macOS or Linux.`,
      );
    }
  }
}
