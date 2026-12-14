import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { JsonComparisonModule } from "./json-comparison.module";
import { JsonComparisonService } from "./json-comparison.service";

describe(JsonComparisonModule, () => {
  it("exports and provides JsonComparisonService", () => {
    expectModuleExports(JsonComparisonModule, JsonComparisonService);
    expectModuleProvides(JsonComparisonModule, JsonComparisonService);
  });
});
