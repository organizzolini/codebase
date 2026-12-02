import { describe, expect, it } from "vitest";

import { ProcessesModule } from "@codebase/processes";
import {
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MainTipModule } from "./main-tip.module";
import { MainTipService } from "./main-tip.service";

describe(MainTipModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    expectModuleImports(MainTipModule, ProcessesModule);
    expectModuleProvides(MainTipModule, MainTipService);
  });
});
