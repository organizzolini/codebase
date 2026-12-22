import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { VerifyCodeqlService } from "./verify-codeql.service";

/**
 * CLI command that verifies GitHub CodeQL completed and succeeded for a pull
 * request commit. Reads `GITHUB_REPOSITORY`, `HEAD_SHA`, and
 * `PULL_REQUEST_AUTHOR` from the environment.
 */
@Command({
  description:
    "Verify CodeQL completed and succeeded for a pull request commit",
  name: "verify-codeql",
})
@Injectable()
export class VerifyCodeqlCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly verifyCodeqlService: VerifyCodeqlService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(VerifyCodeqlCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Runs CodeQL verification and sets the process exit code. */
  public async run(): Promise<void> {
    const verdict = await this.verifyCodeqlService.verify();

    if (verdict.kind === "fail") {
      console.error(`::error::${verdict.message}`);
      process.exitCode = 1;

      return;
    }

    console.info(verdict.message);
    process.exitCode = 0;
  }
}
