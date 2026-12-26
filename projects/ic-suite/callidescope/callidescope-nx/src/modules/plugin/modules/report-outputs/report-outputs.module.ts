import { ConfigurationModule } from "@callidescope/input";
import { Module } from "@nestjs/common";

import { ReportOutputsService } from "./report-outputs.service";

/** Names the report files a `write` run publishes. */
@Module({
  controllers: [],
  exports: [ReportOutputsService],
  imports: [ConfigurationModule],
  providers: [ReportOutputsService],
})
export class ReportOutputsModule {}
