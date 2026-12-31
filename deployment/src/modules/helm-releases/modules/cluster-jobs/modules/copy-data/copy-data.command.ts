import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";
import { z } from "zod";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { ClusterJobsService } from "../../cluster-jobs.service";

import { copyDataSchema, DRY_RUN_MESSAGE } from "./copy-data.constants";

import type { CopyDataOptions } from "./copy-data.types";

/**
 * CLI command that copies a project's staging database onto production, or
 * the reverse, inside the cluster, through the `postgresql-sync` command its command line carries.
 */
@Command({
  description:
    "Copy a project's staging database onto its production one in the cluster, or the reverse, by merge or replace",
  name: "copy-data",
})
@Injectable()
export class CopyDataCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly clusterJobs: ClusterJobsService,
    private readonly execution: ExecutionService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(CopyDataCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--dry-run`, which writes nothing. */
  @Option({
    description: "Log what the copy would change, and write nothing",
    flags: "--dry-run",
  })
  public parseDryRun(): boolean {
    return true;
  }

  /** Parses `--mode`, which has no default, so no run replaces by accident. */
  @Option({
    description:
      "merge inserts new rows and updates changed ones, deleting none; replace drops the target's tables and creates them again from the source",
    flags: "--mode <mode>",
  })
  public parseMode(value: string): string {
    return value;
  }

  /** Parses `--project`, whose databases are copied. */
  @Option({
    description: "The project whose database to copy, such as lexico",
    flags: "--project <name>",
  })
  public parseProject(value: string): string {
    return value;
  }

  /** Parses `--source`, the database to read. */
  @Option({
    description: "The database to read: production or staging",
    flags: "--source <environment>",
  })
  public parseSource(value: string): string {
    return value;
  }

  /** Collects each repeated `--table` into one list. */
  @Option({
    description:
      "Copy only this table; repeat for several. Without it, every table but the migrations",
    flags: "--table <name>",
  })
  public parseTable(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses `--target`, which has no default, so no run writes production by accident. */
  @Option({
    description: "The database to write: the other one",
    flags: "--target <environment>",
  })
  public parseTarget(value: string): string {
    return value;
  }

  /** Starts the Job and prints how to follow it, or exits 1 saying why not. */
  public async run(
    _passedParameters: string[],
    options: CopyDataOptions = {},
  ): Promise<void> {
    await Promise.resolve();
    try {
      const parsed = copyDataSchema.safeParse(options);
      if (!parsed.success) throw new Error(z.prettifyError(parsed.error));
      const { dryRun, mode, project, source, table, target } = parsed.data;

      console.info(
        this.clusterJobs.start({
          arguments: [
            "postgresql-sync",
            `--project=${project}`,
            `--source=${source}`,
            `--target=${target}`,
            `--mode=${mode}`,
            "--direct",
            "--refresh-views",
            ...table.map((name) => `--table=${name}`),
            ...(dryRun ? ["--dry-run"] : []),
          ],
          project,
          target,
        }),
      );
      if (dryRun) console.info(`\n${DRY_RUN_MESSAGE}`);
    } catch (error: unknown) {
      console.error(this.execution.describeError(error));
      process.exitCode = 1;
    }
  }
}
