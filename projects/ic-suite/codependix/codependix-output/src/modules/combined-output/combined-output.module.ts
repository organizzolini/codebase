import { Module } from "@nestjs/common";

import { AnchorsModule } from "../anchors/anchors.module";
import { BoundaryReportModule } from "../boundary-report/boundary-report.module";

import { CombinedOutputService } from "./combined-output.service";

/** Provides the combined JSON/Markdown output and `--format` console pass. */
@Module({
  controllers: [],
  exports: [CombinedOutputService],
  imports: [AnchorsModule, BoundaryReportModule],
  providers: [CombinedOutputService],
})
export class CombinedOutputModule {}
