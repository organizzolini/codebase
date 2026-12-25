import { Module } from "@nestjs/common";

import { ArabicLetterAttributesModule } from "../../arabic-letter-attributes.module";

import { TahArabicLetterAttributesService } from "./tah-arabic-letter-attributes.service";
import { WawArabicLetterAttributesService } from "./waw-arabic-letter-attributes.service";
import { YehArabicLetterAttributesService } from "./yeh-arabic-letter-attributes.service";

/**
 * Provides and exports TahArabicLetterAttributesService, WawArabicLetterAttributesService, YehArabicLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    TahArabicLetterAttributesService,
    WawArabicLetterAttributesService,
    YehArabicLetterAttributesService,
  ],
  imports: [ArabicLetterAttributesModule],
  providers: [
    TahArabicLetterAttributesService,
    WawArabicLetterAttributesService,
    YehArabicLetterAttributesService,
  ],
})
export class TahArabicLetterAttributesModule {}
