import { Module } from "@nestjs/common";

import { HashedFilesService } from "./hashed-files.service";

/** Provides whether a target hashes a file. */
@Module({
  controllers: [],
  exports: [HashedFilesService],
  imports: [],
  providers: [HashedFilesService],
})
export class HashedFilesModule {}
