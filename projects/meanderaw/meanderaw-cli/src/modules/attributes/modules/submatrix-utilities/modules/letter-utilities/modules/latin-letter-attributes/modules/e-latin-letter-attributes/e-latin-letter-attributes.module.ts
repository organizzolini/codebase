import { Module } from "@nestjs/common";

import { LatinLetterAttributesModule } from "../../latin-letter-attributes.module";

import { ELatinLetterAttributesService } from "./e-latin-letter-attributes.service";
import { FLatinLetterAttributesService } from "./f-latin-letter-attributes.service";
import { HLatinLetterAttributesService } from "./h-latin-letter-attributes.service";

/**
 * Provides and exports ELatinLetterAttributesService, FLatinLetterAttributesService, HLatinLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ELatinLetterAttributesService,
    FLatinLetterAttributesService,
    HLatinLetterAttributesService,
  ],
  imports: [LatinLetterAttributesModule],
  providers: [
    ELatinLetterAttributesService,
    FLatinLetterAttributesService,
    HLatinLetterAttributesService,
  ],
})
export class ELatinLetterAttributesModule {}
