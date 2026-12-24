import { Module } from "@nestjs/common";

import { AttributeCatalogService } from "./attribute-catalog.service";
import { AttributeDefinitionsModule } from "./modules/attribute-definitions/attribute-definitions.module";

/**
 * Writes every attribute and its expression tree, in a caller's transaction.
 */
@Module({
  controllers: [],
  exports: [AttributeCatalogService],
  imports: [AttributeDefinitionsModule],
  providers: [AttributeCatalogService],
})
export class AttributeCatalogModule {}
