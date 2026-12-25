import { Module } from "@nestjs/common";

import { ArabicLetterAttributesModule } from "../../arabic-letter-attributes.module";

import { DalArabicLetterAttributesService } from "./dal-arabic-letter-attributes.service";
import { FehArabicLetterAttributesService } from "./feh-arabic-letter-attributes.service";
import { HahArabicLetterAttributesService } from "./hah-arabic-letter-attributes.service";

/**
 * Provides and exports DalArabicLetterAttributesService, FehArabicLetterAttributesService, HahArabicLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DalArabicLetterAttributesService,
    FehArabicLetterAttributesService,
    HahArabicLetterAttributesService,
  ],
  imports: [ArabicLetterAttributesModule],
  providers: [
    DalArabicLetterAttributesService,
    FehArabicLetterAttributesService,
    HahArabicLetterAttributesService,
  ],
})
export class DalArabicLetterAttributesModule {}
