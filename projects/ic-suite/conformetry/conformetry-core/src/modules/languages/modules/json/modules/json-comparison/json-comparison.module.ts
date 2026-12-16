import { Module } from "@nestjs/common";

import { RenderingModule } from "../../../../../rendering/rendering.module";
import { ScoringModule } from "../../../scoring/scoring.module";

import { JsonComparisonService } from "./json-comparison.service";

/**
 * Owns the structural JSON walk.
 *
 * Notebooks are JSON documents, so the JSON and Jupyter validators both compare through it.
 */
@Module({
  controllers: [],
  exports: [JsonComparisonService],
  imports: [RenderingModule, ScoringModule],
  providers: [JsonComparisonService],
})
export class JsonComparisonModule {}
