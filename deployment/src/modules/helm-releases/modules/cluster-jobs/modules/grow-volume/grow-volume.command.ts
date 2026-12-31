import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";
import { z } from "zod";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { GrowVolumeService } from "./grow-volume.service";

import type { GrowVolumeOptions } from "./grow-volume.types";

/**
 * CLI command that takes a larger Postgres volume into use, which stops every
 * project's database for some minutes.
 */
@Command({
  description:
    "Grow the shared Postgres volume to the size Argo CD applied, stopping every project's database for some minutes",
  name: "grow-volume",
})
@Injectable()
export class GrowVolumeCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly growVolume: GrowVolumeService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(GrowVolumeCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--dry-run`, which stops nothing. */
  @Option({
    description: "Only check whether the volume can grow, and stop nothing",
    flags: "--dry-run",
  })
  public parseDryRun(): boolean {
    return true;
  }

  /** Grows the volume and prints its size, or exits 1 saying why not. */
  public async run(
    _passedParameters: string[],
    { dryRun = false }: GrowVolumeOptions = {},
  ): Promise<void> {
    await Promise.resolve();
    try {
      console.info(this.growVolume.grow(dryRun));
    } catch (error: unknown) {
      console.error(
        error instanceof z.ZodError
          ? z.prettifyError(error)
          : this.execution.describeError(error),
      );
      process.exitCode = 1;
    }
  }
}
