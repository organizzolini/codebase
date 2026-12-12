import { ConfigurationModule } from "@conformetry/configuration";
import { Module } from "@nestjs/common";

import { ParentModule } from "../parent/parent.module";

import { GenerationService } from "./generation.service";

/**
 * Provides the generator runtime that renders a template tree onto disk.
 */
@Module({
  controllers: [],
  exports: [GenerationService, ParentModule],
  imports: [ConfigurationModule, ParentModule],
  providers: [GenerationService],
})
export class GenerationModule {}
