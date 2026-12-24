import {
  ChangesModule as CodometerChangesModule,
  RunModule,
} from "@codometer/core";
import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ChangesCommand } from "./changes.command";

/** Wires the `changes` command that reports what a branch changed. */
@Module({
  controllers: [],
  exports: [ChangesCommand],
  imports: [
    CodometerChangesModule,
    ConfigurationModule,
    LoggerModule,
    RunModule,
  ],
  providers: [ChangesCommand],
})
export class ChangesModule {}
