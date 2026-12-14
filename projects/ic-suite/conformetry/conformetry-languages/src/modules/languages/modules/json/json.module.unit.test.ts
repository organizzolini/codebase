import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { JsonComparisonModule } from "../json-comparison/json-comparison.module";

import { JsonModule } from "./json.module";
import { JsonService } from "./json.service";

describe(JsonModule, () => {
  it("exports and provides JsonService", () => {
    expectModuleExports(JsonModule, JsonService);
    expectModuleProvides(JsonModule, JsonService);
  });

  it("imports the modules it composes", () => {
    expectModuleImports(JsonModule, JsonComparisonModule);
  });
});
