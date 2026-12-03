import { Module } from "@nestjs/common";

import { ThreadsModule as AffirmancyThreadsModule } from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { InputModule } from "../../../input/input.module";

import { ThreadsCommand } from "./threads.command";

/** Registers the `threads` command; the affirmancy threads service reads the checkpoints from Postgres alone. */
@Module({
  controllers: [],
  exports: [ThreadsCommand],
  imports: [AffirmancyThreadsModule, InputModule, LoggerModule],
  providers: [ThreadsCommand],
})
export class ThreadsModule {}
