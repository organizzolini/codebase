import { Module } from "@nestjs/common";

import { Author, Text, TypeOrmModule } from "@codebase/lexico-db";

import { LibraryResolver } from "./library.resolver";
import { LibraryService } from "./library.service";
import { LibraryAttributesModule } from "./modules/library-attributes/library-attributes.module";
import { LibraryMapModule } from "./modules/library-map/library-map.module";
import { LibraryQueryModule } from "./modules/library-query/library-query.module";

/** Provides the library browsing queries and the resolver that serves them. */
@Module({
  controllers: [],
  exports: [LibraryService],
  imports: [
    LibraryAttributesModule,
    LibraryMapModule,
    LibraryQueryModule,
    TypeOrmModule.forFeature([Author, Text]),
  ],
  providers: [LibraryResolver, LibraryService],
})
export class LibraryModule {}
