import { Module } from "@nestjs/common";

import { RunHistoryModule } from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { ListRunsCommand } from "./list-runs.command";

/** Registers the `list-runs` command; the run history reads the checkpoints from Postgres alone. */
@Module({
  controllers: [],
  exports: [ListRunsCommand],
  imports: [LoggerModule, RunHistoryModule],
  providers: [ListRunsCommand],
})
export class ListRunsModule {}
