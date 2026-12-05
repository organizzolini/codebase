import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { PushImagesCommand } from "./push-images.command";
import { PushImagesService } from "./push-images.service";

/** Provides the command that pushes the images and writes their tags into the Helm values. */
@Module({
  controllers: [],
  exports: [PushImagesCommand, PushImagesService],
  imports: [LoggerModule, ProcessesModule],
  providers: [PushImagesCommand, PushImagesService],
})
export class PushImagesModule {}
