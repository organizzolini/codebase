import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleImports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { InputModule } from "../input/input.module";

import { ConfigurationModule } from "./configuration.module.js";
import { ConfigurationService } from "./configuration.service";

describe(ConfigurationModule, () => {
  it("provides and exports ConfigurationService", () => {
    expectModuleProvides(ConfigurationModule, ConfigurationService);
    expectModuleExports(ConfigurationModule, ConfigurationService);
  });

  it("imports the input module ConfigurationService is assembled from", () => {
    expectModuleImports(ConfigurationModule, InputModule);
  });
});
