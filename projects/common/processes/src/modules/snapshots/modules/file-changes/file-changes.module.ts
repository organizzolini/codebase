import { Module } from "@nestjs/common";

import { SnapshotsModule } from "../../snapshots.module";

import { FileChangesService } from "./file-changes.service";

/** Provides the files a branch added, deleted, and modified, for a comparison of many projects. */
@Module({
  controllers: [],
  exports: [FileChangesService],
  imports: [SnapshotsModule],
  providers: [FileChangesService],
})
export class FileChangesModule {}
