import { Injectable } from "@nestjs/common";

import { ExecutionService, SupervisorService } from "@codebase/processes";

import {
  POSTGRES_CONTAINER,
  POSTGRES_READINESS_ATTEMPTS,
  QUERY_TIMEOUT,
} from "./postgres-roles.constants";

import type { ExecutionResult } from "@codebase/processes";

/**
 * Reports each project the running Postgres has no role for.
 *
 * The container's init script creates `<project>_username` for each name in
 * `POSTGRES_PROJECTS`, but only on an empty volume.
 */
@Injectable()
export class PostgresRolesService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly supervisor: SupervisorService,
  ) {}

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /** Runs a command inside the Postgres container. */
  private inContainer(...command: string[]): ExecutionResult {
    return this.execution.execute(
      ["docker", "exec", POSTGRES_CONTAINER, ...command],
      { timeout: QUERY_TIMEOUT },
    );
  }

  /** Waits for the server to accept TCP connections, which it does once set up. */
  private async isReady(): Promise<boolean> {
    for (let attempt = 0; attempt < POSTGRES_READINESS_ATTEMPTS; attempt += 1) {
      // As the database's user: probing as `root` logs a FATAL line each time.
      const result = this.inContainer(
        "sh",
        "-c",
        'exec pg_isready -h 127.0.0.1 -U "$POSTGRES_USER" -d "$POSTGRES_DB"',
      );

      // A daemon that stops answering would cost the limit at every attempt.
      if (result.status === 0 || result.timedOut) {
        return result.status === 0;
      }

      await this.supervisor.wait(1);
    }

    return false;
  }

  // 🌎 Public Methods

  /** Prints a line for each project without a role, changing nothing. */
  public async reportMissingRoles(): Promise<void> {
    if (!(await this.isReady())) {
      console.info(
        "⚠️  Postgres is not accepting connections, so its roles were not checked.",
      );

      return;
    }

    const projects = this.inContainer("printenv", "POSTGRES_PROJECTS");
    const roles = this.inContainer(
      "sh",
      "-c",
      'exec psql -v ON_ERROR_STOP=1 -U "$POSTGRES_USER" -d "$POSTGRES_DB" -tAc "SELECT rolname FROM pg_roles"',
    );
    const failed = [projects, roles].find((result) => result.status !== 0);

    if (failed !== undefined) {
      const reason =
        this.execution.stderrOf(failed).trim() ||
        "POSTGRES_PROJECTS is not set in the container";

      console.info(`⚠️  Could not check the Postgres roles: ${reason}`);

      return;
    }

    const existing = new Set(roles.stdout.split("\n"));

    for (const project of projects.stdout.split(/\s+/).filter(Boolean)) {
      if (!existing.has(`${project}_username`)) {
        console.info(
          `⚠️  Postgres has no role for ${project}. Run pnpm exec nx run persistence:postgres:recreate to create it, which erases all local data and may rebuild the image for about an hour.`,
        );
      }
    }
  }
}
