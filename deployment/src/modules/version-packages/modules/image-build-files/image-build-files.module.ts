import { Module } from "@nestjs/common";

import { ProcessRunnerModule } from "../../../process-runner/process-runner.module";
import { ReleaseGroupModule } from "../../../release-group/release-group.module";

import { ImageBuildFilesService } from "./image-build-files.service";

/** Provides the bump of images whose shared build files changed. */
@Module({
  controllers: [],
  exports: [ImageBuildFilesService],
  imports: [ProcessRunnerModule, ReleaseGroupModule],
  providers: [ImageBuildFilesService],
})
export class ImageBuildFilesModule {}
