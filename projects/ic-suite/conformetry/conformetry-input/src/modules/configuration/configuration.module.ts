import { Module } from "@nestjs/common";

import { ConfigurationService } from "./configuration.service";
import { InputPromptingModule } from "./modules/input-prompting/input-prompting.module";
import { InputSchemaModule } from "./modules/input-schema/input-schema.module";
import { InputModule } from "./modules/input/input.module";

/**
 * Provides the configuration layer's one public service.
 *
 * Only `ConfigurationService` is exported; a consumer injects it and nothing else from this package.
 */
@Module({
  controllers: [],
  exports: [ConfigurationService],
  imports: [InputModule, InputPromptingModule, InputSchemaModule],
  providers: [ConfigurationService],
})
export class ConfigurationModule {}
