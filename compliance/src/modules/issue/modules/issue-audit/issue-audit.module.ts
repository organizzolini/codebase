import { Module } from "@nestjs/common";

import { IssueGithubModule } from "../issue-github/issue-github.module";
import { IssueMetadataModule } from "../issue-metadata/issue-metadata.module";

import { IssueAuditService } from "./issue-audit.service";
import { IssuePlanService } from "./issue-plan.service";

/** Provides the issue audit and the plan it derives. */
@Module({
  controllers: [],
  exports: [IssueAuditService, IssuePlanService],
  imports: [IssueGithubModule, IssueMetadataModule],
  providers: [IssueAuditService, IssuePlanService],
})
export class IssueAuditModule {}
