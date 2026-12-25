import { Module } from "@nestjs/common";

import { ArabicLetterAttributesModule } from "../../arabic-letter-attributes.module";

import { HehArabicLetterAttributesService } from "./heh-arabic-letter-attributes.service";
import { KafArabicLetterAttributesService } from "./kaf-arabic-letter-attributes.service";
import { LamArabicLetterAttributesService } from "./lam-arabic-letter-attributes.service";

/**
 * Provides and exports HehArabicLetterAttributesService, KafArabicLetterAttributesService, LamArabicLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    HehArabicLetterAttributesService,
    KafArabicLetterAttributesService,
    LamArabicLetterAttributesService,
  ],
  imports: [ArabicLetterAttributesModule],
  providers: [
    HehArabicLetterAttributesService,
    KafArabicLetterAttributesService,
    LamArabicLetterAttributesService,
  ],
})
export class HehArabicLetterAttributesModule {}
