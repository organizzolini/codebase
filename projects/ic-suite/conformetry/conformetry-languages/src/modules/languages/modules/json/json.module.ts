import { Module } from "@nestjs/common";

import { JsonComparisonModule } from "../json-comparison/json-comparison.module";

import { JsonService } from "./json.service";

/**
 * Provides the JSON language validator.
 */
@Module({
  controllers: [],
  exports: [JsonService],
  imports: [JsonComparisonModule],
  providers: [JsonService],
})
export class JsonModule {}
