import { Module } from "@nestjs/common";

import { ArabicLetterAttributesModule } from "../../arabic-letter-attributes.module";

import { AinArabicLetterAttributesService } from "./ain-arabic-letter-attributes.service";
import { AlefArabicLetterAttributesService } from "./alef-arabic-letter-attributes.service";
import { BehArabicLetterAttributesService } from "./beh-arabic-letter-attributes.service";

/**
 * Provides and exports AinArabicLetterAttributesService, AlefArabicLetterAttributesService, BehArabicLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AinArabicLetterAttributesService,
    AlefArabicLetterAttributesService,
    BehArabicLetterAttributesService,
  ],
  imports: [ArabicLetterAttributesModule],
  providers: [
    AinArabicLetterAttributesService,
    AlefArabicLetterAttributesService,
    BehArabicLetterAttributesService,
  ],
})
export class AinArabicLetterAttributesModule {}
