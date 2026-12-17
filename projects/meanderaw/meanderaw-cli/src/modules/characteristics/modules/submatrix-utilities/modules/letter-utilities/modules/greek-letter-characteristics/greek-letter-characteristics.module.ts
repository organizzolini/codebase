import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { GreekLetterCharacteristicsService } from "./greek-letter-characteristics.service";

/**
 * Provides and exports GreekLetterCharacteristicsService, the Greek facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [GreekLetterCharacteristicsService],
  imports: [LetterUtilitiesModule],
  providers: [GreekLetterCharacteristicsService],
})
export class GreekLetterCharacteristicsModule {}
