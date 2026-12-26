import { Module } from "@nestjs/common";

import { RenderCommandModule } from "../../render-command.module";

import { RenderDirectedAcyclicGraphDataCommand } from "./render-directed-acyclic-graph-data.command";

/**
 * Registers the `render-directed-acyclic-graph-data` command, which draws a `@DirectedAcyclicGraph` entity as a
 * Mermaid flowchart.
 */
@Module({
  controllers: [],
  exports: [RenderDirectedAcyclicGraphDataCommand],
  imports: [RenderCommandModule],
  providers: [RenderDirectedAcyclicGraphDataCommand],
})
export class RenderDirectedAcyclicGraphDataModule {}
