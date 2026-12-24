import { Module } from "@nestjs/common";

import { SearchMatchingService } from "./search-matching.service";

/** Provides the scoring of dictionary search matches. */
@Module({
  controllers: [],
  exports: [SearchMatchingService],
  imports: [],
  providers: [SearchMatchingService],
})
export class SearchMatchingModule {}
