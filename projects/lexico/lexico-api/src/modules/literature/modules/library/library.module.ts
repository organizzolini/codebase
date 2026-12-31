import { Module } from "@nestjs/common";

import { LibraryService } from "./library.service";
import { LibraryAttributesModule } from "./modules/library-attributes/library-attributes.module";
import { LibraryFacetsModule } from "./modules/library-facets/library-facets.module";
import { LibraryTextsModule } from "./modules/library-texts/library-texts.module";

/** Provides the queries that list, group and page the library's texts. */
@Module({
  controllers: [],
  exports: [LibraryService],
  imports: [LibraryAttributesModule, LibraryFacetsModule, LibraryTextsModule],
  providers: [LibraryService],
})
export class LibraryModule {}
