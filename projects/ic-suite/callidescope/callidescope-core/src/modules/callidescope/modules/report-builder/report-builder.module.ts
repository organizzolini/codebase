import { Module } from "@nestjs/common";

import { GraphModule } from "../../../graph/graph.module";
import { SignaturesModule } from "../../../signatures/signatures.module";

import { ReportBuilderService } from "./report-builder.service";

/**
 * Provides the per-project reports a run's graph is scoped into.
 */
@Module({
  controllers: [],
  exports: [ReportBuilderService],
  imports: [GraphModule, SignaturesModule],
  providers: [ReportBuilderService],
})
export class ReportBuilderModule {}
