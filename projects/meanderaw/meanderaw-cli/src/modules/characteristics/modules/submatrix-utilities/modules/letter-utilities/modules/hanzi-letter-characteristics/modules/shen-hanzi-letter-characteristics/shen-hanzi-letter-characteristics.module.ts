import { Module } from "@nestjs/common";

import { HanziLetterCharacteristicsModule } from "../../hanzi-letter-characteristics.module";

import { ShenHanziLetterCharacteristicsService } from "./shen-hanzi-letter-characteristics.service";
import { TianHanziLetterCharacteristicsService } from "./tian-hanzi-letter-characteristics.service";
import { TuHanziLetterCharacteristicsService } from "./tu-hanzi-letter-characteristics.service";

/**
 * Provides and exports ShenHanziLetterCharacteristicsService, TianHanziLetterCharacteristicsService, TuHanziLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ShenHanziLetterCharacteristicsService,
    TianHanziLetterCharacteristicsService,
    TuHanziLetterCharacteristicsService,
  ],
  imports: [HanziLetterCharacteristicsModule],
  providers: [
    ShenHanziLetterCharacteristicsService,
    TianHanziLetterCharacteristicsService,
    TuHanziLetterCharacteristicsService,
  ],
})
export class ShenHanziLetterCharacteristicsModule {}
