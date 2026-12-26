import { Module } from "@nestjs/common";

import { JsonModule } from "../json/json.module";
import { MarkdownModule } from "../markdown/markdown.module";
import { ReconciliationModule } from "../reconciliation/reconciliation.module";

import { DeliveryService } from "./delivery.service";

/**
 * Provides checking and writing every glossary destination, wired to every
 * format a destination can be written in.
 */
@Module({
  controllers: [],
  exports: [DeliveryService],
  imports: [ReconciliationModule, JsonModule, MarkdownModule],
  providers: [DeliveryService],
})
export class DeliveryModule {}
