import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldLinesModule } from "./skyfield-lines.module";
import { SkyfieldLinesService } from "./skyfield-lines.service";

describe(SkyfieldLinesModule, () => {
  it("provides its service", () => {
    expectModuleProvides(SkyfieldLinesModule, SkyfieldLinesService);
  });

  it("exports its service", () => {
    expectModuleExports(SkyfieldLinesModule, SkyfieldLinesService);
  });
});
