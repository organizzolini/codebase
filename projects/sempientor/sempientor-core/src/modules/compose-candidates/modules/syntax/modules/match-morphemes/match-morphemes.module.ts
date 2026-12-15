import { Module } from "@nestjs/common";

import { EmbedSensesModule } from "../../../../../embed-senses/embed-senses.module";
import { ModelModule } from "../../../../../model/model.module";
import { SimilarSensesModule } from "../../../similar-senses/similar-senses.module";

import { MatchMorphemesService } from "./match-morphemes.service";

/**
 * Registers the morpheme matching service over the similar senses search and
 * the model contract. It embeds one description per match through that contract.
 */
@Module({
  controllers: [],
  exports: [MatchMorphemesService],
  imports: [ModelModule, SimilarSensesModule, EmbedSensesModule],
  providers: [MatchMorphemesService],
})
export class MatchMorphemesModule {}
