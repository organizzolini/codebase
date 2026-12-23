import { Injectable } from "@nestjs/common";
import { Command, CommandRunner } from "nest-commander";

import { LoggerService } from "@codebase/observability";
import { ExecutionService } from "@codebase/processes";

import { PushImagesService } from "./push-images.service";

/**
 * Pushes the images not yet released, then writes each project's version as
 * the image tag in its Helm values, before the codebase release commits them.
 *
 * Steps aside when `main` moved. `DRY_RUN=1` pushes and writes nothing. Exits
 * with the push's code, or 1 on any other failure.
 */
@Command({
  description:
    "Push the images not yet released, then write each project's version as the image tag in its Helm values file, keeping the tag of an image whose declared inputs are unchanged",
  name: "push-images",
})
@Injectable()
export class PushImagesCommand extends CommandRunner {
  // 🏗 Dependency Injection

  constructor(
    private readonly execution: ExecutionService,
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
    try {
      process.exitCode = await this.pushImagesService.run();
    } catch (error: unknown) {
      console.error(this.execution.describeError(error));
      process.exitCode = 1;
    }
  }
}
