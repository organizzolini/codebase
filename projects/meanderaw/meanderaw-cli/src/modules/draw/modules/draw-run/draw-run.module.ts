import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";
import { LoggerModule } from "@codebase/observability";

import { AttributeCatalogModule } from "../../../attributes/modules/attribute-catalog/attribute-catalog.module";
import { DrawWriteModule } from "../draw-write/draw-write.module";

import { DrawRunService } from "./draw-run.service";
import { DrawEnumerationModule } from "./modules/draw-enumeration/draw-enumeration.module";

/**
 * Owns the full draw run: enumeration and the historical corpus, their links,
 * in one transaction.
 */
@Module({
  controllers: [],
  exports: [DrawRunService],
  imports: [
    AttributeCatalogModule,
    DrawEnumerationModule,
    DrawWriteModule,
    LoggerModule,
    MeanderawDatabaseModule,
  ],
  providers: [DrawRunService],
})
export class DrawRunModule {}
