import { Module } from "@nestjs/common";

import { RenderCommandModule } from "../../render-command.module";

import { RenderGraphDataCommand } from "./render-graph-data.command";

/**
 * Registers the `render-graph-data` command, which draws a `@Graph` entity as a
 * Mermaid flowchart.
 */
@Module({
  controllers: [],
  exports: [RenderGraphDataCommand],
  imports: [RenderCommandModule],
  providers: [RenderGraphDataCommand],
})
export class RenderGraphDataModule {}
