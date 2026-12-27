import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { GithubCliService } from "./github-cli.service";

/** Provides the GitHub CLI access that every compliance module reads through. */
@Module({
  controllers: [],
  exports: [GithubCliService],
  imports: [ProcessesModule],
  providers: [GithubCliService],
})
export class GithubCliModule {}
