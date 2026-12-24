import { Inject, Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";
import { DataSource } from "typeorm";

import { inMeanderWriteTransaction } from "@codebase/meanderaw-db";
import { LoggerService } from "@codebase/observability";

import { PatternsService } from "./patterns.service";

/**
 * Rewrites the pattern views and links from the links already stored, so a changed definition needs no redraw.
 */
@Command({
  description:
    "Link each stored meander to the named patterns and store their views, in one transaction",
  name: "patterns",
})
@Injectable()
export class PatternsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly logger: LoggerService,
    @Inject(DataSource)
    private readonly dataSource: DataSource,
    @Inject(PatternsService)
    private readonly patternsService: PatternsService,
  ) {
    super();
    this.logger.setContext(PatternsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Runs the step in its own transaction. */
  async run(): Promise<void> {
    await inMeanderWriteTransaction(this.dataSource, async (manager) => {
      await this.patternsService.refreshTagsAndPatterns(manager);
    });

    this.logger.log("✨ Wrote the pattern views and links");
  }
}
