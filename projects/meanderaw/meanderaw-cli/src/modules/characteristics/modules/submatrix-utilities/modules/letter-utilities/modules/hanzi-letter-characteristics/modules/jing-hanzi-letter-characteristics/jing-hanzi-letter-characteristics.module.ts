import { Module } from "@nestjs/common";

import { HanziLetterCharacteristicsModule } from "../../hanzi-letter-characteristics.module";

import { JingHanziLetterCharacteristicsService } from "./jing-hanzi-letter-characteristics.service";
import { MuHanziLetterCharacteristicsService } from "./mu-hanzi-letter-characteristics.service";
import { ShangHanziLetterCharacteristicsService } from "./shang-hanzi-letter-characteristics.service";

/**
 * Provides and exports JingHanziLetterCharacteristicsService, MuHanziLetterCharacteristicsService, ShangHanziLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    JingHanziLetterCharacteristicsService,
    MuHanziLetterCharacteristicsService,
    ShangHanziLetterCharacteristicsService,
  ],
  imports: [HanziLetterCharacteristicsModule],
  providers: [
    JingHanziLetterCharacteristicsService,
    MuHanziLetterCharacteristicsService,
    ShangHanziLetterCharacteristicsService,
  ],
})
export class JingHanziLetterCharacteristicsModule {}
