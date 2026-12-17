import { Module } from "@nestjs/common";

import { ComponentChildrenService } from "./component-children.service";

/**
 * Provides the attachment of child components to a parent.
 */
@Module({
  controllers: [],
  exports: [ComponentChildrenService],
  imports: [],
  providers: [ComponentChildrenService],
})
export class ComponentChildrenModule {}
