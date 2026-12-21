import { Module } from "@nestjs/common";

import { HangulLetterCharacteristicsModule } from "../../hangul-letter-characteristics.module";

import { YeoHangulLetterCharacteristicsService } from "./yeo-hangul-letter-characteristics.service";
import { YoHangulLetterCharacteristicsService } from "./yo-hangul-letter-characteristics.service";
import { YuHangulLetterCharacteristicsService } from "./yu-hangul-letter-characteristics.service";

/**
 * Provides and exports YeoHangulLetterCharacteristicsService, YoHangulLetterCharacteristicsService, YuHangulLetterCharacteristicsService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    YeoHangulLetterCharacteristicsService,
    YoHangulLetterCharacteristicsService,
    YuHangulLetterCharacteristicsService,
  ],
  imports: [HangulLetterCharacteristicsModule],
  providers: [
    YeoHangulLetterCharacteristicsService,
    YoHangulLetterCharacteristicsService,
    YuHangulLetterCharacteristicsService,
  ],
})
export class YeoHangulLetterCharacteristicsModule {}
