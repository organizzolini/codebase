import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent, CalendarEventFact } from "@codebase/caelundas-db";

import { FactsService } from "./facts.service";

/**
 * Facts module: measures metrics over whole days in SQL, from the stored facts
 * and the catalog's measures, so no event is loaded into memory.
 */
@Module({
  controllers: [],
  exports: [FactsService],
  imports: [TypeOrmModule.forFeature([CalendarEvent, CalendarEventFact])],
  providers: [FactsService],
})
export class FactsModule {}
