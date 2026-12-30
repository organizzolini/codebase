import { Module } from "@nestjs/common";

import { Text, TypeOrmModule } from "@codebase/lexico-db";
import {
  AnalyticalAnswersModule,
  AnalyticalIngestModule,
} from "@codebase/persistence";

import { LibraryAttributesResolver } from "./library-attributes.resolver";
import { LibraryAttributesService } from "./library-attributes.service";

/**
 * Lists everything a library query can name.
 */
@Module({
  controllers: [],
  exports: [LibraryAttributesService],
  imports: [
    AnalyticalAnswersModule,
    AnalyticalIngestModule,
    TypeOrmModule.forFeature([Text]),
  ],
  providers: [LibraryAttributesResolver, LibraryAttributesService],
})
export class LibraryAttributesModule {}
