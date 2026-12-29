import { Module } from "@nestjs/common";

import { ConfigurationService } from "./configuration.service";
import { ConfigurationFlagsModule } from "./modules/configuration-flags/configuration-flags.module";
import { ConfigurationLoaderModule } from "./modules/configuration-loader/configuration-loader.module";
import { ConfigurationResolverModule } from "./modules/configuration-resolver/configuration-resolver.module";
import { ConfigurationSourcesModule } from "./modules/configuration-sources/configuration-sources.module";

/**
 * Provides the configuration layer's one public service.
 *
 * The flags, loader, resolver and sources modules are imported rather than exported:
 * they are how `ConfigurationService` reads a file and the command line, and
 * nothing outside this package injects any of them.
 */
@Module({
  controllers: [],
  exports: [ConfigurationService],
  imports: [
    ConfigurationFlagsModule,
    ConfigurationLoaderModule,
    ConfigurationResolverModule,
    ConfigurationSourcesModule,
  ],
  providers: [ConfigurationService],
})
export class ConfigurationModule {}
