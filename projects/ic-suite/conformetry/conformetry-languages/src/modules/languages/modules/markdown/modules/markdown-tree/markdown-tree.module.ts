import { Module } from "@nestjs/common";

import { ScoringModule } from "../../../../../scoring/scoring.module";
import { MarkdownNodesModule } from "../markdown-nodes/markdown-nodes.module";

import { MarkdownTreeService } from "./markdown-tree.service";

/**
 * Walks two markdown trees in parallel and reports what the template requires.
 */
@Module({
  controllers: [],
  exports: [MarkdownTreeService],
  imports: [MarkdownNodesModule, ScoringModule],
  providers: [MarkdownTreeService],
})
export class MarkdownTreeModule {}
