import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";

import { describeError } from "../process-runner/process-runner.utilities";

import { PushImagesService } from "./push-images.service";

/**
 * Pushes the images the registry lacks, then writes each project's version as
 * the image tag in its Helm values. Runs in semantic-release's `prepareCmd`, so
 * images are pushed only when the codebase releases.
 *
 * `DRY_RUN=1` pushes and writes nothing. Exits with the push's code, or 1 on
 * any other failure.
 */
@Command({
  description:
    "Push the images the registry lacks, then write each project's version as the image tag in its Helm values file",
  name: "push-images",
})
@Injectable()
export class PushImagesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly pushImagesService: PushImagesService,
    private readonly logger: LoggerService,
  ) {
    super();
    this.logger.setContext(PushImagesCommand.name);
  }

  // 🔐 Private Fields

  // 🔑 Public Fields

  // 🔏 Private Methods

  // 🌎 Public Methods

  /** Pushes and tags, and exits with the outcome. */
  public async run(): Promise<void> {
    await Promise.resolve();

    try {
      process.exitCode = this.pushImagesService.run();
    } catch (error: unknown) {
      console.error(describeError(error));
      process.exitCode = 1;
    }
  }
}
