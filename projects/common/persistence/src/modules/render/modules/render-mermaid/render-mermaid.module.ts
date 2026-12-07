import { Module } from "@nestjs/common";

import { RenderMermaidFlowchartModule } from "./modules/render-mermaid-flowchart/render-mermaid-flowchart.module";
import { RenderMermaidSectionsModule } from "./modules/render-mermaid-sections/render-mermaid-sections.module";
import { RenderMermaidService } from "./render-mermaid.service";

/**
 * Provides the Mermaid renderer to the command line's graph commands.
 */
@Module({
  controllers: [],
  exports: [RenderMermaidSectionsModule, RenderMermaidService],
  imports: [RenderMermaidFlowchartModule, RenderMermaidSectionsModule],
  providers: [RenderMermaidService],
})
export class RenderMermaidModule {}
