import { Module } from "@nestjs/common";

import { QueryPropertiesModule } from "@codebase/interface";

import { LibraryMapModule } from "../../../library-requests/modules/library-map/library-map.module";

import { LibrarySelectionService } from "./library-selection.service";

/**
 * Says what a query shows of each text.
 */
@Module({
  controllers: [],
  exports: [LibrarySelectionService],
  imports: [LibraryMapModule, QueryPropertiesModule],
  providers: [LibrarySelectionService],
})
export class LibrarySelectionModule {}
