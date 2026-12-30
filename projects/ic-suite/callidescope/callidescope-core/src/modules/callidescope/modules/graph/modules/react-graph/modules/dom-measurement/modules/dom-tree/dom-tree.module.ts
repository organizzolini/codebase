import { Module } from "@nestjs/common";

import { ComponentChildrenModule } from "../../../component-children/component-children.module";

import { DomTreeService } from "./dom-tree.service";

/**
 * Provides the DOM tree measured below a root.
 */
@Module({
  controllers: [],
  exports: [DomTreeService],
  imports: [ComponentChildrenModule],
  providers: [DomTreeService],
})
export class DomTreeModule {}
