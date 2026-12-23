import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService, NxService } from "@codebase/processes";

import {
  IMAGE_BUILD_LOG_PATH,
  POSTGRES_IMAGE,
  POSTGRES_IMAGE_BUILD_TARGET,
  POSTGRES_IMAGE_CI_TARGET,
  POSTGRES_IMAGE_PULL_TARGET,
  REGISTRY,
  SHARED_DOCKER_CONFIG_ENTRIES,
} from "./postgres-image.constants";

/**
 * Gets the Postgres image: the published one first, a build when that fails.
 *
 * `GITHUB_PACKAGES_TOKEN` signs in through a Docker configuration that is deleted afterwards,
 * so the token is never stored and never appears in a command line.
 */
@Injectable()
export class PostgresImageService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly nx: NxService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Builds the image into the log file, from the registry's cache when signed in. */
  private build(token: string | undefined): boolean {
    const logPath = path.join(os.homedir(), IMAGE_BUILD_LOG_PATH);
    const target = token
      ? POSTGRES_IMAGE_CI_TARGET
      : POSTGRES_IMAGE_BUILD_TARGET;
    const run = (environment: NodeJS.ProcessEnv = {}): number =>
      this.execution.execute(
        [
          "sh",
          "-c",
          'exec "$@" > "$0" 2>&1',
          logPath,
          "pnpm",
          "exec",
          "nx",
          "run",
          target,
        ],
        { env: environment },
      ).status;

    console.info(
      `🐳 Building the Postgres image, which can take up to an hour. Log: ${logPath}`,
    );
    fs.mkdirSync(path.dirname(logPath), { recursive: true });

    if ((token ? this.signedIn(token, run) : run()) === 0) {
      return true;
    }

    console.info(
      `⚠️  The Postgres image did not build, so Postgres was not started. See ${logPath}`,
    );

    return false;
  }

  /**
   * Copies what builds need into a temporary configuration. Its `auths` entry
   * keeps the token out of the system's credential store.
   */
  private configureDocker(folder: string): void {
    const real =
      process.env["DOCKER_CONFIG"] ?? path.join(os.homedir(), ".docker");

    for (const entry of SHARED_DOCKER_CONFIG_ENTRIES) {
      if (fs.existsSync(path.join(real, entry))) {
        fs.symlinkSync(path.join(real, entry), path.join(folder, entry));
      }
    }

    const context = this.execution
      .execute(["docker", "context", "show"])
      .stdout.trim();

    fs.writeFileSync(
      path.join(folder, "config.json"),
      JSON.stringify({
        auths: { [REGISTRY]: {} },
        ...(context && context !== "default"
          ? { currentContext: context }
          : {}),
      }),
    );
  }

  /** Whether the image is on this machine. */
  private exists(): boolean {
    return (
      this.execution.execute(["docker", "image", "inspect", POSTGRES_IMAGE])
        .status === 0
    );
  }

  /** Runs a task with a temporary Docker configuration signed in to the registry. */
  private signedIn<Result>(
    token: string,
    task: (environment: NodeJS.ProcessEnv, isSignedIn: boolean) => Result,
  ): Result {
    const folder = fs.mkdtempSync(path.join(os.tmpdir(), "docker-config-"));

    try {
      this.configureDocker(folder);

      const environment = { DOCKER_CONFIG: folder };
      const login = this.execution.execute(
        [
          "docker",
          "login",
          REGISTRY,
          "--username",
          "codebase",
          "--password-stdin",
        ],
        { env: environment, input: token },
      );

      if (login.status !== 0) {
        console.info(
          `⚠️  Could not sign in to ${REGISTRY}: ${this.execution.stderrOf(login).trim()}`,
        );
      }

      return task(environment, login.status === 0);
    } finally {
      fs.rmSync(folder, { force: true, recursive: true });
    }
  }

  // 🌎 Public Methods

  /** Makes sure the image is here, saying why when it cannot be. */
  public ensureImage(): boolean {
    if (this.exists()) {
      return true;
    }

    const token = process.env["GITHUB_PACKAGES_TOKEN"];

    if (token) {
      this.signedIn(token, (environment, isSignedIn) => {
        if (isSignedIn) {
          this.nx.run(["run", POSTGRES_IMAGE_PULL_TARGET], {
            env: environment,
            output: "inherit",
          });
        }
      });

      if (this.exists()) {
        return true;
      }
    }

    return this.build(token);
  }
}
