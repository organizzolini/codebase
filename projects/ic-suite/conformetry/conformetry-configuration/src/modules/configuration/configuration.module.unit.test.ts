import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { RenderingModule } from "../rendering/rendering.module";

import { ConfigurationModule } from "./configuration.module.js";
import { ConfigurationService } from "./configuration.service";
import { InputPromptingModule } from "./modules/input-prompting/input-prompting.module";
import { InputSchemaModule } from "./modules/input-schema/input-schema.module";
import { InputModule } from "./modules/input/input.module";
import { InstanceDiscoveryModule } from "./modules/instance-discovery/instance-discovery.module";
import { InstanceGroupModule } from "./modules/instance-group/instance-group.module";
import { TemplateDiscoveryModule } from "./modules/template-discovery/template-discovery.module";

describe(ConfigurationModule, () => {
  it("provides and exports ConfigurationService", () => {
    expectModuleProvides(ConfigurationModule, ConfigurationService);
    expectModuleExports(ConfigurationModule, ConfigurationService);
  });

  it("imports the modules ConfigurationService is assembled from", () => {
    expectModuleImports(
      ConfigurationModule,
      InputModule,
      InputPromptingModule,
      InputSchemaModule,
      InstanceDiscoveryModule,
      InstanceGroupModule,
      RenderingModule,
      TemplateDiscoveryModule,
    );
  });
});
