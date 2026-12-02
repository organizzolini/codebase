import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { ReporterService } from "../reporter/reporter.service";

import {
  CLUSTER_ID_VARIABLE,
  CLUSTER_RESOURCE_ADDRESS,
  EXPORT_PREFIX_PATTERN,
  KUBECONFIG_SKIPPED_MESSAGE,
  LINODE_TOKEN_VARIABLE,
  NON_DIGIT_PATTERN,
  POOL_SUFFIX_PATTERN,
  SURROUNDING_QUOTES_PATTERN,
  TERRAFORM_DIRECTORY,
  UV_WORKSPACE_PROJECT_PATH,
  VARIABLE_NAME_PATTERN,
} from "./dependencies.constants";

import type { EnvironmentVariables } from "./dependencies.types";

/**
 * Installs the workspace's dependencies and initializes the infrastructure
 * around them: Node packages, the Nx cache, the Python environment,
 * Terraform, and a kubeconfig for the cluster.
 *
 * Needs `pnpm`, `nx`, `uv`, and `terraform` on `PATH`, which the software step
 * and `scripts/installation.sh` provide.
 */
@Injectable()
export class DependenciesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly reporter: ReporterService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(DependenciesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Imports the cluster into Terraform's state when it does not track it yet. */
  private importCluster(
    clusterId: string,
    options: { cwd: string; env: NodeJS.ProcessEnv },
  ): void {
    const tracked = this.execution.execute(
      ["terraform", "state", "list"],
      options,
    );

    if (tracked.stdout.includes(CLUSTER_RESOURCE_ADDRESS)) {
      return;
    }

    // The cluster id comes from the `.env` file, so it is passed to Terraform
    // and never printed.
    this.reporter.print("📥 Importing the cluster into Terraform state...");
    this.execution.executeOrThrow(
      ["terraform", "import", CLUSTER_RESOURCE_ADDRESS, clusterId],
      { ...options, output: "inherit" },
    );
  }

  /**
   * Reads a `.env` file's plain `KEY=value` lines the way `source` would, without expanding them.
   * Quotes around a value are removed.
   */
  private readEnvironmentFile(file: string): EnvironmentVariables {
    const variables: EnvironmentVariables = {};

    if (!fs.existsSync(file)) {
      return variables;
    }

    for (const line of fs.readFileSync(file, "utf8").split("\n")) {
      const separator = line.indexOf("=");
      const name = line
        .slice(0, separator)
        .replace(EXPORT_PREFIX_PATTERN, "")
        .trim();

      if (separator > 0 && VARIABLE_NAME_PATTERN.test(name)) {
        variables[name] = line
          .slice(separator + 1)
          .trim()
          .replace(SURROUNDING_QUOTES_PATTERN, "$2");
      }
    }

    return variables;
  }

  /** Reads the kubeconfig Terraform outputs, which is base64, and decodes it. */
  private readKubeconfig(options: {
    cwd: string;
    env: NodeJS.ProcessEnv;
  }): Buffer {
    const output = this.execution.executeOrThrow(
      ["terraform", "output", "-raw", "kubeconfig"],
      options,
    );
    const decoded = Buffer.from(output.stdout, "base64");

    // `base64 -d` refuses malformed input; `Buffer.from` quietly skips it.
    if (
      decoded.length === 0 ||
      decoded.toString("base64") !== output.stdout.replaceAll(/\s/gu, "")
    ) {
      throw new Error("Terraform's kubeconfig output is not valid base64");
    }

    return decoded;
  }

  /**
   * Resets the Nx cache unless already running inside an Nx task.
   * `nx reset` would delete the workspace data of the process running it.
   */
  private resetNxCache(): void {
    if (process.env["NX_TASK_TARGET_PROJECT"] !== undefined) {
      this.reporter.print(
        "⚠️  Skipping Nx cache reset inside an Nx task. Run `nx reset` yourself.",
      );

      return;
    }

    this.reporter.print("🔄 Resetting Nx cache...");
    this.execution.executeOrThrow(["nx", "reset"], { output: "inherit" });
    this.reporter.print("✅ Nx cache reset");
  }

  /** Reduces a cluster id that may carry a node pool suffix to its digits. */
  private toClusterId(value: string): string {
    return value
      .replace(POOL_SUFFIX_PATTERN, "")
      .replace(NON_DIGIT_PATTERN, "");
  }

  /** Writes `~/.kube/config` from the cluster Terraform manages, when there is none. */
  private writeKubeconfig(workspaceRoot: string): void {
    this.reporter.print("🔑 Setting up kubeconfig...");

    const terraformDirectory = path.join(workspaceRoot, TERRAFORM_DIRECTORY);
    const variables = this.readEnvironmentFile(
      path.join(workspaceRoot, ".env"),
    );
    const environment: NodeJS.ProcessEnv = { ...process.env, ...variables };
    const clusterValue = environment[CLUSTER_ID_VARIABLE] ?? "";
    const kubeconfig = path.join(os.homedir(), ".kube", "config");

    if (
      (environment[LINODE_TOKEN_VARIABLE] ?? "") === "" ||
      clusterValue === ""
    ) {
      this.reporter.print(KUBECONFIG_SKIPPED_MESSAGE);
    } else if (fs.existsSync(kubeconfig)) {
      this.reporter.print("👍 kubeconfig already exists at ~/.kube/config");
    } else {
      const options = { cwd: terraformDirectory, env: environment };

      this.importCluster(this.toClusterId(clusterValue), options);
      const decoded = this.readKubeconfig(options);

      fs.mkdirSync(path.dirname(kubeconfig), { recursive: true });
      fs.writeFileSync(kubeconfig, decoded);
      this.reporter.print("✅ kubeconfig saved to ~/.kube/config");
    }
  }

  // 🌎 Public Methods

  /** Installs every dependency and initializes Terraform and kubeconfig. */
  public installDependencies(): void {
    const workspaceRoot = process.cwd();

    this.reporter.print("📦 Installing Node dependencies...");
    this.execution.executeOrThrow(["pnpm", "install"], {
      output: "inherit",
    });
    this.reporter.print("✅ Node dependencies installed");

    // Nx caches task outputs keyed by input hashes. Resetting on first setup
    // keeps stale cache hits from leaking across developer machines.
    this.resetNxCache();

    this.reporter.print("🐍 Setting up Python virtual environment...");
    this.execution.executeOrThrow(
      ["uv", "sync", "--project", UV_WORKSPACE_PROJECT_PATH],
      { output: "inherit" },
    );
    this.reporter.print("✅ Python dependencies installed (.venv)");

    this.reporter.print("🏗  Initializing Terraform...");
    this.execution.executeOrThrow(["terraform", "init"], {
      cwd: path.join(workspaceRoot, TERRAFORM_DIRECTORY),
      output: "inherit",
    });
    this.reporter.print("✅ Terraform initialized");

    this.writeKubeconfig(workspaceRoot);
  }
}
