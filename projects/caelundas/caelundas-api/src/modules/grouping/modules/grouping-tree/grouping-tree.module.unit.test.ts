import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupingTreeModule } from "./grouping-tree.module";
import { GroupingTreeService } from "./grouping-tree.service";

describe(GroupingTreeModule, () => {
  it("provides its service", () => {
    expectModuleProvides(GroupingTreeModule, GroupingTreeService);
  });

  it("exports its service", () => {
    expectModuleExports(GroupingTreeModule, GroupingTreeService);
  });
});
