import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { Meander } from "../meander/meander.entities";

import { MeanderawDatabasePatternsService } from "./meanderaw-database-patterns.service";

/**
 * Provides the service that reads pattern counts and meander rows by pattern
 * characteristic, over the `Meander` repository `DatabaseModule` connects.
 */
@Module({
  controllers: [],
  exports: [MeanderawDatabasePatternsService],
  imports: [TypeOrmModule.forFeature([Meander])],
  providers: [MeanderawDatabasePatternsService],
})
export class MeanderawDatabasePatternsModule {}
