import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupPagesModule } from "./group-pages.module";
import { GroupPagesResolver } from "./group-pages.resolver";
import { GroupPagesService } from "./group-pages.service";
import { GroupingExtrasService } from "./modules/grouping-extras/grouping-extras.service";

describe(GroupPagesModule, () => {
  it("provides its resolver and service", () => {
    expectModuleProvides(
      GroupPagesModule,
      GroupingExtrasService,
      GroupPagesResolver,
      GroupPagesService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(GroupPagesModule, GroupPagesService);
  });
});
