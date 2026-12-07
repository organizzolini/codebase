import { Module } from "@nestjs/common";

import { RenderMermaidFlowchartService } from "./render-mermaid-flowchart.service";

/**
 * TODO: Document the renderMermaidFlowchart module.
 */
@Module({
  controllers: [],
  exports: [RenderMermaidFlowchartService],
  imports: [],
  providers: [RenderMermaidFlowchartService],
})
export class RenderMermaidFlowchartModule {}
