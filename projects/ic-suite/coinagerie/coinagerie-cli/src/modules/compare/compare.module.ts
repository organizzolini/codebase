import { BranchComparisonModule } from "@coinagerie/core";
import { ComparisonReportModule } from "@coinagerie/output";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ComparisonDeliveryModule } from "@codebase/processes";

import { CompareCommand } from "./compare.command";

/**
 * Wires the `compare` command to the comparison, its report, and its delivery.
 */
@Module({
  controllers: [],
  exports: [CompareCommand],
  imports: [
    BranchComparisonModule,
    ComparisonDeliveryModule,
    ComparisonReportModule,
    LoggerModule,
  ],
  providers: [CompareCommand],
})
export class CompareModule {}
