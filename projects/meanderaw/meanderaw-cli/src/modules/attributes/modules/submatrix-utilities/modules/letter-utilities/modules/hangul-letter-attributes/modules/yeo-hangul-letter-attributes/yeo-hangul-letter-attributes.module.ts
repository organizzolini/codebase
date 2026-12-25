import { Module } from "@nestjs/common";

import { HangulLetterAttributesModule } from "../../hangul-letter-attributes.module";

import { YeoHangulLetterAttributesService } from "./yeo-hangul-letter-attributes.service";
import { YoHangulLetterAttributesService } from "./yo-hangul-letter-attributes.service";
import { YuHangulLetterAttributesService } from "./yu-hangul-letter-attributes.service";

/**
 * Provides and exports YeoHangulLetterAttributesService, YoHangulLetterAttributesService, YuHangulLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    YeoHangulLetterAttributesService,
    YoHangulLetterAttributesService,
    YuHangulLetterAttributesService,
  ],
  imports: [HangulLetterAttributesModule],
  providers: [
    YeoHangulLetterAttributesService,
    YoHangulLetterAttributesService,
    YuHangulLetterAttributesService,
  ],
})
export class YeoHangulLetterAttributesModule {}
