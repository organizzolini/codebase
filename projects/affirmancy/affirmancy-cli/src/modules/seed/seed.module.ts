import { Module } from "@nestjs/common";

import { DatabaseModule } from "@codebase/affirmancy-db";
import { LoggerModule } from "@codebase/observability";

import { SeedCommand } from "./seed.command";

/**
 * Registers the `seed` command. `DatabaseModule` opens the connection and
 * exports every module whose seeding service the command runs.
 */
@Module({
  controllers: [],
  exports: [SeedCommand],
  imports: [DatabaseModule, LoggerModule],
  providers: [SeedCommand],
})
export class SeedModule {}
