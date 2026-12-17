import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../../letter-utilities.module";

import { LatinLetterCharacteristicsService } from "./latin-letter-characteristics.service";

/**
 * Provides and exports LatinLetterCharacteristicsService, the Latin facts every letter of the script shares.
 */
@Module({
  controllers: [],
  exports: [LatinLetterCharacteristicsService],
  imports: [LetterUtilitiesModule],
  providers: [LatinLetterCharacteristicsService],
})
export class LatinLetterCharacteristicsModule {}
