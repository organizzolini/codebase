import { Module } from "@nestjs/common";

import { MermaidReportService } from "./mermaid-report.service";

/**
 * Provides the mermaid rendering of call stacks.
 */
@Module({
  controllers: [],
  exports: [MermaidReportService],
  imports: [],
  providers: [MermaidReportService],
})
export class MermaidReportModule {}
