import { Module } from "@nestjs/common";
import { TypeOrmModule } from "@nestjs/typeorm";

import { CalendarEvent } from "@codebase/caelundas-db";

import { TagsModule } from "../../../tags/tags.module";

import { EventRecordsService } from "./event-records.service";

/**
 * Event records module: reads stored events in batches, each as the record
 * filters, groups and metrics read.
 */
@Module({
  controllers: [],
  exports: [EventRecordsService],
  imports: [TypeOrmModule.forFeature([CalendarEvent]), TagsModule],
  providers: [EventRecordsService],
})
export class EventRecordsModule {}
