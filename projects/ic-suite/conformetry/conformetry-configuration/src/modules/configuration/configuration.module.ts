import { Module } from "@nestjs/common";

import { RenderingModule } from "../rendering/rendering.module";

import { ConfigurationService } from "./configuration.service";
import { InputPromptingModule } from "./modules/input-prompting/input-prompting.module";
import { InputSchemaModule } from "./modules/input-schema/input-schema.module";
import { InputModule } from "./modules/input/input.module";
import { InstanceDiscoveryModule } from "./modules/instance-discovery/instance-discovery.module";
import { InstanceGroupModule } from "./modules/instance-group/instance-group.module";
import { TemplateDiscoveryModule } from "./modules/template-discovery/template-discovery.module";

/**
 * Provides the configuration layer's one public service.
 *
 * Only `ConfigurationService` is exported; a consumer injects it and nothing else from this package.
 */
@Module({
  controllers: [],
  exports: [ConfigurationService],
  imports: [
    InputModule,
    InputPromptingModule,
    InputSchemaModule,
    InstanceDiscoveryModule,
    InstanceGroupModule,
    RenderingModule,
    TemplateDiscoveryModule,
  ],
  providers: [ConfigurationService],
})
export class ConfigurationModule {}
