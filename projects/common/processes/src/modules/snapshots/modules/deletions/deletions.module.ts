import { Module } from "@nestjs/common";

import { SnapshotsModule } from "../../snapshots.module";

import { DeletionsService } from "./deletions.service";

/** Provides the files a branch deleted, for a comparison of many projects. */
@Module({
  controllers: [],
  exports: [DeletionsService],
  imports: [SnapshotsModule],
  providers: [DeletionsService],
})
export class DeletionsModule {}
