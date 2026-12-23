import { Module } from "@nestjs/common";

import { FieldsService } from "./fields.service";

/** Holds the catalog's field table, exported from its `.constants` file. */
@Module({
  controllers: [],
  exports: [FieldsService],
  imports: [],
  providers: [FieldsService],
})
export class FieldsModule {}
