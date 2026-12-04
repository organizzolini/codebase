import { describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";
import {
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { UpgradeDependenciesCommand } from "./upgrade-dependencies.command";
import { UpgradeDependenciesModule } from "./upgrade-dependencies.module";

describe(UpgradeDependenciesModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    expectModuleImports(
      UpgradeDependenciesModule,
      LoggerModule,
      ProcessesModule,
    );
    expectModuleProvides(UpgradeDependenciesModule, UpgradeDependenciesCommand);
  });
});
