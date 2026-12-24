import { Module } from "@nestjs/common";

import { HebrewKatakanaLetterAttributesModule } from "../../hebrew-katakana-letter-attributes.module";

import { DaletHebrewLetterAttributesService } from "./dalet-hebrew-letter-attributes.service";
import { LamedHebrewLetterAttributesService } from "./lamed-hebrew-letter-attributes.service";

/**
 * Provides and exports DaletHebrewLetterAttributesService, LamedHebrewLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    DaletHebrewLetterAttributesService,
    LamedHebrewLetterAttributesService,
  ],
  imports: [HebrewKatakanaLetterAttributesModule],
  providers: [
    DaletHebrewLetterAttributesService,
    LamedHebrewLetterAttributesService,
  ],
})
export class DaletHebrewLetterAttributesModule {}
