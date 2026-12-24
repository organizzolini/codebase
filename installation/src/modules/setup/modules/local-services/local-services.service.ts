import fs from "node:fs";
import os from "node:os";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import {
  ExecutionService,
  LocatorService,
  NxService,
  SupervisorService,
} from "@codebase/processes";

import {
  DOCKER_DAEMON_LOG_PATH,
  DOCKER_DAEMON_READINESS_ATTEMPTS,
  DOCKER_INFO_TIMEOUT,
  POSTGRES_UP_TARGET,
  POSTGRES_UP_TIMEOUT,
} from "./local-services.constants";
import { LocalServicesLockService } from "./modules/local-services-lock/local-services-lock.service";
import { PostgresImageService } from "./modules/postgres-image/postgres-image.service";
import { PostgresRolesService } from "./modules/postgres-roles/postgres-roles.service";

/**
 * Starts the Docker daemon and the Postgres container, one run at a time.
 *
 * A running daemon is left alone; a missing one is started, which needs root.
 * A service that cannot start prints why and setup continues.
 */
@Injectable()
export class LocalServicesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly nx: NxService,
    private readonly locator: LocatorService,
    private readonly supervisor: SupervisorService,
    private readonly lock: LocalServicesLockService,
    private readonly image: PostgresImageService,
    private readonly roles: PostgresRolesService,
    private readonly logger: LoggerService,
  ) {
    this.logger.setContext(LocalServicesService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Makes sure a daemon answers, starting one when this machine can. */
  private async ensureDaemon(): Promise<boolean> {
    if (this.isDaemonRunning()) {
      console.info("👍 A Docker daemon is already running.");

      return true;
    }

    if (
      process.getuid?.() !== 0 ||
      this.locator.locate("dockerd") === undefined
    ) {
      console.info(
        "⚠️  No Docker daemon is reachable, so Postgres was not started.",
      );

      return false;
    }

    if (await this.startDaemon()) {
      console.info("✅ The Docker daemon is running.");

      return true;
    }

    console.info(
      "⚠️  The Docker daemon did not start, so Postgres was not started.",
    );

    return false;
  }

  /** Whether a Docker daemon answers `docker info`. */
  private isDaemonRunning(): boolean {
    const result = this.execution.execute(["docker", "info"], {
      timeout: DOCKER_INFO_TIMEOUT,
    });

    return result.status === 0;
  }

  /** Starts the daemon, gets the image, starts Postgres, then checks its roles. */
  private async start(): Promise<boolean> {
    this.image.clearLogin();

    if (!(await this.ensureDaemon()) || !this.image.ensureImage()) {
      return false;
    }

    console.info("🐘 Starting Postgres...");

    const result = this.nx.run(["run", POSTGRES_UP_TARGET], {
      output: "inherit",
      timeout: POSTGRES_UP_TIMEOUT,
    });

    if (result.status !== 0) {
      console.info(
        `⚠️  Postgres did not start. Retry with: pnpm exec nx run ${POSTGRES_UP_TARGET}`,
      );

      return false;
    }

    await this.roles.reportMissingRoles();

    return true;
  }

  /** Starts a daemon of its own, detached, and waits for it to answer. */
  private async startDaemon(): Promise<boolean> {
    const logPath = path.join(os.homedir(), DOCKER_DAEMON_LOG_PATH);

    console.info("🐳 Starting the Docker daemon...");
    fs.mkdirSync(path.dirname(logPath), { recursive: true });
    this.supervisor.detach(["sh", "-c", `exec dockerd > "${logPath}" 2>&1`]);

    for (
      let attempt = 0;
      attempt < DOCKER_DAEMON_READINESS_ATTEMPTS;
      attempt += 1
    ) {
      if (this.isDaemonRunning()) {
        return true;
      }

      await this.supervisor.wait(1);
    }

    return this.isDaemonRunning();
  }

  // 🌎 Public Methods

  /** Starts the local services, saying whether Postgres started, else why. */
  public async startLocalServices(): Promise<boolean> {
    let isStarted = false;

    try {
      await this.lock.hold(async () => {
        isStarted = await this.start();
      });
    } catch (error: unknown) {
      console.info(
        `⚠️  Local services did not start: ${this.execution.describeError(error)}`,
      );
    }

    return isStarted;
  }
}
