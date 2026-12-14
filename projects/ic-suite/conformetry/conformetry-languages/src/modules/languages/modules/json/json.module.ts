import { Module } from "@nestjs/common";

import { JsonService } from "./json.service";
import { JsonComparisonModule } from "./modules/json-comparison/json-comparison.module";

/**
 * Provides the JSON language validator.
 */
@Module({
  controllers: [],
  exports: [JsonComparisonModule, JsonService],
  imports: [JsonComparisonModule],
  providers: [JsonService],
})
export class JsonModule {}
