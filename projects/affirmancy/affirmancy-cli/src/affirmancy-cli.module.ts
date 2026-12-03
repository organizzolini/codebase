import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { DiscoveryModule } from "@nestjs/core";

import { LoggerModule } from "@codebase/observability";

import { environmentSchema } from "./affirmancy-cli.constants";
import { GenerateAffirmationsModule } from "./modules/generate-affirmations/generate-affirmations.module";
import { SeedModule } from "./modules/seed/seed.module";
import { SemanticsModule } from "./modules/semantics/semantics.module";
import { ThreadsModule } from "./modules/thread/modules/threads/threads.module";
import { ThreadModule } from "./modules/thread/thread.module";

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
    GenerateAffirmationsModule,
    ThreadsModule,
    SemanticsModule,
    SeedModule,
    ThreadModule,
  ],
})
export class MainModule {}
