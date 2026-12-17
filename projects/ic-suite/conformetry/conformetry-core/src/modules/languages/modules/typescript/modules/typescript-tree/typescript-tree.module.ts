import { Module } from "@nestjs/common";

import { RenderingModule } from "../../../../../rendering/rendering.module";
import { ScoringModule } from "../../../scoring/scoring.module";

import { TypescriptNodesModule } from "./modules/typescript-nodes/typescript-nodes.module";
import { TypescriptTreeService } from "./typescript-tree.service";

/**
 * Walks two syntax trees in parallel and reports what the template requires.
 */
@Module({
  controllers: [],
  exports: [TypescriptTreeService],
  imports: [RenderingModule, ScoringModule, TypescriptNodesModule],
  providers: [TypescriptTreeService],
})
export class TypescriptTreeModule {}
