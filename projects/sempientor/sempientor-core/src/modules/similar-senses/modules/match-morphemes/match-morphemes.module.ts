import { Module } from "@nestjs/common";

import { VectorsModule } from "../../../embed-senses/modules/vectors/vectors.module";
import { ModelModule } from "../../../model/model.module";
import { SimilarSensesModule } from "../../similar-senses.module";

import { MatchMorphemesService } from "./match-morphemes.service";

/**
 * Registers the morpheme matching service over the similar senses search and
 * the model contract. It embeds one description per match through that contract.
 */
@Module({
  controllers: [],
  exports: [MatchMorphemesService],
  imports: [ModelModule, SimilarSensesModule, VectorsModule],
  providers: [MatchMorphemesService],
})
export class MatchMorphemesModule {}
