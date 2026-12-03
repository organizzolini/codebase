import { Module } from "@nestjs/common";

import { AffirmancyThreadsModule } from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { ThreadCommand } from "./thread.command";

/** Registers the `thread` command; the affirmancy threads service reads the checkpoints from Postgres alone. */
@Module({
  controllers: [],
  exports: [ThreadCommand],
  imports: [LoggerModule, AffirmancyThreadsModule],
  providers: [ThreadCommand],
})
export class ThreadModule {}
