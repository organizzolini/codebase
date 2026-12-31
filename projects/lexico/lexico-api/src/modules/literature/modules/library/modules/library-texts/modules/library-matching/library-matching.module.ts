import { Module } from "@nestjs/common";

import { LibraryMatchingService } from "./library-matching.service";

/**
 * Finds what a search matched in the words shown.
 */
@Module({
  controllers: [],
  exports: [LibraryMatchingService],
  imports: [],
  providers: [LibraryMatchingService],
})
export class LibraryMatchingModule {}
