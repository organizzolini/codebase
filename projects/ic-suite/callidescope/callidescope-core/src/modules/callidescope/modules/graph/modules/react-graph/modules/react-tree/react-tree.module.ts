import { Module } from "@nestjs/common";

import { ComponentChildrenModule } from "../component-children/component-children.module";

import { ReactTreeService } from "./react-tree.service";

/**
 * Provides the component and DOM trees measured below a root.
 */
@Module({
  controllers: [],
  exports: [ReactTreeService],
  imports: [ComponentChildrenModule],
  providers: [ReactTreeService],
})
export class ReactTreeModule {}
