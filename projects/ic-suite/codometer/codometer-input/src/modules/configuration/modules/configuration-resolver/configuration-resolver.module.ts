import { Module } from "@nestjs/common";

import { ConfigurationResolverService } from "./configuration-resolver.service";

/**
 * Provides the defaults a validated configuration is filled in with.
 */
@Module({
  controllers: [],
  exports: [ConfigurationResolverService],
  imports: [],
  providers: [ConfigurationResolverService],
})
export class ConfigurationResolverModule {}
