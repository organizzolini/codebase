import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { InstanceDiscoveryLocatingModule } from "./instance-discovery-locating.module";
import { InstanceDiscoveryLocatingService } from "./instance-discovery-locating.service";

describe(InstanceDiscoveryLocatingModule, () => {
  it("exports and provides InstanceDiscoveryLocatingService", () => {
    expectModuleExports(
      InstanceDiscoveryLocatingModule,
      InstanceDiscoveryLocatingService,
    );
    expectModuleProvides(
      InstanceDiscoveryLocatingModule,
      InstanceDiscoveryLocatingService,
    );
  });
});
