import { Module } from "@nestjs/common";

import { HangulLetterAttributesModule } from "../../hangul-letter-attributes.module";

import { KieukHangulLetterAttributesService } from "./kieuk-hangul-letter-attributes.service";
import { PieupHangulLetterAttributesService } from "./pieup-hangul-letter-attributes.service";
import { YaHangulLetterAttributesService } from "./ya-hangul-letter-attributes.service";

/**
 * Provides and exports KieukHangulLetterAttributesService, PieupHangulLetterAttributesService, YaHangulLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    KieukHangulLetterAttributesService,
    PieupHangulLetterAttributesService,
    YaHangulLetterAttributesService,
  ],
  imports: [HangulLetterAttributesModule],
  providers: [
    KieukHangulLetterAttributesService,
    PieupHangulLetterAttributesService,
    YaHangulLetterAttributesService,
  ],
})
export class KieukHangulLetterAttributesModule {}
