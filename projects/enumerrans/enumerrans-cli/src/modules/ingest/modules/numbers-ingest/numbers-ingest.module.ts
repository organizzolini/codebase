import { Module } from "@nestjs/common";

import {
  ClassifyModule,
  FriendlinessModule,
  SequencesModule,
  SievesModule,
} from "@codebase/enumerrans-core";
import { LoggerModule } from "@codebase/observability";

import { NumbersIngestService } from "./numbers-ingest.service";

/** Owns the numbers step: writes every number and its edges. */
@Module({
  controllers: [],
  exports: [NumbersIngestService],
  imports: [
    LoggerModule,
    ClassifyModule,
    FriendlinessModule,
    SequencesModule,
    SievesModule,
  ],
  providers: [NumbersIngestService],
})
export class NumbersIngestModule {}
