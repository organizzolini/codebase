import { Module } from "@nestjs/common";

import { CustomizationService } from "./customization.service";
import { TreeModule } from "./modules/tree/tree.module";

/**
 * NestJS module that provides the configured file-name counters.
 */
@Module({
  controllers: [],
  exports: [CustomizationService],
  imports: [TreeModule],
  providers: [CustomizationService],
})
export class CustomizationModule {}
