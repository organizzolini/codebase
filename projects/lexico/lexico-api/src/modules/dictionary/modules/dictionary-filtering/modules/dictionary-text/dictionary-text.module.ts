import { Module } from "@nestjs/common";

import { Lexeme, TypeOrmModule } from "@codebase/lexico-db";

import { AttributesModule } from "../../../attributes/attributes.module";
import { MacronsModule } from "../../../macrons/macrons.module";
import { SearchMatchingModule } from "../../../search-matching/search-matching.module";

import { DictionaryTextService } from "./dictionary-text.service";
import { DictionaryTiersModule } from "./modules/dictionary-tiers/dictionary-tiers.module";

/**
 * Matches dictionary text in Postgres.
 */
@Module({
  controllers: [],
  exports: [DictionaryTextService],
  imports: [
    MacronsModule,
    SearchMatchingModule,
    TypeOrmModule.forFeature([Lexeme]),
    AttributesModule,
    DictionaryTiersModule,
  ],
  providers: [DictionaryTextService],
})
export class DictionaryTextModule {}
