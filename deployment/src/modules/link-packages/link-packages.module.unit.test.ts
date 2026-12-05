import { describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";
import {
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ReleaseGroupModule } from "../release-group/release-group.module";

import { LinkPackagesCommand } from "./link-packages.command";
import { LinkPackagesModule } from "./link-packages.module";
import { LinkPackagesService } from "./link-packages.service";

describe(LinkPackagesModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    expectModuleImports(
      LinkPackagesModule,
      LoggerModule,
      ProcessesModule,
      ReleaseGroupModule,
    );
    expectModuleProvides(
      LinkPackagesModule,
      LinkPackagesCommand,
      LinkPackagesService,
    );
  });
});
