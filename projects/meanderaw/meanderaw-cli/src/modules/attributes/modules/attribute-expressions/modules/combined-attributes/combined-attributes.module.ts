import { Module } from "@nestjs/common";

import { CombinedAttributesService } from "./combined-attributes.service";

/**
 * Provides and exports CombinedAttributesService, the combined attributes' one definition.
 */
@Module({
  controllers: [],
  exports: [CombinedAttributesService],
  imports: [],
  providers: [CombinedAttributesService],
})
export class CombinedAttributesModule {}
