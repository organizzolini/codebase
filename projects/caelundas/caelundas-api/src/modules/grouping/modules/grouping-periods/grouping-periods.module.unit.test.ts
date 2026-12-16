import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupingPeriodsModule } from "./grouping-periods.module";
import { GroupingPeriodsService } from "./grouping-periods.service";

describe(GroupingPeriodsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(GroupingPeriodsModule, GroupingPeriodsService);
  });

  it("exports its service", () => {
    expectModuleExports(GroupingPeriodsModule, GroupingPeriodsService);
  });
});
