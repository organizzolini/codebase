import { Module } from "@nestjs/common";

import { ModelModule } from "../../../model/model.module";
import { BlockMeaningModule } from "../block-meaning/block-meaning.module";
import { RecordCoinagesModule } from "../record-coinages/record-coinages.module";

import { DefineCoinagesService } from "./define-coinages.service";

/**
 * Registers the definition writer over the model contract, which binds to
 * OpenRouter and reads its variables on first use, so importing it never fails at boot.
 */
@Module({
  controllers: [],
  exports: [DefineCoinagesService],
  imports: [ModelModule, RecordCoinagesModule, BlockMeaningModule],
  providers: [DefineCoinagesService],
})
export class DefineCoinagesModule {}
