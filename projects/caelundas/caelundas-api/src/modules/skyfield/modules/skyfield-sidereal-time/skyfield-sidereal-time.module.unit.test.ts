import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { SkyfieldSiderealTimeModule } from "./skyfield-sidereal-time.module";
import { SkyfieldSiderealTimeService } from "./skyfield-sidereal-time.service";

describe(SkyfieldSiderealTimeModule, () => {
  it("provides its service", () => {
    expectModuleProvides(
      SkyfieldSiderealTimeModule,
      SkyfieldSiderealTimeService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(
      SkyfieldSiderealTimeModule,
      SkyfieldSiderealTimeService,
    );
  });
});
