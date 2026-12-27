import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { IssueReportService } from "./issue-report.service";
import { IssueCommand } from "./issue.command";
import { IssueAssigningModule } from "./modules/issue-assigning/issue-assigning.module";
import { IssueAuditModule } from "./modules/issue-audit/issue-audit.module";
import { IssueFieldsModule } from "./modules/issue-fields/issue-fields.module";
import { IssueHierarchyModule } from "./modules/issue-hierarchy/issue-hierarchy.module";
import { IssueLabelsModule } from "./modules/issue-labels/issue-labels.module";
import { IssueMetadataModule } from "./modules/issue-metadata/issue-metadata.module";
import { StepSummaryModule } from "./modules/step-summary/step-summary.module";

/** Provides the issue compliance command and the services behind it. */
@Module({
  controllers: [],
  exports: [
    IssueCommand,
    IssueFieldsModule,
    IssueHierarchyModule,
    IssueMetadataModule,
  ],
  imports: [
    IssueAssigningModule,
    IssueAuditModule,
    IssueFieldsModule,
    IssueHierarchyModule,
    IssueLabelsModule,
    IssueMetadataModule,
    LoggerModule,
    StepSummaryModule,
  ],
  providers: [IssueCommand, IssueReportService],
})
export class IssueModule {}
