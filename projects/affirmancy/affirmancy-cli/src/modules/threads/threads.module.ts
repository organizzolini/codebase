import { Module } from "@nestjs/common";

import { AffirmancyThreadsModule } from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { ThreadsCommand } from "./threads.command";

/** Registers the `threads` command; the affirmancy threads service reads the checkpoints from Postgres alone. */
@Module({
  controllers: [],
  exports: [ThreadsCommand],
  imports: [LoggerModule, AffirmancyThreadsModule],
  providers: [ThreadsCommand],
})
export class ThreadsModule {}
