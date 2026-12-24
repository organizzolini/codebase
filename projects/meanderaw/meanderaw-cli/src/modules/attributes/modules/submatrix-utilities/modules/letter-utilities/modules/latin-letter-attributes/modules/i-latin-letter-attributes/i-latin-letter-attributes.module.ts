import { Module } from "@nestjs/common";

import { LatinLetterAttributesModule } from "../../latin-letter-attributes.module";

import { ILatinLetterAttributesService } from "./i-latin-letter-attributes.service";
import { LLatinLetterAttributesService } from "./l-latin-letter-attributes.service";
import { MLatinLetterAttributesService } from "./m-latin-letter-attributes.service";

/**
 * Provides and exports ILatinLetterAttributesService, LLatinLetterAttributesService, MLatinLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ILatinLetterAttributesService,
    LLatinLetterAttributesService,
    MLatinLetterAttributesService,
  ],
  imports: [LatinLetterAttributesModule],
  providers: [
    ILatinLetterAttributesService,
    LLatinLetterAttributesService,
    MLatinLetterAttributesService,
  ],
})
export class ILatinLetterAttributesModule {}
