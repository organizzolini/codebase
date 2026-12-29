import { Module } from "@nestjs/common";

import { GithubCliModule } from "../../../github-cli/github-cli.module";
import { IssueModule } from "../../../issue/issue.module";
import { PullRequestBodyModule } from "../pull-request-body/pull-request-body.module";

import { PullRequestDescendantIssuesModule } from "./modules/pull-request-descendant-issues/pull-request-descendant-issues.module";
import { PullRequestAncestorIssuesService } from "./pull-request-ancestor-issues.service";
import { PullRequestLinkedIssuesService } from "./pull-request-linked-issues.service";

/** Provides the issues a pull request links, above and below. */
@Module({
  controllers: [],
  exports: [PullRequestLinkedIssuesService, PullRequestAncestorIssuesService],
  imports: [
    IssueModule,
    PullRequestBodyModule,
    PullRequestDescendantIssuesModule,
    GithubCliModule,
  ],
  providers: [PullRequestLinkedIssuesService, PullRequestAncestorIssuesService],
})
export class PullRequestLinkedIssuesModule {}
