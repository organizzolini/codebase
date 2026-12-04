import { describe, expect, it } from "vitest";

import { ProcessesModule } from "@codebase/processes";
import {
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ReleaseGroupModule } from "./release-group.module";
import { ReleaseGroupService } from "./release-group.service";

describe(ReleaseGroupModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    expectModuleImports(ReleaseGroupModule, ProcessesModule);
    expectModuleProvides(ReleaseGroupModule, ReleaseGroupService);
  });
});
