import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { HebrewKatakanaLetterAttributesService } from "./hebrew-katakana-letter-attributes.service";

/**
 * Provides and exports HebrewKatakanaLetterAttributesService, the Hebrew and Katakana facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [HebrewKatakanaLetterAttributesService],
  imports: [LetterUtilitiesModule],
  providers: [HebrewKatakanaLetterAttributesService],
})
export class HebrewKatakanaLetterAttributesModule {}
