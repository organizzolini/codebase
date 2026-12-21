import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { SessionBranchNameGitService } from "./session-branch-name-git.service";

/** Runs git queries in the workspace root for the branch-name session check. */
@Module({
  controllers: [],
  exports: [SessionBranchNameGitService],
  imports: [ProcessesModule],
  providers: [SessionBranchNameGitService],
})
export class SessionBranchNameGitModule {}
