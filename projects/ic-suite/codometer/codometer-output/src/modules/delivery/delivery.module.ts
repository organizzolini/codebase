import { Module } from "@nestjs/common";

import { DeliveryService } from "./delivery.service";
import { JsonModule } from "./modules/json/json.module";
import { MarkdownModule } from "./modules/markdown/markdown.module";

/**
 * NestJS module that writes every resolved output a run produces.
 */
@Module({
  controllers: [],
  exports: [DeliveryService, JsonModule, MarkdownModule],
  imports: [JsonModule, MarkdownModule],
  providers: [DeliveryService],
})
export class DeliveryModule {}
