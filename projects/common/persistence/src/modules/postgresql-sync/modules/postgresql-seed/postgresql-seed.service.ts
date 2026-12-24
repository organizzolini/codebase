import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import {
  missingKubeconfigMessage,
  nothingToLoadMessage,
  POSTGRESQL_SEED_DATE_SCHEMA,
  POSTGRESQL_SEED_KUBECONFIG_FILE,
  POSTGRESQL_SEED_OPTIONS_SCHEMA,
  POSTGRESQL_SEED_PLACEHOLDER,
  POSTGRESQL_SEED_SOURCE_SCHEMA,
  POSTGRESQL_SEED_SOURCE_VARIABLE,
  PostgresqlSeedError,
} from "./postgresql-seed.constants";

import type {
  PostgresqlSeedCommandOptions,
  PostgresqlSeedPlan,
} from "./postgresql-seed.types";

/**
 * Plans a seed from its options, and runs its steps, each an `nx run`, one at
 * a time: start Postgres, migrate, sync, and ingest.
 */
@Injectable()
export class PostgresqlSeedService {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly logger: LoggerService,
  ) {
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
   * The filters with each placeholder filled as a quoted SQL literal.
   * @throws PostgresqlSeedError for a limit or a placeholder without the other.
   */
  private limitsOf({
    filter,
    limit,
    project,
  }: {
    filter: readonly string[];
    limit: ReadonlyMap<string, string>;
    project: string;
  }): Pick<PostgresqlSeedPlan, "filters" | "period"> {
    const named = new Set(
      filter.flatMap((template) =>
        [...template.matchAll(POSTGRESQL_SEED_PLACEHOLDER)].map(
          ([, name = ""]) => name,
        ),
      ),
    );
    // `start` and `end` are one limit, the period.
    const dated = named.has("start") || named.has("end");
    if (dated) named.add("start").add("end");

    const unused = [...limit.keys()].find((name) => !named.has(name));
    if (unused !== undefined) {
      throw new PostgresqlSeedError(
        `--limit ${unused}: no --filter of ${project} names {${unused}}`,
      );
    }

    const period = dated
      ? this.periodOf(limit.get("start"), limit.get("end"))
      : undefined;
    const values = new Map([...limit, ...Object.entries(period ?? {})]);
    const filters = filter.map((template) =>
      template.replaceAll(
        POSTGRESQL_SEED_PLACEHOLDER,
        (placeholder, name: string, offset: number) => {
          // Inside a string, the value's own quotes would end it.
          if (template.slice(0, offset).split("'").length % 2 === 0) {
            throw new PostgresqlSeedError(
              `--filter ${template}: write ${placeholder} outside quotes`,
            );
          }
          const value = values.get(name);
          if (value === undefined) {
            throw new PostgresqlSeedError(
              `${project} needs --limit ${name}=<value>`,
            );
          }
          return `'${value}'`;
        },
      ),
    );
    return {
      filters,
      period: period && `${period.start} to ${period.end}`,
    };
  }

  /** The day before the same day a month after `first`, or before that month's last. */
  private monthAfter(first: string): string {
    const [year = 0, month = 0, day = 0] = first.split("-").map(Number);
    const length = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
    const next = Date.UTC(year, month, Math.min(day, length));
    return new Date(next - 86_400_000).toISOString().slice(0, 10);
  }

  /**
   * `start` to `end`, else one month from `start`, else this UTC month.
   * @throws PostgresqlSeedError when a date is bad or out of order.
   */
  private periodOf(
    start: string | undefined,
    end: string | undefined,
  ): { end: string; start: string } {
    for (const [name, date] of Object.entries({ end, start })) {
      if (
        date !== undefined &&
        !POSTGRESQL_SEED_DATE_SCHEMA.safeParse(date).success
      ) {
        throw new PostgresqlSeedError(
          `--limit ${name} must be a date, as YYYY-MM-DD`,
        );
      }
    }
    if (end !== undefined && start === undefined) {
      throw new PostgresqlSeedError("--limit end needs --limit start");
    }

    const first = start ?? `${new Date().toISOString().slice(0, 7)}-01`;
    if (end !== undefined) {
      if (end < first) {
        throw new PostgresqlSeedError("--limit end is before --limit start");
      }
      return { end, start: first };
    }

    return { end: this.monthAfter(first), start: first };
  }

  /**
   * One `nx run` of `target`, its output shown as it comes.
   * @throws PostgresqlSeedError when it fails.
   */
  private async runTarget(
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
    const { failure, status } = await this.execution.executeAsync(
      ["nx", "run", target, "--output-style=static", ...args],
      { env: environment, output: "inherit" },
    );
    if (status !== 0) {
      const reason = failure === undefined ? "" : `: ${failure.message}`;
      throw new PostgresqlSeedError(
        `Seed stopped: nx run ${target} failed${during}${reason}`,
      );
    }
  }

  // 🌎 Public Methods

  /**
   * Validates every option and the source.
   * @throws PostgresqlSeedError.
   */
  public plan(options: PostgresqlSeedCommandOptions): PostgresqlSeedPlan {
    const parsed = POSTGRESQL_SEED_OPTIONS_SCHEMA.safeParse(options);
    const source = POSTGRESQL_SEED_SOURCE_SCHEMA.safeParse(
      process.env[POSTGRESQL_SEED_SOURCE_VARIABLE],
    );
    if (!parsed.success || !source.success) {
      const issues = [parsed, source].flatMap(
        (result) => result.error?.issues ?? [],
      );
      throw new PostgresqlSeedError(
        issues.map(({ message }) => message).join("; "),
      );
    }

    const { filter, ingest, limit, project, table } = parsed.data;
    return {
      ...this.limitsOf({ filter, limit, project }),
      ingest,
      project,
      source: source.data,
      tables: table,
    };
  }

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

    await this.runTarget("installation:start:local-services");
    await this.runTarget("persistence:postgres-ensure");
    await this.runTarget(`${project}:migration:run`);

    if (source === undefined || kubeconfig === undefined) {
      this.logger.log(nothingToLoadMessage(project));
      return;
    }

    const during = period === undefined ? "" : `, loading ${period}`;
    this.logger.log(`🌱 Seeding ${project} from ${source}${during}`);
    await this.runTarget(`${project}:sync`, {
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
      await this.runTarget(`${project}:ingest`, {
        args: ["--", "--environment", "local"],
      });
    }
  }
}
