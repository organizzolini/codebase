import { Module } from "@nestjs/common";

import { ThreadsModule } from "@codebase/affirmancy-core";
import { LoggerModule } from "@codebase/observability";

import { InputModule } from "../input/input.module";

import { ThreadCommand } from "./thread.command";

/** Registers the `thread` command; the affirmancy threads service reads the checkpoints from Postgres alone. */
@Module({
  controllers: [],
  exports: [ThreadCommand],
  imports: [InputModule, LoggerModule, ThreadsModule],
  providers: [ThreadCommand],
})
export class ThreadModule {}
