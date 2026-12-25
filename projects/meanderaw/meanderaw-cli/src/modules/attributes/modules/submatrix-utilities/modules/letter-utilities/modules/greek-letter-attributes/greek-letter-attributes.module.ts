import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { GreekLetterAttributesService } from "./greek-letter-attributes.service";

/**
 * Provides and exports GreekLetterAttributesService, the Greek facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [GreekLetterAttributesService],
  imports: [LetterUtilitiesModule],
  providers: [GreekLetterAttributesService],
})
export class GreekLetterAttributesModule {}
