import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { DEFAULT_MAX, MAX_NUMBER } from "./ingest.constants";
import { IngestService } from "./ingest.service";

/**
 * Rebuilds enumerrans-db from enumerrans-core in one transaction. It never
 * prompts, so it runs unattended in CI and in a Kubernetes Job.
 */
@Command({
  description: "Rebuild enumerrans-db from enumerrans-core",
  name: "ingest",
})
@Injectable()
export class IngestCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly ingestService: IngestService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(IngestCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--max`, the largest number to ingest, as a whole number. */
  @Option({
    description: `Largest number to ingest, ${DEFAULT_MAX.toLocaleString("en-US")} by default, at most ${MAX_NUMBER.toLocaleString("en-US")}`,
    flags: "--max <n>",
  })
  parseMaximum(value: string): number {
    const maximum = Number(value);
    if (!/^[1-9][0-9]*$/.test(value) || maximum > MAX_NUMBER) {
      throw new RangeError(
        `--max must be a whole number from 1 to ${MAX_NUMBER.toLocaleString("en-US")}, got ${value}`,
      );
    }

    return maximum;
  }

  /** Ingests every number up to `--max`, or the default. */
  async run(
    _passedParameters: string[],
    options: { max?: number } = {},
  ): Promise<void> {
    await this.ingestService.ingest(options.max ?? DEFAULT_MAX);
  }
}
