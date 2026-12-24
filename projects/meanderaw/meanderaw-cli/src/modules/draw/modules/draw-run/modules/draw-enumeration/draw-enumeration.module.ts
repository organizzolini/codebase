import { Module } from "@nestjs/common";

import { CorpusModule } from "../../../../../corpus/corpus.module";
import { EnumerationModule } from "../../../../../enumeration/enumeration.module";

import { DrawEnumerationService } from "./draw-enumeration.service";
import { DrawPoolModule } from "./modules/draw-pool/draw-pool.module";

/**
 * NestJS module providing DrawEnumerationService. Exports {@link DrawEnumerationService}.
 */
@Module({
  controllers: [],
  exports: [DrawEnumerationService],
  imports: [CorpusModule, DrawPoolModule, EnumerationModule],
  providers: [DrawEnumerationService],
})
export class DrawEnumerationModule {}
