import { Module } from "@nestjs/common";

import { IssueModule } from "../../../issue/issue.module";
import { PullRequestBodyModule } from "../pull-request-body/pull-request-body.module";
import { PullRequestGithubModule } from "../pull-request-github/pull-request-github.module";

import { PullRequestAncestorIssuesService } from "./pull-request-ancestor-issues.service";
import { PullRequestDescendantIssuesService } from "./pull-request-descendant-issues.service";
import { PullRequestLinkedIssuesService } from "./pull-request-linked-issues.service";

/** Provides the issues a pull request links, above and below. */
@Module({
  controllers: [],
  exports: [
    PullRequestLinkedIssuesService,
    PullRequestAncestorIssuesService,
    PullRequestDescendantIssuesService,
  ],
  imports: [IssueModule, PullRequestBodyModule, PullRequestGithubModule],
  providers: [
    PullRequestLinkedIssuesService,
    PullRequestAncestorIssuesService,
    PullRequestDescendantIssuesService,
  ],
})
export class PullRequestLinkedIssuesModule {}
