import { Module } from "@nestjs/common";

import { RunHistoryModule } from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { ViewRunCommand } from "./view-run.command";

/** Registers the `view-run` command; the run history reads the checkpoints from Postgres alone. */
@Module({
  controllers: [],
  exports: [ViewRunCommand],
  imports: [LoggerModule, RunHistoryModule],
  providers: [ViewRunCommand],
})
export class ViewRunModule {}
