import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { LayoutsModule } from "./layouts.module";
import { LayoutsResolver } from "./layouts.resolver";
import { LayoutsService } from "./layouts.service";
import { WindowsService } from "./modules/windows/windows.service";

describe(LayoutsModule, () => {
  it("provides its resolver and services", () => {
    expectModuleProvides(
      LayoutsModule,
      LayoutsResolver,
      LayoutsService,
      WindowsService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(LayoutsModule, LayoutsService);
  });
});
