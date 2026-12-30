import { Module } from "@nestjs/common";

import { Author, Text, TypeOrmModule } from "@codebase/lexico-db";

import { LibraryResolver } from "./library.resolver";
import { LibraryService } from "./library.service";
import { LibraryAttributesModule } from "./modules/library-attributes/library-attributes.module";
import { LibraryFacetsModule } from "./modules/library-facets/library-facets.module";
import { LibraryQueryModule } from "./modules/library-query/library-query.module";
import { LibraryTextsModule } from "./modules/library-texts/library-texts.module";
import { LibraryMatchingModule } from "./modules/library-texts/modules/library-matching/library-matching.module";

/** Provides the library browsing queries and the resolver that serves them. */
@Module({
  controllers: [],
  exports: [LibraryService],
  imports: [
    LibraryAttributesModule,
    LibraryFacetsModule,
    LibraryMatchingModule,
    LibraryQueryModule,
    LibraryTextsModule,
    TypeOrmModule.forFeature([Author, Text]),
  ],
  providers: [LibraryResolver, LibraryService],
})
export class LibraryModule {}
