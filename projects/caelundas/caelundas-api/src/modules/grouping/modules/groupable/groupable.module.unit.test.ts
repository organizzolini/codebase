import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupableModule } from "./groupable.module";
import { GroupableService } from "./groupable.service";

describe(GroupableModule, () => {
  it("provides its service", () => {
    expectModuleProvides(GroupableModule, GroupableService);
  });

  it("exports its service", () => {
    expectModuleExports(GroupableModule, GroupableService);
  });
});
