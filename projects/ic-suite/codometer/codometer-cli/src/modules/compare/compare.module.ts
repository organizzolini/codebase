import {
  ChangesModule as CodometerChangesModule,
  ComparisonModule,
  RunModule,
} from "@codometer/core";
import { ConfigurationModule } from "@codometer/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CompareCommand } from "./compare.command";

/** Wires the `compare` command that reports what a branch changed. */
@Module({
  controllers: [],
  exports: [CompareCommand],
  imports: [
    CodometerChangesModule,
    ComparisonModule,
    ConfigurationModule,
    LoggerModule,
    RunModule,
  ],
  providers: [CompareCommand],
})
export class CompareModule {}
