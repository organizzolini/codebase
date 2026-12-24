import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";
import { parse } from "yaml";
import { z } from "zod";

import { LoggerService } from "@codebase/observability";
import { ExecutionService, LocatorService } from "@codebase/processes";

import {
  alreadyConfiguredMessage,
  CLUSTER_LABEL,
  CLUSTER_NOT_FOUND_MESSAGE,
  CLUSTER_READER_KUBECONFIG_VARIABLE,
  clustersResponseSchema,
  givenKubeconfigMessage,
  givenKubeconfigSchema,
  INVALID_GIVEN_KUBECONFIG_MESSAGE,
  KUBECONFIG_FILE,
  kubeconfigCreatedMessage,
  kubeconfigResponseSchema,
  LINODE_CLI,
  LINODE_CLI_MISSING_MESSAGE,
  linodeFailedMessage,
  NOT_A_KUBECONFIG_MESSAGE,
  oldKubeconfigMessage,
} from "./kubeconfig.constants";

/**
 * Writes the cluster's kubeconfig into `.kube/config` under the workspace.
 *
 * It comes from the variable a cloud session is given, or else `linode-cli`, and
 * only its owner can read it. Neither a missing tool nor a bad value fails setup.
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

  /** The kubeconfig a base64 value holds, or nothing when it holds none. */
  private decode(value: string): string | undefined {
    const encoded = z.base64().safeParse(value.replaceAll(/\s/gu, ""));

    if (!encoded.success) {
      return undefined;
    }

    const text = Buffer.from(encoded.data, "base64").toString("utf8");

    try {
      // A parser's warnings and errors quote the source, so neither may print.
      const document: unknown = parse(text, { logLevel: "error" });

      return givenKubeconfigSchema.safeParse(document).success
        ? text
        : undefined;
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

  /**
   * Gives the file these contents, private to its owner. A new file is
   * renamed into place, so no reader sees half of one.
   */
  private store(file: string, contents: string): void {
    const directory = path.dirname(file);
    fs.mkdirSync(directory, { mode: 0o700, recursive: true });
    fs.chmodSync(directory, 0o700);

    if (fs.existsSync(file) && fs.readFileSync(file, "utf8") === contents) {
      fs.chmodSync(file, 0o600);

      return;
    }

    const draft = `${file}.${randomUUID()}`;

    try {
      fs.writeFileSync(draft, contents, { flag: "wx", mode: 0o600 });
      fs.renameSync(draft, file);
    } finally {
      fs.rmSync(draft, { force: true });
    }
  }

  /** Stores the variable's kubeconfig, or says that it holds none. */
  private storeGiven(file: string, value: string): void {
    const kubeconfig = this.decode(value);

    if (kubeconfig === undefined) {
      console.info(INVALID_GIVEN_KUBECONFIG_MESSAGE);

      if (fs.existsSync(file)) {
        console.info(oldKubeconfigMessage(file));
      }

      return;
    }

    this.store(file, kubeconfig);
    console.info(givenKubeconfigMessage(file));
  }

  // 🌎 Public Methods

  /**
   * Writes the variable's kubeconfig when it is set. Otherwise downloads one,
   * unless this workspace has one or cannot get it.
   */
  public writeKubeconfig(): void {
    const file = path.join(process.cwd(), KUBECONFIG_FILE);

    const given = process.env[CLUSTER_READER_KUBECONFIG_VARIABLE];

    if (given) {
      this.storeGiven(file, given);

      return;
    }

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
      this.store(file, kubeconfig);
      console.info(kubeconfigCreatedMessage(file));
    }
  }
}
