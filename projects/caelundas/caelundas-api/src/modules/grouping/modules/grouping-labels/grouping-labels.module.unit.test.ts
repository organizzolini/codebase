import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupingLabelsModule } from "./grouping-labels.module";
import { GroupingLabelsService } from "./grouping-labels.service";

describe(GroupingLabelsModule, () => {
  it("provides its service", () => {
    expectModuleProvides(GroupingLabelsModule, GroupingLabelsService);
  });

  it("exports its service", () => {
    expectModuleExports(GroupingLabelsModule, GroupingLabelsService);
  });
});
