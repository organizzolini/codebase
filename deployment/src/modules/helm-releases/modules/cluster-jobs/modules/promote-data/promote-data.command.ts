import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";
import { z } from "zod";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { ClusterJobsService } from "../../cluster-jobs.service";

import { promoteDataSchema } from "./promote-data.constants";

import type { PromoteDataOptions } from "./promote-data.types";

/**
 * CLI command that copies a project's staging database onto production inside
 * the cluster, through the `postgresql-sync` command its command line carries.
 */
@Command({
  description:
    "Copy a project's staging database onto its production one in the cluster, by merge or replace",
  name: "promote-data",
})
@Injectable()
export class PromoteDataCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly clusterJobs: ClusterJobsService,
    private readonly execution: ExecutionService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(PromoteDataCommand.name);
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
      "merge inserts new rows and updates changed ones, deleting none; replace drops production's tables and creates them again from staging",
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

  /** Collects each repeated `--table` into one list. */
  @Option({
    description:
      "Copy only this table; repeat for several. Without it, every table but the migrations",
    flags: "--table <name>",
  })
  public parseTable(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Starts the Job and prints how to follow it, or exits 1 saying why not. */
  public async run(
    _passedParameters: string[],
    options: PromoteDataOptions = {},
  ): Promise<void> {
    await Promise.resolve();
    try {
      const parsed = promoteDataSchema.safeParse(options);
      if (!parsed.success) throw new Error(z.prettifyError(parsed.error));
      const { dryRun, mode, project, table } = parsed.data;

      console.info(
        this.clusterJobs.start({
          arguments: [
            "postgresql-sync",
            `--project=${project}`,
            "--source=staging",
            "--target=production",
            `--mode=${mode}`,
            "--direct",
            "--refresh-views",
            ...table.map((name) => `--table=${name}`),
            ...(dryRun ? ["--dry-run"] : []),
          ],
          project,
          target: "production",
        }),
      );
    } catch (error: unknown) {
      console.error(this.execution.describeError(error));
      process.exitCode = 1;
    }
  }
}
