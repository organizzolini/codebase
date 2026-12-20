import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { VerifyCodeqlCommand } from "./verify-codeql.command";
import { VerifyCodeqlService } from "./verify-codeql.service";

/** Provides the command that verifies CodeQL passed for a pull request commit. */
@Module({
  controllers: [],
  exports: [VerifyCodeqlCommand, VerifyCodeqlService],
  imports: [LoggerModule, ProcessesModule],
  providers: [VerifyCodeqlCommand, VerifyCodeqlService],
})
export class VerifyCodeqlModule {}
