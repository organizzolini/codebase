import { Module } from "@nestjs/common";

import { LatinLetterAttributesModule } from "../../latin-letter-attributes.module";

import { NLatinLetterAttributesService } from "./n-latin-letter-attributes.service";
import { OLatinLetterAttributesService } from "./o-latin-letter-attributes.service";
import { SLatinLetterAttributesService } from "./s-latin-letter-attributes.service";

/**
 * Provides and exports NLatinLetterAttributesService, OLatinLetterAttributesService, SLatinLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    NLatinLetterAttributesService,
    OLatinLetterAttributesService,
    SLatinLetterAttributesService,
  ],
  imports: [LatinLetterAttributesModule],
  providers: [
    NLatinLetterAttributesService,
    OLatinLetterAttributesService,
    SLatinLetterAttributesService,
  ],
})
export class NLatinLetterAttributesModule {}
