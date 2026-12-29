import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { LetterAttributesService } from "./letter-attributes.service";

/**
 * Provides and exports LetterAttributesService, the evaluators of every letter.
 */
@Module({
  controllers: [],
  exports: [LetterAttributesService],
  imports: [LetterUtilitiesModule],
  providers: [LetterAttributesService],
})
export class LetterAttributesModule {}
