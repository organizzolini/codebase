import { Module } from "@nestjs/common";

import { MarkdownService } from "./markdown.service";
import { MarkdownNodesModule } from "./modules/markdown-nodes/markdown-nodes.module";
import { MarkdownTreeModule } from "./modules/markdown-tree/markdown-tree.module";

/**
 * Provides the markdown language validator.
 *
 * Imported by the Languages module, and by the Jupyter module, which reuses
 * it for a notebook's markdown cells.
 */
@Module({
  controllers: [],
  exports: [MarkdownService],
  imports: [MarkdownNodesModule, MarkdownTreeModule],
  providers: [MarkdownService],
})
export class MarkdownModule {}
