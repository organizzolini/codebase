import { Module } from "@nestjs/common";

import { DictionaryErrorsService } from "./dictionary-errors.service";

/**
 * Dictionary errors module: the refusals every dictionary service shares.
 */
@Module({
  controllers: [],
  exports: [DictionaryErrorsService],
  imports: [],
  providers: [DictionaryErrorsService],
})
export class DictionaryErrorsModule {}
