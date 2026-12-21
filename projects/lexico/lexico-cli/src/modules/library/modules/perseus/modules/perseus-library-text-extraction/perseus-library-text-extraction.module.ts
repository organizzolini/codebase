import { Module } from "@nestjs/common";

import { LibraryService } from "../../../../library.service";

import { PerseusLibraryTextExtractionService } from "./perseus-library-text-extraction.service";

/**
 * Extracts and normalizes nested text parts from Perseus XML documents.
 */
@Module({
  controllers: [],
  exports: [PerseusLibraryTextExtractionService],
  imports: [],
  providers: [LibraryService, PerseusLibraryTextExtractionService],
})
export class PerseusLibraryTextExtractionModule {}
