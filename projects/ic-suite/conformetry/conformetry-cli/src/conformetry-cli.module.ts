import { Module } from "@nestjs/common";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { GenerateModule } from "./modules/generate/generate.module";
import { InstancesModule } from "./modules/instances/instances.module";
import { TemplatesModule } from "./modules/templates/templates.module";
import { ValidateModule } from "./modules/validate/validate.module";

/**
 * Root NestJS application module, named for the project: `ConformetryCliModule`.
 */
@Module({
  imports: [
    DiscoveryModule,
    LoggerModule,
    GenerateModule,
    InstancesModule,
    TemplatesModule,
    ValidateModule,
  ],
})
export class ConformetryCliModule {}
