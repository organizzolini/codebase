import { Module } from "@nestjs/common";

import { MeanderawDatabaseModule } from "@codebase/meanderaw-db";

import { AttributesModule } from "../../../attributes/attributes.module";
import { AttributeCatalogModule } from "../../../attributes/modules/attribute-catalog/attribute-catalog.module";
import { DrawRecordModule } from "../draw-record/draw-record.module";
import { DrawWriteModule } from "../draw-write/draw-write.module";

import { DrawCodeService } from "./draw-code.service";

/**
 * NestJS module providing DrawCodeService. Exports {@link DrawCodeService}.
 */
@Module({
  controllers: [],
  exports: [DrawCodeService],
  imports: [
    AttributeCatalogModule,
    AttributesModule,
    DrawRecordModule,
    DrawWriteModule,
    MeanderawDatabaseModule,
  ],
  providers: [DrawCodeService],
})
export class DrawCodeModule {}
