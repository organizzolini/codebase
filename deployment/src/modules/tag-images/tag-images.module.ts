import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";

import { TagImagesCommand } from "./tag-images.command";
import { TagImagesService } from "./tag-images.service";

/** Provides the command that writes a release's image tag into the Helm values. */
@Module({
  controllers: [],
  exports: [TagImagesCommand, TagImagesService],
  imports: [LoggerModule],
  providers: [TagImagesCommand, TagImagesService],
})
export class TagImagesModule {}
