import { RenderingModule } from "@conformetry/configuration";
import { Module } from "@nestjs/common";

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
