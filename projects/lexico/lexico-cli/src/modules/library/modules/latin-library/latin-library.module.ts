import { Module } from "@nestjs/common";

import { LibrarySourcesModule } from "../library-sources/library-sources.module";

import { LatinLibraryCommand } from "./latin-library.command";
import { LatinLibraryCrawlModule } from "./modules/latin-library-crawl/latin-library-crawl.module";

/**
 * TODO: Document the latinLibrary module.
 */
@Module({
  controllers: [],
  exports: [LatinLibraryCommand],
  imports: [LatinLibraryCrawlModule, LibrarySourcesModule],
  providers: [LatinLibraryCommand],
})
export class LatinLibraryModule {}
