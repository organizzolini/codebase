import { Injectable } from "@nestjs/common";
import { Command, CommandRunner, Option } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { TagCodebaseService } from "./tag-codebase.service";

import type { TagCodebaseOptions } from "./tag-codebase.types";

/**
 * CLI command that commits what the release steps wrote and tags and releases
 * the codebase, as the 🔖 Tag Codebase release step.
 *
 * Reads `GITHUB_REPOSITORY` and `GITHUB_SHA`, and `GITHUB_TOKEN` through `gh`.
 * Exits 1 on any failure, else 0. With `--dry-run` it only previews.
 */
@Command({
  description:
    "Version the codebase with semantic-release, commit the release, and tag the merged commit",
  name: "tag-codebase",
})
@Injectable()
export class TagCodebaseCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
    private readonly tagCodebaseService: TagCodebaseService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(TagCodebaseCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Parses `--dry-run`, which previews the release instead of making it. */
  @Option({
    description:
      "Preview the release without tagging, committing or publishing",
    flags: "--dry-run",
  })
  public parseDryRun(): boolean {
    return true;
  }

  /** Releases the codebase, and exits with the outcome. */
  public async run(
    _passedParameters: string[],
    options: TagCodebaseOptions = {},
  ): Promise<void> {
    try {
      process.exitCode = await this.tagCodebaseService.run(options);
    } catch (error: unknown) {
      console.error(this.execution.describeError(error));
      process.exitCode = 1;
    }
  }
}
