import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

/**
 * Root NestJS application module, named for the project: `{{namePascalCase}}Module`.
 */
@Module({
  imports: [
    DiscoveryModule,
    LoggerModule,
  ],
})
export class {{namePascalCase}}Module {}
