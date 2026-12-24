import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { ArabicLetterAttributesService } from "./arabic-letter-attributes.service";

/**
 * Provides and exports ArabicLetterAttributesService, the Arabic facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [ArabicLetterAttributesService],
  imports: [LetterUtilitiesModule],
  providers: [ArabicLetterAttributesService],
})
export class ArabicLetterAttributesModule {}
