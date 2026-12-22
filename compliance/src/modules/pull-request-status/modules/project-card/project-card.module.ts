import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { PullRequestGithubModule } from "../../../pull-request/modules/pull-request-github/pull-request-github.module";

import { ProjectCardService } from "./project-card.service";

/** Owns the status of a pull request's card on the organization project. */
@Module({
  controllers: [],
  exports: [ProjectCardService],
  imports: [ProcessesModule, PullRequestGithubModule],
  providers: [ProjectCardService],
})
export class ProjectCardModule {}
