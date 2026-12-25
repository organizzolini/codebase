import { Module } from "@nestjs/common";

import { ArabicLetterAttributesModule } from "../../arabic-letter-attributes.module";

import { RehArabicLetterAttributesService } from "./reh-arabic-letter-attributes.service";
import { SadArabicLetterAttributesService } from "./sad-arabic-letter-attributes.service";
import { SeenArabicLetterAttributesService } from "./seen-arabic-letter-attributes.service";

/**
 * Provides and exports RehArabicLetterAttributesService, SadArabicLetterAttributesService, SeenArabicLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    RehArabicLetterAttributesService,
    SadArabicLetterAttributesService,
    SeenArabicLetterAttributesService,
  ],
  imports: [ArabicLetterAttributesModule],
  providers: [
    RehArabicLetterAttributesService,
    SadArabicLetterAttributesService,
    SeenArabicLetterAttributesService,
  ],
})
export class RehArabicLetterAttributesModule {}
