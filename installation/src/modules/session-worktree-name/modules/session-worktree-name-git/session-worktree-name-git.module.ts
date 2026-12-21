import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { SessionWorktreeNameGitService } from "./session-worktree-name-git.service";

/** Runs git queries in the workspace root for the worktree-name session check. */
@Module({
  controllers: [],
  exports: [SessionWorktreeNameGitService],
  imports: [ProcessesModule],
  providers: [SessionWorktreeNameGitService],
})
export class SessionWorktreeNameGitModule {}
