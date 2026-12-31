import { Module } from "@nestjs/common";

import { ComponentChildrenModule } from "./modules/component-children/component-children.module";
import { ComponentGraphModule } from "./modules/component-graph/component-graph.module";
import { ReactTreeModule } from "./modules/react-tree/react-tree.module";
import { ReactGraphService } from "./react-graph.service";

/**
 * Provides component graph construction and component and DOM limit measurement.
 */
@Module({
  controllers: [],
  exports: [
    ComponentChildrenModule,
    ComponentGraphModule,
    ReactGraphService,
    ReactTreeModule,
  ],
  imports: [ComponentChildrenModule, ComponentGraphModule, ReactTreeModule],
  providers: [ReactGraphService],
})
export class ReactGraphModule {}
