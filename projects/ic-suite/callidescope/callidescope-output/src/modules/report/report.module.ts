import { Module } from "@nestjs/common";

import { MarkdownReportService } from "./markdown-report.service";
import { MermaidReportModule } from "./modules/mermaid-report/mermaid-report.module";
import { WorkspaceReportModule } from "./modules/workspace-report/workspace-report.module";
import { ReportService } from "./report.service";

/**
 * Provides the terminal rendering of one run's findings.
 */
@Module({
  controllers: [],
  exports: [
    MarkdownReportService,
    MermaidReportModule,
    ReportService,
    WorkspaceReportModule,
  ],
  imports: [MermaidReportModule, WorkspaceReportModule],
  providers: [MarkdownReportService, ReportService],
})
export class ReportModule {}
