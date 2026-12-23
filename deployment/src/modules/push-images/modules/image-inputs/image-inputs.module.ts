import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { ImageInputsService } from "./image-inputs.service";

/** Provides the check of whether an image's declared inputs changed. */
@Module({
  controllers: [],
  exports: [ImageInputsService],
  imports: [ProcessesModule],
  providers: [ImageInputsService],
})
export class ImageInputsModule {}
