import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { HanziLetterAttributesService } from "./hanzi-letter-attributes.service";

/**
 * Provides and exports HanziLetterAttributesService, the Hanzi facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [HanziLetterAttributesService],
  imports: [LetterUtilitiesModule],
  providers: [HanziLetterAttributesService],
})
export class HanziLetterAttributesModule {}
