import { Module } from "@nestjs/common";

import { ProcessesModule } from "@codebase/processes";

import { ReleaseGroupModule } from "../../../release-group/release-group.module";

import { ImageBuildFilesService } from "./image-build-files.service";

/** Provides the bump of images whose shared build files changed. */
@Module({
  controllers: [],
  exports: [ImageBuildFilesService],
  imports: [ProcessesModule, ReleaseGroupModule],
  providers: [ImageBuildFilesService],
})
export class ImageBuildFilesModule {}
