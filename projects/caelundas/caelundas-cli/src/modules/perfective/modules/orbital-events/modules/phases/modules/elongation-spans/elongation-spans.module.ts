import { Module } from "@nestjs/common";

import { ProgressiveUtilitiesModule } from "../../../../../../../progressive-utilities/progressive-utilities.module";

import { ElongationSpansService } from "./elongation-spans.service";

/**
 * Elongation spans module: builds the two halves of an apparition of Mercury or Venus: its rise to greatest elongation, while the planet widens from the Sun, then that to its set, while it closes.
 */
@Module({
  controllers: [],
  exports: [ElongationSpansService],
  imports: [ProgressiveUtilitiesModule],
  providers: [ElongationSpansService],
})
export class ElongationSpansModule {}
