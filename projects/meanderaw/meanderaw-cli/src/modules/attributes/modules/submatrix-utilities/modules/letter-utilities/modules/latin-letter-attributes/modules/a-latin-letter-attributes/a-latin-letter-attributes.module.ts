import { Module } from "@nestjs/common";

import { LatinLetterAttributesModule } from "../../latin-letter-attributes.module";

import { ALatinLetterAttributesService } from "./a-latin-letter-attributes.service";
import { BLatinLetterAttributesService } from "./b-latin-letter-attributes.service";
import { CLatinLetterAttributesService } from "./c-latin-letter-attributes.service";

/**
 * Provides and exports ALatinLetterAttributesService, BLatinLetterAttributesService, CLatinLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ALatinLetterAttributesService,
    BLatinLetterAttributesService,
    CLatinLetterAttributesService,
  ],
  imports: [LatinLetterAttributesModule],
  providers: [
    ALatinLetterAttributesService,
    BLatinLetterAttributesService,
    CLatinLetterAttributesService,
  ],
})
export class ALatinLetterAttributesModule {}
