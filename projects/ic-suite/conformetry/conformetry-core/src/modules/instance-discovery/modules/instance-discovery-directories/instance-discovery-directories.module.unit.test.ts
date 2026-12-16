import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { InstanceDiscoveryDirectoriesModule } from "./instance-discovery-directories.module";
import { InstanceDiscoveryDirectoriesService } from "./instance-discovery-directories.service";

describe(InstanceDiscoveryDirectoriesModule, () => {
  it("exports and provides InstanceDiscoveryDirectoriesService", () => {
    expectModuleExports(
      InstanceDiscoveryDirectoriesModule,
      InstanceDiscoveryDirectoriesService,
    );
    expectModuleProvides(
      InstanceDiscoveryDirectoriesModule,
      InstanceDiscoveryDirectoriesService,
    );
  });
});
