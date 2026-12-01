import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { ProcessRunnerModule } from "../process-runner/process-runner.module";

import { PushImagesCommand } from "./push-images.command";
import { PushImagesService } from "./push-images.service";

/** Provides the command that pushes the images and writes their tags into the Helm values. */
@Module({
  controllers: [],
  exports: [PushImagesCommand, PushImagesService],
  imports: [LoggerModule, ProcessRunnerModule],
  providers: [PushImagesCommand, PushImagesService],
})
export class PushImagesModule {}
