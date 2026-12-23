import { Module } from "@nestjs/common";

import { DictionaryService } from "./dictionary.service";
import { SearchModule } from "./modules/search/search.module";

/**
 * Dictionary module: looking up and listing the lemmas.
 */
@Module({
  controllers: [],
  exports: [DictionaryService],
  imports: [SearchModule],
  providers: [DictionaryService],
})
export class DictionaryModule {}
