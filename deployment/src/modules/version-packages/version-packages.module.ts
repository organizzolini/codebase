import { Module } from "@nestjs/common";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";

import { MainTipModule } from "../main-tip/main-tip.module";
import { TagPackagesModule } from "../tag-packages/tag-packages.module";

import { ImageBuildFilesModule } from "./modules/image-build-files/image-build-files.module";
import { VersionPackagesCommand } from "./version-packages.command";
import { VersionPackagesService } from "./version-packages.service";

/** Provides the command that versions the release group's packages. */
@Module({
  controllers: [],
  exports: [VersionPackagesCommand, VersionPackagesService],
  imports: [
    ImageBuildFilesModule,
    LoggerModule,
    MainTipModule,
    ProcessesModule,
    TagPackagesModule,
  ],
  providers: [VersionPackagesCommand, VersionPackagesService],
})
export class VersionPackagesModule {}
