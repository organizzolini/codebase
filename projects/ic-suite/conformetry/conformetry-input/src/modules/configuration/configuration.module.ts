import { Module } from "@nestjs/common";

import { InputModule } from "../input/input.module";

import { ConfigurationService } from "./configuration.service";

/**
 * Provides the configuration layer's one public service.
 *
 * Only `ConfigurationService` is exported; a consumer injects it and nothing else from this package.
 */
@Module({
  controllers: [],
  exports: [ConfigurationService],
  imports: [InputModule],
  providers: [ConfigurationService],
})
export class ConfigurationModule {}
