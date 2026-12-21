import { Module } from "@nestjs/common";

import { KieukHangulLetterCharacteristicsModule } from "./modules/kieuk-hangul-letter-characteristics/kieuk-hangul-letter-characteristics.module";
import { YeoHangulLetterCharacteristicsModule } from "./modules/yeo-hangul-letter-characteristics/yeo-hangul-letter-characteristics.module";

/**
 * Provides and exports every hangul letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    KieukHangulLetterCharacteristicsModule,
    YeoHangulLetterCharacteristicsModule,
  ],
  imports: [
    KieukHangulLetterCharacteristicsModule,
    YeoHangulLetterCharacteristicsModule,
  ],
  providers: [],
})
export class HangulLetterRangesModule {}
