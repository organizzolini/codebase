import { RunModule } from "@coinagerie/core";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CollectCommand } from "./collect.command";

/**
 * Wires the `collect` command to the run it wraps. The command parses the
 * flags and sets the exit code.
 */
@Module({
  controllers: [],
  exports: [CollectCommand],
  imports: [LoggerModule, RunModule],
  providers: [CollectCommand],
})
export class CollectModule {}
