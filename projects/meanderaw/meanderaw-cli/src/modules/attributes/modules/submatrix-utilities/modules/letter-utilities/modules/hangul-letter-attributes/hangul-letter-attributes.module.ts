import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { HangulLetterAttributesService } from "./hangul-letter-attributes.service";

/**
 * Provides and exports HangulLetterAttributesService, the Hangul facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [HangulLetterAttributesService],
  imports: [LetterUtilitiesModule],
  providers: [HangulLetterAttributesService],
})
export class HangulLetterAttributesModule {}
