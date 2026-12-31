import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";
import { z } from "zod";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { ClusterJobsService } from "../../cluster-jobs.service";

import { ingestDataSchema } from "./ingest-data.constants";

import type { IngestDataOptions } from "./ingest-data.types";

/**
 * CLI command that runs one command of a project's command line as a Job in the
 * cluster, writing the staging or production database it is told to.
 */
@Command({
  arguments: "[arguments...]",
  description:
    "Run a command of a project's command line in the cluster, against its staging or production database",
  name: "ingest-data",
})
@Injectable()
export class IngestDataCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly clusterJobs: ClusterJobsService,
    private readonly execution: ExecutionService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(IngestDataCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--project`, whose `<project>-cli` runs. */
  @Option({
    description: "The project whose command line to run, such as lexico",
    flags: "--project <name>",
  })
  public parseProject(value: string): string {
    return value;
  }

  /** Collects each repeated `--set` into one list. */
  @Option({
    description:
      "An environment variable the command reads a setting from, such as DRAW_EDGE_BUDGET=16; repeat for several",
    flags: "--set <NAME=value>",
  })
  public parseSet(value: string, previous: string[] = []): string[] {
    return [...previous, value];
  }

  /** Parses `--target`, which has no default, so every run names its database. */
  @Option({
    description: "The database to write: production or staging",
    flags: "--target <environment>",
  })
  public parseTarget(value: string): string {
    return value;
  }

  /** Starts the Job and prints how to follow it, or exits 1 saying why not. */
  public async run(
    passedParameters: string[],
    options: IngestDataOptions = {},
  ): Promise<void> {
    await Promise.resolve();
    try {
      const parsed = ingestDataSchema.safeParse({
        ...options,
        arguments: passedParameters,
      });
      if (!parsed.success) throw new Error(z.prettifyError(parsed.error));
      const { set, ...job } = parsed.data;

      console.info(
        this.clusterJobs.start({ ...job, settings: Object.fromEntries(set) }),
      );
    } catch (error: unknown) {
      console.error(this.execution.describeError(error));
      process.exitCode = 1;
    }
  }
}
