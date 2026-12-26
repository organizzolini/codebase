import { RunModule } from "@coinagerie/core";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { MeasureCommand } from "./measure.command";

/**
 * Wires the `measure` command to the run it wraps. The command parses the
 * flags and sets the exit code.
 */
@Module({
  controllers: [],
  exports: [MeasureCommand],
  imports: [LoggerModule, RunModule],
  providers: [MeasureCommand],
})
export class MeasureModule {}
