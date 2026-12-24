import { Module } from "@nestjs/common";

import { HanziLetterAttributesModule } from "../../hanzi-letter-attributes.module";

import { AoHanziLetterAttributesService } from "./ao-hanzi-letter-attributes.service";
import { GanHanziLetterAttributesService } from "./gan-hanzi-letter-attributes.service";
import { JiaHanziLetterAttributesService } from "./jia-hanzi-letter-attributes.service";

/**
 * Provides and exports AoHanziLetterAttributesService, GanHanziLetterAttributesService, JiaHanziLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    AoHanziLetterAttributesService,
    GanHanziLetterAttributesService,
    JiaHanziLetterAttributesService,
  ],
  imports: [HanziLetterAttributesModule],
  providers: [
    AoHanziLetterAttributesService,
    GanHanziLetterAttributesService,
    JiaHanziLetterAttributesService,
  ],
})
export class AoHanziLetterAttributesModule {}
