import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CallableReportModule } from "../callable-report/callable-report.module";

import { DepthCommand } from "./depth.command";

/**
 * NestJS module that wires the `depth` command.
 */
@Module({
  controllers: [],
  exports: [DepthCommand],
  imports: [CallableReportModule, ConfigurationModule, LoggerModule],
  providers: [DepthCommand],
})
export class DepthModule {}
