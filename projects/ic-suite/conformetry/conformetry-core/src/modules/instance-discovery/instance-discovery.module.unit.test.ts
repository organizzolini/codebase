import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { TemplateDiscoveryModule } from "../template-discovery/template-discovery.module";

import { InstanceDiscoveryModule } from "./instance-discovery.module";
import { InstanceDiscoveryService } from "./instance-discovery.service";
import { InstanceDiscoveryDirectoriesModule } from "./modules/instance-discovery-directories/instance-discovery-directories.module";
import { InstanceDiscoveryLocatingModule } from "./modules/instance-discovery-locating/instance-discovery-locating.module";
import { InstanceDiscoveryMatchingModule } from "./modules/instance-discovery-matching/instance-discovery-matching.module";
import { InstanceGroupModule } from "./modules/instance-group/instance-group.module";

describe(InstanceDiscoveryModule, () => {
  it("provides InstanceDiscoveryService and exports it with its children", () => {
    expectModuleProvides(InstanceDiscoveryModule, InstanceDiscoveryService);
    expectModuleExports(
      InstanceDiscoveryModule,
      InstanceDiscoveryService,
      InstanceDiscoveryDirectoriesModule,
      InstanceDiscoveryLocatingModule,
      InstanceDiscoveryMatchingModule,
      TemplateDiscoveryModule,
    );
  });

  it("imports the modules instance discovery is assembled from", () => {
    expectModuleImports(
      InstanceDiscoveryModule,
      InstanceDiscoveryDirectoriesModule,
      InstanceDiscoveryLocatingModule,
      InstanceDiscoveryMatchingModule,
      InstanceGroupModule,
      TemplateDiscoveryModule,
    );
  });
});
