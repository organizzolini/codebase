import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { describeError } from "../../../process-runner/process-runner.utilities";

import { ImageTagsService } from "./image-tags.service";

/**
 * Writes each project's version as the image tag in its Helm values, after
 * semantic-release's `prepareCmd` pushed the images.
 *
 * `DRY_RUN=1` writes nothing. Exits 1 on any failure.
 */
@Command({
  description:
    "Write each project's version as the image tag in its Helm values file",
  name: "image-tags",
})
@Injectable()
export class ImageTagsCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly imageTagsService: ImageTagsService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(ImageTagsCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Writes the tags, and exits with the outcome. */
  public async run(): Promise<void> {
    await Promise.resolve();

    try {
      this.imageTagsService.run();
    } catch (error: unknown) {
      console.error(describeError(error));
      process.exitCode = 1;
    }
  }
}
