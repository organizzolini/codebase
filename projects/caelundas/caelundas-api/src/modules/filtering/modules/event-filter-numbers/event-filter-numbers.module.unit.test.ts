import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EventFilterNumbersModule } from "./event-filter-numbers.module";
import { EventFilterNumbersService } from "./event-filter-numbers.service";

describe(EventFilterNumbersModule, () => {
  it("provides its service", () => {
    expectModuleProvides(EventFilterNumbersModule, EventFilterNumbersService);
  });

  it("exports its service", () => {
    expectModuleExports(EventFilterNumbersModule, EventFilterNumbersService);
  });
});
