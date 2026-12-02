import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./affirmancy-cli.constants";
import { GenerateModule } from "./modules/generate/generate.module";
import { SeedModule } from "./modules/seed/seed.module";
import { SemanticsModule } from "./modules/semantics/semantics.module";

/**
 * Root NestJS application module. Each command owns a module that imports what
 * it needs, so this one registers only the shared pieces and the commands.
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
    SemanticsModule,
    SeedModule,
  ],
})
export class MainModule {}
