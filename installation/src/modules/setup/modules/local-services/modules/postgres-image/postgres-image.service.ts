import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { ExecutionService, NxService } from "@codebase/processes";

import {
  BUILD_TIMEOUT,
  DOCKER_CONFIG_SCHEMA,
  IMAGE_BUILD_LOG_PATH,
  IMAGE_CHECK_TIMEOUT,
  LOGIN_FOLDER_PATH,
  LOGIN_TIMEOUT,
  POSTGRES_IMAGE,
  POSTGRES_IMAGE_BUILD_TARGET,
  POSTGRES_IMAGE_CI_TARGET,
  POSTGRES_IMAGE_PULL_TARGET,
  PULL_TIMEOUT,
  REGISTRY,
  SHARED_DOCKER_CONFIG_ENTRIES,
  STREAMED_OUTPUT,
} from "./postgres-image.constants";

import type { z } from "zod";

/**
 * Gets the Postgres image: the published one first, a build when that fails.
 *
 * `GITHUB_PACKAGES_TOKEN` signs in through a Docker configuration that is deleted afterwards,
 * or by the next run, and never appears in a command line.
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
          STREAMED_OUTPUT,
        ],
        { env: environment, timeout: BUILD_TIMEOUT },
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

  /** Gives a temporary configuration what a build needs from the real one. */
  private configureDocker(folder: string): void {
    const real =
      process.env["DOCKER_CONFIG"] ?? path.join(os.homedir(), ".docker");

    for (const entry of SHARED_DOCKER_CONFIG_ENTRIES) {
      if (fs.existsSync(path.join(real, entry))) {
        fs.symlinkSync(path.join(real, entry), path.join(folder, entry));
      }
    }

    const config = this.readConfig(path.join(real, "config.json"));

    // An `auths` entry stops `docker login` picking a credential store itself.
    fs.writeFileSync(
      path.join(folder, "config.json"),
      JSON.stringify({ ...config, auths: { [REGISTRY]: {} } }),
      { mode: 0o600 },
    );
  }

  /** Whether the image is on this machine. */
  private exists(): boolean {
    return (
      this.execution.execute(["docker", "image", "inspect", POSTGRES_IMAGE], {
        timeout: IMAGE_CHECK_TIMEOUT,
      }).status === 0
    );
  }

  /** The folder of the signed-in configuration. */
  private loginFolder(): string {
    return path.join(os.homedir(), LOGIN_FOLDER_PATH);
  }

  /** The real Docker configuration, empty when there is none to read. */
  private readConfig(file: string): z.infer<typeof DOCKER_CONFIG_SCHEMA> {
    try {
      return DOCKER_CONFIG_SCHEMA.parse(
        JSON.parse(fs.readFileSync(file, "utf8")),
      );
    } catch {
      return {};
    }
  }

  /** Runs a task with a temporary Docker configuration signed in to the registry. */
  private signedIn<Result>(
    token: string,
    task: (environment: NodeJS.ProcessEnv, isSignedIn: boolean) => Result,
  ): Result {
    const folder = this.loginFolder();
    this.clearLogin();
    fs.mkdirSync(folder, { mode: 0o700, recursive: true });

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
        { env: environment, input: token, timeout: LOGIN_TIMEOUT },
      );

      if (login.status !== 0) {
        console.info(
          `⚠️  Could not sign in to ${REGISTRY}: ${this.execution.stderrOf(login).trim()}`,
        );
      }

      return task(environment, login.status === 0);
    } finally {
      this.clearLogin();
    }
  }

  // 🌎 Public Methods

  /** Deletes the signed-in configuration, including one a killed run left. */
  public clearLogin(): void {
    fs.rmSync(this.loginFolder(), { force: true, recursive: true });
  }

  /** Makes sure the image is here, saying why when it cannot be. */
  public ensureImage(): boolean {
    if (this.exists()) {
      return true;
    }

    const token = process.env["GITHUB_PACKAGES_TOKEN"];

    // Docker pulls a single-platform image on any host, to run it emulated.
    if (token && process.arch !== "x64") {
      console.info(
        "🐳 The published Postgres image is amd64 only, so this machine builds its own.",
      );
    } else if (token) {
      this.signedIn(token, (environment, isSignedIn) => {
        if (isSignedIn) {
          this.nx.run(["run", POSTGRES_IMAGE_PULL_TARGET, STREAMED_OUTPUT], {
            env: environment,
            output: "inherit",
            timeout: PULL_TIMEOUT,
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
