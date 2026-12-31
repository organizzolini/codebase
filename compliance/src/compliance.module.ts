import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { AuditFilesModule } from "./modules/audit-files/audit-files.module";
import { IssueModule } from "./modules/issue/issue.module";
import { OrganizationProjectModule } from "./modules/organization-project/organization-project.module";
import { PullRequestStatusModule } from "./modules/pull-request-status/pull-request-status.module";
import { PullRequestTemplateModule } from "./modules/pull-request-template/pull-request-template.module";
import { PullRequestModule } from "./modules/pull-request/pull-request.module";

/**
 * Root NestJS application module, named for the project: `ComplianceModule`.
 */
@Module({
  imports: [
    AuditFilesModule,
    DiscoveryModule,
    IssueModule,
    LoggerModule,
    OrganizationProjectModule,
    PullRequestModule,
    PullRequestStatusModule,
    PullRequestTemplateModule,
  ],
})
export class ComplianceModule {}
