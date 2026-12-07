import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./conformetry-cli.constants";
import { GenerateModule } from "./modules/generate/generate.module";
import { InstancesModule } from "./modules/instances/instances.module";
import { TemplatesModule } from "./modules/templates/templates.module";
import { ValidateModule } from "./modules/validate/validate.module";

/**
 * Root NestJS application module, named for the project: `ConformetryCliModule`.
 */
@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: "configuration/.env",
      isGlobal: true,
      validate: (config: Record<string, unknown>) =>
        environmentSchema.parse(config),
    }),
    DiscoveryModule,
    LoggerModule,
    GenerateModule,
    InstancesModule,
    TemplatesModule,
    ValidateModule,
  ],
})
export class ConformetryCliModule {}
