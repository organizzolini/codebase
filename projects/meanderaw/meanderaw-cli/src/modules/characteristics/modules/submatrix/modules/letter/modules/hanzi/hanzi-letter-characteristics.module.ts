import { Module } from "@nestjs/common";

import { LetterUtilitiesModule } from "../letter-utilities/letter-utilities.module";

import { AoHanziLetterCharacteristicsService } from "./modules/hanzi-ao-to-jia/ao-hanzi-letter-characteristics.service";
import { GanHanziLetterCharacteristicsService } from "./modules/hanzi-ao-to-jia/gan-hanzi-letter-characteristics.service";
import { JiaHanziLetterCharacteristicsService } from "./modules/hanzi-ao-to-jia/jia-hanzi-letter-characteristics.service";
import { JingHanziLetterCharacteristicsService } from "./modules/hanzi-jing-to-shang/jing-hanzi-letter-characteristics.service";
import { MuHanziLetterCharacteristicsService } from "./modules/hanzi-jing-to-shang/mu-hanzi-letter-characteristics.service";
import { ShangHanziLetterCharacteristicsService } from "./modules/hanzi-jing-to-shang/shang-hanzi-letter-characteristics.service";
import { ShenHanziLetterCharacteristicsService } from "./modules/hanzi-shen-to-tu/shen-hanzi-letter-characteristics.service";
import { TianHanziLetterCharacteristicsService } from "./modules/hanzi-shen-to-tu/tian-hanzi-letter-characteristics.service";
import { TuHanziLetterCharacteristicsService } from "./modules/hanzi-shen-to-tu/tu-hanzi-letter-characteristics.service";
import { TuSoilHanziLetterCharacteristicsService } from "./modules/hanzi-tu-soil-to-you/tu-soil-hanzi-letter-characteristics.service";
import { WangHanziLetterCharacteristicsService } from "./modules/hanzi-tu-soil-to-you/wang-hanzi-letter-characteristics.service";
import { YouHanziLetterCharacteristicsService } from "./modules/hanzi-tu-soil-to-you/you-hanzi-letter-characteristics.service";

/**
 * Provides and exports every hanzi letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AoHanziLetterCharacteristicsService,
    GanHanziLetterCharacteristicsService,
    JiaHanziLetterCharacteristicsService,
    JingHanziLetterCharacteristicsService,
    MuHanziLetterCharacteristicsService,
    ShangHanziLetterCharacteristicsService,
    ShenHanziLetterCharacteristicsService,
    TianHanziLetterCharacteristicsService,
    TuHanziLetterCharacteristicsService,
    TuSoilHanziLetterCharacteristicsService,
    WangHanziLetterCharacteristicsService,
    YouHanziLetterCharacteristicsService,
  ],
  imports: [LetterUtilitiesModule],
  providers: [
    AoHanziLetterCharacteristicsService,
    GanHanziLetterCharacteristicsService,
    JiaHanziLetterCharacteristicsService,
    JingHanziLetterCharacteristicsService,
    MuHanziLetterCharacteristicsService,
    ShangHanziLetterCharacteristicsService,
    ShenHanziLetterCharacteristicsService,
    TianHanziLetterCharacteristicsService,
    TuHanziLetterCharacteristicsService,
    TuSoilHanziLetterCharacteristicsService,
    WangHanziLetterCharacteristicsService,
    YouHanziLetterCharacteristicsService,
  ],
})
export class HanziLetterCharacteristicsModule {}
