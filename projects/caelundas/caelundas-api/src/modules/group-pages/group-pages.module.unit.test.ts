import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { GroupPagesMetricsService } from "./group-pages-metrics.service";
import { GroupPagesModule } from "./group-pages.module";
import { GroupPagesResolver } from "./group-pages.resolver";
import { GroupPagesService } from "./group-pages.service";

describe(GroupPagesModule, () => {
  it("provides its resolver and services", () => {
    expectModuleProvides(
      GroupPagesModule,
      GroupPagesMetricsService,
      GroupPagesResolver,
      GroupPagesService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(GroupPagesModule, GroupPagesService);
  });
});
