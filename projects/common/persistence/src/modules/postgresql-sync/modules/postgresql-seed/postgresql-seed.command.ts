import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { POSTGRESQL_SEED_DESCRIPTION } from "./postgresql-seed.constants";
import { PostgresqlSeedService } from "./postgresql-seed.service";

import type { PostgresqlSeedCommandOptions } from "./postgresql-seed.types";

/**
 * Migrates a database project's local database, then loads the production rows
 * its `--filter` templates allow. Dates, `--maximum`, and `--project` are
 * validated first. `--filter` and `--table` are the caller's own, and reach a
 * shell unchecked.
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
    await this.seed.run(this.seed.plan(options));
  }
}
