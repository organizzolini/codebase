import { Module } from "@nestjs/common";

import { RenderMermaidSectionsService } from "./render-mermaid-sections.service";

/**
 * TODO: Document the renderMermaidSections module.
 */
@Module({
  controllers: [],
  exports: [RenderMermaidSectionsService],
  imports: [],
  providers: [RenderMermaidSectionsService],
})
export class RenderMermaidSectionsModule {}
