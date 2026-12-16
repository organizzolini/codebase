import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupingExtrasModule } from "./grouping-extras.module";
import { GroupingExtrasService } from "./grouping-extras.service";

describe(GroupingExtrasModule, () => {
  it("provides its service", () => {
    expectModuleProvides(GroupingExtrasModule, GroupingExtrasService);
  });

  it("exports its service", () => {
    expectModuleExports(GroupingExtrasModule, GroupingExtrasService);
  });
});
