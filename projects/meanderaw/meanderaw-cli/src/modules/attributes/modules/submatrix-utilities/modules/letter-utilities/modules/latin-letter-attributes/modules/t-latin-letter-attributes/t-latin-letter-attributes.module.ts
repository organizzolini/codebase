import { Module } from "@nestjs/common";

import { LatinLetterAttributesModule } from "../../latin-letter-attributes.module";

import { TLatinLetterAttributesService } from "./t-latin-letter-attributes.service";
import { ULatinLetterAttributesService } from "./u-latin-letter-attributes.service";
import { WLatinLetterAttributesService } from "./w-latin-letter-attributes.service";

/**
 * Provides and exports TLatinLetterAttributesService, ULatinLetterAttributesService, WLatinLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    TLatinLetterAttributesService,
    ULatinLetterAttributesService,
    WLatinLetterAttributesService,
  ],
  imports: [LatinLetterAttributesModule],
  providers: [
    TLatinLetterAttributesService,
    ULatinLetterAttributesService,
    WLatinLetterAttributesService,
  ],
})
export class TLatinLetterAttributesModule {}
