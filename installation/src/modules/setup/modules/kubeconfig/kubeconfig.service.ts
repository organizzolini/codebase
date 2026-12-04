import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService, LocatorService } from "@codebase/processes";

import {
  alreadyConfiguredMessage,
  CLUSTER_LABEL,
  CLUSTER_NOT_FOUND_MESSAGE,
  clustersResponseSchema,
  KUBECONFIG_FILE,
  kubeconfigCreatedMessage,
  kubeconfigResponseSchema,
  LINODE_CLI,
  LINODE_CLI_MISSING_MESSAGE,
  linodeFailedMessage,
  NOT_A_KUBECONFIG_MESSAGE,
} from "./kubeconfig.constants";

/**
 * Downloads the cluster's kubeconfig into `.kube/config` under the workspace.
 *
 * It comes from `linode-cli` and is stored in a file only its owner can read.
 * Nothing here fails setup: without `linode-cli`, the machine just lacks the file.
 */
@Injectable()
export class KubeconfigService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly locator: LocatorService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(KubeconfigService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Runs `linode-cli` and returns its parsed JSON, or says why it cannot. */
  private ask(args: string[]): unknown {
    const result = this.execution.execute([LINODE_CLI, ...args, "--json"]);

    if (result.status !== 0) {
      console.info(linodeFailedMessage(`${result.stdout}${result.stderr}`));

      return undefined;
    }

    try {
      const value: unknown = JSON.parse(result.stdout);

      return value;
    } catch {
      return undefined;
    }
  }

  /** The decoded kubeconfig of the cluster, or nothing after saying why. */
  private download(): string | undefined {
    const clusters = clustersResponseSchema.safeParse(
      this.ask(["lke", "clusters-list"]),
    );
    const cluster = clusters.success
      ? clusters.data.find((candidate) => candidate.label === CLUSTER_LABEL)
      : undefined;

    if (cluster === undefined) {
      console.info(CLUSTER_NOT_FOUND_MESSAGE);

      return undefined;
    }

    const response = kubeconfigResponseSchema.safeParse(
      this.ask(["lke", "kubeconfig-view", String(cluster.id)]),
    );

    if (!response.success) {
      console.info(NOT_A_KUBECONFIG_MESSAGE);

      return undefined;
    }

    return Buffer.from(response.data[0]?.kubeconfig ?? "", "base64").toString(
      "utf8",
    );
  }

  // 🌎 Public Methods

  /** Downloads the kubeconfig, unless this workspace has one or cannot get it. */
  public downloadKubeconfig(): void {
    const file = path.join(process.cwd(), KUBECONFIG_FILE);

    if (fs.existsSync(file)) {
      console.info(alreadyConfiguredMessage(file));

      return;
    }

    if (this.locator.locate(LINODE_CLI) === undefined) {
      console.info(LINODE_CLI_MISSING_MESSAGE);

      return;
    }

    const kubeconfig = this.download();

    if (kubeconfig !== undefined) {
      fs.mkdirSync(path.dirname(file), { mode: 0o700, recursive: true });
      fs.writeFileSync(file, kubeconfig, { mode: 0o600 });
      console.info(kubeconfigCreatedMessage(file));
    }
  }
}
