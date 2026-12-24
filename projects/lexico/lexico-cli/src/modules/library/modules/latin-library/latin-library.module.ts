import { Module } from "@nestjs/common";

import { LibrarySourcesModule } from "../library-sources/library-sources.module";

import { LatinLibraryCommand } from "./latin-library.command";

/**
 * TODO: Document the latinLibrary module.
 */
@Module({
  controllers: [],
  exports: [LatinLibraryCommand],
  imports: [LibrarySourcesModule],
  providers: [LatinLibraryCommand],
})
export class LatinLibraryModule {}
