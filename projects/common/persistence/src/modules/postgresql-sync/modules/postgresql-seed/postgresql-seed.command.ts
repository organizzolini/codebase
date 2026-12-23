import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import {
  POSTGRESQL_SEED_DESCRIPTION,
  POSTGRESQL_SEED_OPTIONS_SCHEMA,
  POSTGRESQL_SEED_SOURCE_SCHEMA,
  POSTGRESQL_SEED_SOURCE_VARIABLE,
  PostgresqlSeedError,
} from "./postgresql-seed.constants";
import { PostgresqlSeedService } from "./postgresql-seed.service";

import type {
  PostgresqlSeedCommandOptions,
  PostgresqlSeedPlan,
} from "./postgresql-seed.types";

/**
 * Migrates a database project's local database, then loads the production rows
 * its `--filter` templates allow. Every option is validated before any step
 * runs, since the values reach a shell and a SQL condition.
 */
@Command({
  description: POSTGRESQL_SEED_DESCRIPTION,
  name: "postgresql-seed",
})
@Injectable()
export class PostgresqlSeedCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    private readonly seed: PostgresqlSeedService,
  ) {
    super();
    this.logger.setContext(PostgresqlSeedCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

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
   * Validates every option and the source.
   * @throws PostgresqlSeedError.
   */
  private plan(options: PostgresqlSeedCommandOptions): PostgresqlSeedPlan {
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

  // 🌎 Public Methods

  /** Parses `--end`, the last day to load. */
  @Option({
    description:
      "The last day to load, as YYYY-MM-DD; needs --start, without which the current UTC month loads",
    flags: "--end <date>",
  })
  parseEnd(value: string): string {
    return value;
  }

  /** Collects each repeated `--filter` template into one list. */
  @Option({
    description:
      "A sync --filter, <table>=<condition>, in which {start}, {end}, and {maximum} are filled; repeat for several tables",
    flags: "--filter <table=condition>",
  })
  parseFilter(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses `--ingest`, which refreshes the analytical copies. */
  @Option({
    description:
      "Afterwards, run the project's ingest target against the local database",
    flags: "--ingest",
  })
  parseIngest(): boolean {
    return true;
  }

  /** Parses `--maximum`. */
  @Option({
    description: "The largest value to load, a whole number",
    flags: "--maximum <number>",
  })
  parseMaximum(value: string): string {
    return value;
  }

  /** Parses `--project`, the Nx database project. */
  @Option({
    description: "The database project to seed, e.g. caelundas-db",
    flags: "--project <name>",
  })
  parseProject(value: string): string {
    return value;
  }

  /** Parses `--start`, the first day to load. */
  @Option({
    description:
      "The first day to load, as YYYY-MM-DD; without --end, one month from it",
    flags: "--start <date>",
  })
  parseStart(value: string): string {
    return value;
  }

  /** Collects each repeated `--table` into one list. */
  @Option({
    description: "Sync only this table; repeat for several",
    flags: "--table <name>",
  })
  parseTable(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Seeds the project as the options say. */
  async run(
    _passedParameters: string[],
    options: PostgresqlSeedCommandOptions,
  ): Promise<void> {
    await this.seed.run(this.plan(options));
  }
}
