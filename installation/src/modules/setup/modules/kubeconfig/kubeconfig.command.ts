import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { KubeconfigService } from "./kubeconfig.service";

/**
 * CLI command that downloads the cluster's kubeconfig into `.kube/config`,
 * where the devcontainers and VS Code look for it.
 *
 * Never exits non-zero for a missing or refusing `linode-cli`.
 */
@Command({
  description:
    "Download the cluster's kubeconfig with linode-cli into .kube/config",
  name: "kubeconfig",
})
@Injectable()
export class KubeconfigCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly kubeconfigService: KubeconfigService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(KubeconfigCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Downloads the kubeconfig. */
  public async run(): Promise<void> {
    // Nothing here is asynchronous; the base class signature is.
    await Promise.resolve();

    this.kubeconfigService.downloadKubeconfig();
  }
}
