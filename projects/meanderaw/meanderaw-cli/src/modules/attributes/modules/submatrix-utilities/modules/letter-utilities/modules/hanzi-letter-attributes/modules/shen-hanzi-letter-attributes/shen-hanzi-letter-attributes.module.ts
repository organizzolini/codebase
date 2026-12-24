import { Module } from "@nestjs/common";

import { HanziLetterAttributesModule } from "../../hanzi-letter-attributes.module";

import { ShenHanziLetterAttributesService } from "./shen-hanzi-letter-attributes.service";
import { TianHanziLetterAttributesService } from "./tian-hanzi-letter-attributes.service";
import { TuHanziLetterAttributesService } from "./tu-hanzi-letter-attributes.service";

/**
 * Provides and exports ShenHanziLetterAttributesService, TianHanziLetterAttributesService, TuHanziLetterAttributesService. Exports each service it provides.
 */
@Module({
  controllers: [],
  exports: [
    ShenHanziLetterAttributesService,
    TianHanziLetterAttributesService,
    TuHanziLetterAttributesService,
  ],
  imports: [HanziLetterAttributesModule],
  providers: [
    ShenHanziLetterAttributesService,
    TianHanziLetterAttributesService,
    TuHanziLetterAttributesService,
  ],
})
export class ShenHanziLetterAttributesModule {}
