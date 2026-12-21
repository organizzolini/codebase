import { Module } from "@nestjs/common";

import { HanziLetterCharacteristicsModule } from "../../hanzi-letter-characteristics.module";

import { AoHanziLetterCharacteristicsService } from "./ao-hanzi-letter-characteristics.service";
import { GanHanziLetterCharacteristicsService } from "./gan-hanzi-letter-characteristics.service";
import { JiaHanziLetterCharacteristicsService } from "./jia-hanzi-letter-characteristics.service";

/**
 * Provides and exports AoHanziLetterCharacteristicsService, GanHanziLetterCharacteristicsService, JiaHanziLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AoHanziLetterCharacteristicsService,
    GanHanziLetterCharacteristicsService,
    JiaHanziLetterCharacteristicsService,
  ],
  imports: [HanziLetterCharacteristicsModule],
  providers: [
    AoHanziLetterCharacteristicsService,
    GanHanziLetterCharacteristicsService,
    JiaHanziLetterCharacteristicsService,
  ],
})
export class AoHanziLetterCharacteristicsModule {}
