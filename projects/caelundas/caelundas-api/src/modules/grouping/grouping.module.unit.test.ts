import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupingModule } from "./grouping.module";
import { GroupingService } from "./grouping.service";
import { GroupingExtrasService } from "./modules/extras/grouping-extras.service";
import { GroupableService } from "./modules/groupable/groupable.service";
import { GroupingLabelsService } from "./modules/labels/grouping-labels.service";
import { GroupingPeriodsService } from "./modules/periods/grouping-periods.service";

describe(GroupingModule, () => {
  it("provides its services", () => {
    expectModuleProvides(
      GroupingModule,
      GroupingService,
      GroupableService,
      GroupingPeriodsService,
    );
  });

  it("exports its services", () => {
    expectModuleExports(
      GroupingModule,
      GroupingService,
      GroupableService,
      GroupingExtrasService,
      GroupingLabelsService,
    );
  });
});
