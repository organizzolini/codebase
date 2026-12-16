import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { JsonModule } from "./json.module";
import { JsonService } from "./json.service";
import { JsonComparisonModule } from "./modules/json-comparison/json-comparison.module";

describe(JsonModule, () => {
  it("exports and provides JsonService", () => {
    expectModuleExports(JsonModule, JsonService);
    expectModuleProvides(JsonModule, JsonService);
  });

  it("re-exports the module it publishes", () => {
    expectModuleExports(JsonModule, JsonComparisonModule);
  });

  it("imports the modules it composes", () => {
    expectModuleImports(JsonModule, JsonComparisonModule);
  });
});
