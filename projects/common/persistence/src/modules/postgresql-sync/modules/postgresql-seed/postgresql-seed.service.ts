import fs from "node:fs";
import path from "node:path";

import { Injectable } from "@nestjs/common";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import {
  missingKubeconfigMessage,
  nothingToLoadMessage,
  POSTGRESQL_SEED_KUBECONFIG_FILE,
  POSTGRESQL_SEED_OPTIONS_SCHEMA,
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
   * The filters with their placeholders filled. A template that names
   * `{maximum}` is left out without `--maximum`.
   * @throws PostgresqlSeedError for a limit no template names.
   */
  private limitsOf({
    end,
    filter,
    maximum,
    project,
    start,
  }: {
    end: string | undefined;
    filter: readonly string[];
    maximum: string | undefined;
    project: string;
    start: string | undefined;
  }): Pick<PostgresqlSeedPlan, "filters" | "period"> {
    const dated = filter.some((template) =>
      /\{(?:start|end)\}/u.test(template),
    );
    if (!dated && (start !== undefined || end !== undefined)) {
      throw new PostgresqlSeedError(`${project} has no date limit`);
    }
    const counted = filter.some((template) => template.includes("{maximum}"));
    if (!counted && maximum !== undefined) {
      throw new PostgresqlSeedError(`${project} has no --maximum limit`);
    }

    const period = dated ? this.periodOf(start, end) : undefined;
    const filters = filter
      .filter((template) => {
        return maximum !== undefined || !template.includes("{maximum}");
      })
      .map((template) =>
        template
          .replaceAll("{start}", period?.start ?? "")
          .replaceAll("{end}", period?.end ?? "")
          .replaceAll("{maximum}", maximum ?? ""),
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
   * `--start` to `--end`, else one month from `--start`, else this UTC month.
   * @throws PostgresqlSeedError when the dates are out of order.
   */
  private periodOf(
    start: string | undefined,
    end: string | undefined,
  ): { end: string; start: string } {
    if (end !== undefined && start === undefined) {
      throw new PostgresqlSeedError("--end needs --start");
    }

    const first = start ?? `${new Date().toISOString().slice(0, 7)}-01`;
    if (end !== undefined) {
      if (end < first) throw new PostgresqlSeedError("--end is before --start");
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

    const { end, filter, ingest, maximum, project, start, table } = parsed.data;
    return {
      ...this.limitsOf({ end, filter, maximum, project, start }),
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
