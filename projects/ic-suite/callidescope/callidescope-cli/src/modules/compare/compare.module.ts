import { BranchComparisonModule } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { ComparisonReportModule } from "@callidescope/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ComparisonDeliveryModule } from "@codebase/processes";

import { CompareCommand } from "./compare.command";

/**
 * NestJS module that wires the `compare` command.
 */
@Module({
  controllers: [],
  exports: [CompareCommand],
  imports: [
    BranchComparisonModule,
    ComparisonDeliveryModule,
    ComparisonReportModule,
    ConfigurationModule,
    LoggerModule,
  ],
  providers: [CompareCommand],
})
export class CompareModule {}
