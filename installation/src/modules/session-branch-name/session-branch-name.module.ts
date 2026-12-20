import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { SessionBranchNameGitModule } from "./modules/session-branch-name-git/session-branch-name-git.module";
import { SessionBranchNameCommand } from "./session-branch-name.command";
import { SessionBranchNameService } from "./session-branch-name.service";

/**
 * Provides the session-branch-name command, which the branch-name session
 * hook runs to judge the checked-out branch.
 */
@Module({
  controllers: [],
  exports: [SessionBranchNameCommand, SessionBranchNameService],
  imports: [LoggerModule, SessionBranchNameGitModule],
  providers: [SessionBranchNameCommand, SessionBranchNameService],
})
export class SessionBranchNameModule {}
