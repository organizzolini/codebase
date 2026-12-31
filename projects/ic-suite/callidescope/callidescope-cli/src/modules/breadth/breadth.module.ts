import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CallableReportModule } from "../callable-report/callable-report.module";

import { BreadthCommand } from "./breadth.command";

/**
 * NestJS module that wires the `breadth` command.
 */
@Module({
  controllers: [],
  exports: [BreadthCommand],
  imports: [CallableReportModule, ConfigurationModule, LoggerModule],
  providers: [BreadthCommand],
})
export class BreadthModule {}
