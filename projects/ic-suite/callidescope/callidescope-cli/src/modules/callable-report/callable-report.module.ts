import { AddressLookupModule } from "@callidescope/core";
import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { CallableReportService } from "./callable-report.service";

/**
 * NestJS module that provides the report the `breadth` and `depth` commands share.
 */
@Module({
  controllers: [],
  exports: [CallableReportService],
  imports: [AddressLookupModule, ConfigurationModule, LoggerModule],
  providers: [CallableReportService],
})
export class CallableReportModule {}
