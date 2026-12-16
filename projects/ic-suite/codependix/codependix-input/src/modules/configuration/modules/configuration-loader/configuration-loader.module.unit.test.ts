import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { ConfigurationLoaderModule } from "./configuration-loader.module";
import { ConfigurationLoaderService } from "./configuration-loader.service";

describe(ConfigurationLoaderModule, () => {
  it("exports and provides ConfigurationLoaderService", () => {
    expectModuleExports(ConfigurationLoaderModule, ConfigurationLoaderService);
    expectModuleProvides(ConfigurationLoaderModule, ConfigurationLoaderService);
  });
});
