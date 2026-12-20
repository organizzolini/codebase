import { Module } from "@nestjs/common";

import { ComposeCoinagesService } from "./compose-coinages.service";
import { ComposeReadingsModule } from "./modules/compose-readings/compose-readings.module";

/**
 * Registers the compose candidates service, which reads and writes only the
 * database and never the model, so it needs no configuration to boot.
 */
@Module({
  controllers: [],
  exports: [ComposeCoinagesService],
  imports: [ComposeReadingsModule],
  providers: [ComposeCoinagesService],
})
export class ComposeCoinagesModule {}
