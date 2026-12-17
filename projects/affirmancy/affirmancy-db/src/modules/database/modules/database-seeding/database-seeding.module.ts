import { Module } from "@nestjs/common";

import { DatabaseSeedingService } from "./database-seeding.service";

/** Provides Title Case formatting for seeded database display names. */
@Module({
  controllers: [],
  exports: [DatabaseSeedingService],
  imports: [],
  providers: [DatabaseSeedingService],
})
export class DatabaseSeedingModule {}
