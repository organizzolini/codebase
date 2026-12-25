import { Module } from "@nestjs/common";

import { LatinLetterAttributesModule } from "../../latin-letter-attributes.module";

import { XLatinLetterAttributesService } from "./x-latin-letter-attributes.service";
import { YLatinLetterAttributesService } from "./y-latin-letter-attributes.service";
import { ZLatinLetterAttributesService } from "./z-latin-letter-attributes.service";

/**
 * Provides and exports XLatinLetterAttributesService, YLatinLetterAttributesService, ZLatinLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    XLatinLetterAttributesService,
    YLatinLetterAttributesService,
    ZLatinLetterAttributesService,
  ],
  imports: [LatinLetterAttributesModule],
  providers: [
    XLatinLetterAttributesService,
    YLatinLetterAttributesService,
    ZLatinLetterAttributesService,
  ],
})
export class XLatinLetterAttributesModule {}
