import { Module } from "@nestjs/common";

import { MermaidService } from "./mermaid.service";

/** Provides the mermaid diagram rendering of every graph type. */
@Module({
  controllers: [],
  exports: [MermaidService],
  imports: [],
  providers: [MermaidService],
})
export class MermaidModule {}
