import { Module } from "@nestjs/common";

import { CombinedAttributesService } from "./combined-attributes.service";
import { PatternAttributesModule } from "./modules/pattern-attributes/pattern-attributes.module";

/**
 * Provides and exports CombinedAttributesService, the combined attributes' one definition.
 */
@Module({
  controllers: [],
  exports: [CombinedAttributesService],
  imports: [PatternAttributesModule],
  providers: [CombinedAttributesService],
})
export class CombinedAttributesModule {}
