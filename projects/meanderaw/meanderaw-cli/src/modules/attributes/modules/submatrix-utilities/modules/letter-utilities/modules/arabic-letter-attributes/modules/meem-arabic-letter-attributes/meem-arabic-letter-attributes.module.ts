import { Module } from "@nestjs/common";

import { ArabicLetterAttributesModule } from "../../arabic-letter-attributes.module";

import { MeemArabicLetterAttributesService } from "./meem-arabic-letter-attributes.service";
import { NoonArabicLetterAttributesService } from "./noon-arabic-letter-attributes.service";
import { QafArabicLetterAttributesService } from "./qaf-arabic-letter-attributes.service";

/**
 * Provides and exports MeemArabicLetterAttributesService, NoonArabicLetterAttributesService, QafArabicLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    MeemArabicLetterAttributesService,
    NoonArabicLetterAttributesService,
    QafArabicLetterAttributesService,
  ],
  imports: [ArabicLetterAttributesModule],
  providers: [
    MeemArabicLetterAttributesService,
    NoonArabicLetterAttributesService,
    QafArabicLetterAttributesService,
  ],
})
export class MeemArabicLetterAttributesModule {}
