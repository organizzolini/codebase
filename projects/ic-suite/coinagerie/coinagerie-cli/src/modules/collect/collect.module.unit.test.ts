import { RunModule } from "@coinagerie/core";
import { describe, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { CollectCommand } from "./collect.command";
import { CollectModule } from "./collect.module";

describe(CollectModule, () => {
  it("exports and provides CollectCommand", () => {
    expectModuleExports(CollectModule, CollectCommand);
    expectModuleProvides(CollectModule, CollectCommand);
    expectModuleImports(CollectModule, LoggerModule, RunModule);
  });
});
