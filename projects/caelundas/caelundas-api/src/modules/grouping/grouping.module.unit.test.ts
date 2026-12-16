import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupingModule } from "./grouping.module";
import { GroupingService } from "./grouping.service";
import { GroupableModule } from "./modules/groupable/groupable.module";
import { GroupingLabelsModule } from "./modules/grouping-labels/grouping-labels.module";

describe(GroupingModule, () => {
  it("provides its services", () => {
    expectModuleProvides(GroupingModule, GroupingService);
  });

  it("imports the module of the flag it reads", () => {
    expectModuleImports(GroupingModule, GroupableModule);
  });

  it("exports its services and the flag's module", () => {
    expectModuleExports(
      GroupingModule,
      GroupingService,
      GroupableModule,
      GroupingLabelsModule,
    );
  });
});
