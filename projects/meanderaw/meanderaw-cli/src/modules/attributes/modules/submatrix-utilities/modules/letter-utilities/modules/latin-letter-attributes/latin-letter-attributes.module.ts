import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { LatinLetterAttributesService } from "./latin-letter-attributes.service";

/**
 * Provides and exports LatinLetterAttributesService, the Latin facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [LatinLetterAttributesService],
  imports: [LetterUtilitiesModule],
  providers: [LatinLetterAttributesService],
})
export class LatinLetterAttributesModule {}
