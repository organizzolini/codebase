import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { RenderingModule } from "../../../../../rendering/rendering.module";
import { TemplateDiscoveryModule } from "../../../template-discovery/template-discovery.module";

import { InstanceDiscoveryMatchingModule } from "./instance-discovery-matching.module";
import { InstanceDiscoveryMatchingService } from "./instance-discovery-matching.service";

describe(InstanceDiscoveryMatchingModule, () => {
  it("exports and provides InstanceDiscoveryMatchingService", () => {
    expectModuleExports(
      InstanceDiscoveryMatchingModule,
      InstanceDiscoveryMatchingService,
    );
    expectModuleProvides(
      InstanceDiscoveryMatchingModule,
      InstanceDiscoveryMatchingService,
    );
  });

  it("imports the modules it renders and discovers templates through", () => {
    expectModuleImports(
      InstanceDiscoveryMatchingModule,
      RenderingModule,
      TemplateDiscoveryModule,
    );
  });
});
