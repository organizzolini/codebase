import { ConfigurationModule } from "@coinagerie/input";
import {
  ComparisonModule,
  DeliveryModule,
  JsonModule,
  MarkdownModule,
} from "@coinagerie/output";
import { Module } from "@nestjs/common";

import { VocabularyModule } from "../vocabulary/vocabulary.module";

import { RunService } from "./run.service";

/**
 * Provides the whole run behind the `coinagerie` command and the `check`
 * executor: resolve the configuration, collect the words, then print, check,
 * or write the glossaries through the output layer.
 */
@Module({
  controllers: [],
  exports: [RunService],
  imports: [
    ComparisonModule,
    ConfigurationModule,
    DeliveryModule,
    JsonModule,
    MarkdownModule,
    VocabularyModule,
  ],
  providers: [RunService],
})
export class RunModule {}
