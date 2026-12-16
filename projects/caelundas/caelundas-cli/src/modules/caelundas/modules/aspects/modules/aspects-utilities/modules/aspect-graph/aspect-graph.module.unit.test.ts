import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { AspectGraphModule } from "./aspect-graph.module";
import { AspectGraphService } from "./aspect-graph.service";

describe(AspectGraphModule, () => {
  it("provides its service", () => {
    expectModuleProvides(AspectGraphModule, AspectGraphService);
  });

  it("exports its service", () => {
    expectModuleExports(AspectGraphModule, AspectGraphService);
  });
});
