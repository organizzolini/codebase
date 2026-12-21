import { Module } from "@nestjs/common";

import { AoHanziLetterCharacteristicsModule } from "./modules/ao-hanzi-letter-characteristics/ao-hanzi-letter-characteristics.module";
import { JingHanziLetterCharacteristicsModule } from "./modules/jing-hanzi-letter-characteristics/jing-hanzi-letter-characteristics.module";
import { ShenHanziLetterCharacteristicsModule } from "./modules/shen-hanzi-letter-characteristics/shen-hanzi-letter-characteristics.module";
import { TuSoilHanziLetterCharacteristicsModule } from "./modules/tu-soil-hanzi-letter-characteristics/tu-soil-hanzi-letter-characteristics.module";

/**
 * Provides and exports every hanzi letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AoHanziLetterCharacteristicsModule,
    JingHanziLetterCharacteristicsModule,
    ShenHanziLetterCharacteristicsModule,
    TuSoilHanziLetterCharacteristicsModule,
  ],
  imports: [
    AoHanziLetterCharacteristicsModule,
    JingHanziLetterCharacteristicsModule,
    ShenHanziLetterCharacteristicsModule,
    TuSoilHanziLetterCharacteristicsModule,
  ],
  providers: [],
})
export class HanziLetterRangesModule {}
