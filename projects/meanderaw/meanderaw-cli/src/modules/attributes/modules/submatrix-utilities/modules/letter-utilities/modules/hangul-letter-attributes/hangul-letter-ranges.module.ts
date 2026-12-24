import { Module } from "@nestjs/common";

import { KieukHangulLetterAttributesModule } from "./modules/kieuk-hangul-letter-attributes/kieuk-hangul-letter-attributes.module";
import { YeoHangulLetterAttributesModule } from "./modules/yeo-hangul-letter-attributes/yeo-hangul-letter-attributes.module";

/**
 * Provides and exports every hangul letter service, one per letter. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [KieukHangulLetterAttributesModule, YeoHangulLetterAttributesModule],
  imports: [KieukHangulLetterAttributesModule, YeoHangulLetterAttributesModule],
  providers: [],
})
export class HangulLetterRangesModule {}
