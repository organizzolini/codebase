import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { LayoutsModule } from "./layouts.module";
import { LayoutsResolver } from "./layouts.resolver";
import { LayoutsService } from "./layouts.service";

describe(LayoutsModule, () => {
  it("provides its resolver and service", () => {
    expectModuleProvides(LayoutsModule, LayoutsResolver, LayoutsService);
  });

  it("exports its service", () => {
    expectModuleExports(LayoutsModule, LayoutsService);
  });
});
