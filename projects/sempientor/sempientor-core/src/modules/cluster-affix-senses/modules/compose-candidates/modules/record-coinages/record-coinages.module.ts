import { Module } from "@nestjs/common";

import { RecordCoinagesService } from "./record-coinages.service";

/**
 * Registers the coinages service, which reads and writes only the database
 * and never calls a model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [RecordCoinagesService],
  imports: [],
  providers: [RecordCoinagesService],
})
export class RecordCoinagesModule {}
