import { Module } from "@nestjs/common";

import { HanziLetterCharacteristicsModule } from "../../hanzi-letter-characteristics.module";

import { TuSoilHanziLetterCharacteristicsService } from "./tu-soil-hanzi-letter-characteristics.service";
import { WangHanziLetterCharacteristicsService } from "./wang-hanzi-letter-characteristics.service";
import { YouHanziLetterCharacteristicsService } from "./you-hanzi-letter-characteristics.service";

/**
 * Provides and exports TuSoilHanziLetterCharacteristicsService, WangHanziLetterCharacteristicsService, YouHanziLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    TuSoilHanziLetterCharacteristicsService,
    WangHanziLetterCharacteristicsService,
    YouHanziLetterCharacteristicsService,
  ],
  imports: [HanziLetterCharacteristicsModule],
  providers: [
    TuSoilHanziLetterCharacteristicsService,
    WangHanziLetterCharacteristicsService,
    YouHanziLetterCharacteristicsService,
  ],
})
export class TuSoilHanziLetterCharacteristicsModule {}
