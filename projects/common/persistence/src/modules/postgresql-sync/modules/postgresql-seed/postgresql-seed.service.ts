import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";

import {
  missingKubeconfigMessage,
  nothingToLoadMessage,
  POSTGRESQL_SEED_KUBECONFIG_FILE,
  PostgresqlSeedError,
} from "./postgresql-seed.constants";

import type { PostgresqlSeedPlan } from "./postgresql-seed.types";

/**
 * Runs a seed's steps, each an `nx run`, one at a time, stopping at the first
 * that fails: start Postgres, migrate, sync, and ingest.
 */
@Injectable()
export class PostgresqlSeedService {
  // 🏗 Dependency Injection

  constructor(private readonly logger: LoggerService) {
    this.logger.setContext(PostgresqlSeedService.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  /**
   * The kubeconfig the sync reads, checked before the slow steps.
   * @throws PostgresqlSeedError when no file of it exists.
   */
  private kubeconfig(): string {
    const file =
      process.env["KUBECONFIG"] ||
      path.join(process.cwd(), POSTGRESQL_SEED_KUBECONFIG_FILE);
    if (!file.split(path.delimiter).some((entry) => fs.existsSync(entry))) {
      throw new PostgresqlSeedError(missingKubeconfigMessage(file));
    }
    return file;
  }

  /**
   * One `nx run` of `target`, its output shown as it comes.
   * @throws PostgresqlSeedError when it fails.
   */
  private async nx(
    target: string,
    {
      args = [],
      during = "",
      environment = {},
    }: {
      args?: readonly string[];
      during?: string;
      environment?: Readonly<Record<string, string>>;
    } = {},
  ): Promise<void> {
    const code = await new Promise<null | number>((resolve, reject) => {
      const child = spawn(
        "nx",
        ["run", target, "--output-style=static", ...args],
        {
          env: { ...process.env, ...environment },
          stdio: "inherit",
        },
      );
      child.once("error", reject);
      child.once("close", resolve);
    });
    if (code !== 0) {
      throw new PostgresqlSeedError(
        `Seed stopped: nx run ${target} failed${during}`,
      );
    }
  }

  // 🌎 Public Methods

  /**
   * Runs the plan's steps.
   * @throws PostgresqlSeedError.
   */
  async run({
    filters,
    ingest,
    period,
    project,
    source,
    tables,
  }: PostgresqlSeedPlan): Promise<void> {
    const kubeconfig = source === undefined ? undefined : this.kubeconfig();

    await this.nx("installation:start:local-services");
    await this.nx("persistence:postgres-ensure");
    await this.nx(`${project}:migration:run`);

    if (source === undefined || kubeconfig === undefined) {
      this.logger.log(nothingToLoadMessage(project));
      return;
    }

    const during = period === undefined ? "" : `, loading ${period}`;
    this.logger.log(`🌱 Seeding ${project} from ${source}${during}`);
    await this.nx(`${project}:sync`, {
      args: [
        "--",
        "--source",
        source,
        "--target",
        "local",
        "--refresh-views",
        ...tables.flatMap((table) => ["--table", table]),
        ...filters.flatMap((filter) => ["--filter", filter]),
      ],
      during,
      environment: { KUBECONFIG: kubeconfig },
    });

    if (ingest) {
      await this.nx(`${project}:ingest`, {
        args: ["--", "--environment", "local"],
      });
    }
  }
}
