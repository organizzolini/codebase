import { describe, expect, it } from "vitest";

import {
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ProcessRunnerModule } from "../../../process-runner/process-runner.module";
import { ReleaseGroupModule } from "../../../release-group/release-group.module";

import { ImageBuildFilesModule } from "./image-build-files.module";
import { ImageBuildFilesService } from "./image-build-files.service";

describe(ImageBuildFilesModule, () => {
  it("registers expected imports and providers", () => {
    expect.hasAssertions();

    expectModuleImports(
      ImageBuildFilesModule,
      ProcessRunnerModule,
      ReleaseGroupModule,
    );
    expectModuleProvides(ImageBuildFilesModule, ImageBuildFilesService);
  });
});
