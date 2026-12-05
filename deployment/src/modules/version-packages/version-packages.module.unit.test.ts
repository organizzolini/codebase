import { describe, expect, it } from "vitest";

import { LoggerModule } from "@codebase/observability";
import { ProcessesModule } from "@codebase/processes";
import {
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { MainTipModule } from "../main-tip/main-tip.module";
import { TagPackagesModule } from "../tag-packages/tag-packages.module";

import { ImageBuildFilesModule } from "./modules/image-build-files/image-build-files.module";
import { VersionPackagesCommand } from "./version-packages.command";
import { VersionPackagesModule } from "./version-packages.module";
import { VersionPackagesService } from "./version-packages.service";

describe(VersionPackagesModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    expectModuleImports(
      VersionPackagesModule,
      ImageBuildFilesModule,
      LoggerModule,
      MainTipModule,
      ProcessesModule,
      TagPackagesModule,
    );

    expectModuleProvides(
      VersionPackagesModule,
      VersionPackagesCommand,
      VersionPackagesService,
    );
  });
});
