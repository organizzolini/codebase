import { Module } from "@nestjs/common";

import { LatinLibraryCrawlService } from "./latin-library-crawl.service";

/**
 * The link rules of The Latin Library crawl.
 */
@Module({
  controllers: [],
  exports: [LatinLibraryCrawlService],
  imports: [],
  providers: [LatinLibraryCrawlService],
})
export class LatinLibraryCrawlModule {}
