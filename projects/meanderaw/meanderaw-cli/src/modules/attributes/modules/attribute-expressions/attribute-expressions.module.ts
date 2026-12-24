import { Module } from "@nestjs/common";

import { AttributeExpressionsService } from "./attribute-expressions.service";
import { CombinedAttributesModule } from "./modules/combined-attributes/combined-attributes.module";

/**
 * Provides and exports AttributeExpressionsService, which computes the combined attributes.
 */
@Module({
  controllers: [],
  exports: [AttributeExpressionsService],
  imports: [CombinedAttributesModule],
  providers: [AttributeExpressionsService],
})
export class AttributeExpressionsModule {}
