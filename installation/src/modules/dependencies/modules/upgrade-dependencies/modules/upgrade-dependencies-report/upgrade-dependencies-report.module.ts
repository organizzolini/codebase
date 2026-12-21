import { Module } from "@nestjs/common";

import { UpgradeDependenciesReportService } from "./upgrade-dependencies-report.service";

/** Provides pull-request body rendering and warning extraction for weekly dependency upgrades. */
@Module({
  controllers: [],
  exports: [UpgradeDependenciesReportService],
  imports: [],
  providers: [UpgradeDependenciesReportService],
})
export class UpgradeDependenciesReportModule {}
