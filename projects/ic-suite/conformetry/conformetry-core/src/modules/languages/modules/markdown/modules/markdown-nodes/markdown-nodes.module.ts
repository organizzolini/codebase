import { Module } from "@nestjs/common";

import { RenderingModule } from "../../../../../rendering/rendering.module";

import { MarkdownNodesService } from "./markdown-nodes.service";

/**
 * Decides whether two markdown nodes are the same node.
 */
@Module({
  controllers: [],
  exports: [MarkdownNodesService],
  imports: [RenderingModule],
  providers: [MarkdownNodesService],
})
export class MarkdownNodesModule {}
