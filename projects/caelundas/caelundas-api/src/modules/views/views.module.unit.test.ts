import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ViewsModule } from "./views.module";
import { ViewsResolver } from "./views.resolver";
import { ViewsService } from "./views.service";

describe(ViewsModule, () => {
  it("provides its resolver and service", () => {
    expectModuleProvides(ViewsModule, ViewsResolver, ViewsService);
  });

  it("exports its service", () => {
    expectModuleExports(ViewsModule, ViewsService);
  });
});
