import { Module } from "@nestjs/common";

import { HebrewKatakanaLetterAttributesModule } from "../../hebrew-katakana-letter-attributes.module";

import { TavHebrewLetterAttributesService } from "./tav-hebrew-letter-attributes.service";
import { YuKatakanaLetterAttributesService } from "./yu-katakana-letter-attributes.service";

/**
 * Provides and exports TavHebrewLetterAttributesService, YuKatakanaLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    TavHebrewLetterAttributesService,
    YuKatakanaLetterAttributesService,
  ],
  imports: [HebrewKatakanaLetterAttributesModule],
  providers: [
    TavHebrewLetterAttributesService,
    YuKatakanaLetterAttributesService,
  ],
})
export class TavHebrewLetterAttributesModule {}
