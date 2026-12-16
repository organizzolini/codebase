import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EventFilterValuesModule } from "./event-filter-values.module";
import { EventFilterValuesService } from "./event-filter-values.service";

describe(EventFilterValuesModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EventFilterValuesModule, EventFilterValuesService);
  });

  it("exports its service", () => {
    expectModuleExports(EventFilterValuesModule, EventFilterValuesService);
  });
});
