import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { describeError } from "../process-runner/process-runner.utilities";

import { TagImagesService } from "./tag-images.service";

/**
 * Writes each project's version as the image tag in its Helm values, after
 * semantic-release's `prepareCmd` pushed the images.
 *
 * `DRY_RUN=1` writes nothing. Exits 1 on any failure.
 */
@Command({
  description:
    "Write each project's version as the image tag in its Helm values file",
  name: "tag-images",
})
@Injectable()
export class TagImagesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly tagImagesService: TagImagesService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(TagImagesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Writes the tags, and exits with the outcome. */
  public async run(): Promise<void> {
    await Promise.resolve();

    try {
      this.tagImagesService.run();
    } catch (error: unknown) {
      console.error(describeError(error));
      process.exitCode = 1;
    }
  }
}
