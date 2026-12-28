import { Module } from "@nestjs/common";

import { HashedFilesModule } from "../hashed-files/hashed-files.module";
import { WrittenFilesModule } from "../written-files/written-files.module";

import { TargetsService } from "./targets.service";

/** Provides the inferred targets of a project. */
@Module({
  controllers: [],
  exports: [TargetsService],
  imports: [HashedFilesModule, WrittenFilesModule],
  providers: [TargetsService],
})
export class TargetsModule {}
