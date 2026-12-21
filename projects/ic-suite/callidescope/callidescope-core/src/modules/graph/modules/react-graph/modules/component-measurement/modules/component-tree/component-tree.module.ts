import { Module } from "@nestjs/common";

import { ComponentChildrenModule } from "../../../component-children/component-children.module";

import { ComponentTreeService } from "./component-tree.service";

/**
 * Provides the component tree measured below a root.
 */
@Module({
  controllers: [],
  exports: [ComponentTreeService],
  imports: [ComponentChildrenModule],
  providers: [ComponentTreeService],
})
export class ComponentTreeModule {}
