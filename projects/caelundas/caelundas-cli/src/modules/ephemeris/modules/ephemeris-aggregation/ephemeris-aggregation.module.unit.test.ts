import { describe, it } from "vitest";

import {
  expectModuleExports,
  expectModuleProvides,
} from "@codebase/testing/nestjs";

import { EphemerisAggregationModule } from "./ephemeris-aggregation.module";
import { EphemerisAggregationService } from "./ephemeris-aggregation.service";

describe(EphemerisAggregationModule, () => {
  it("provides its service", () => {
    expectModuleProvides(
      EphemerisAggregationModule,
      EphemerisAggregationService,
    );
  });

  it("exports its service", () => {
    expectModuleExports(
      EphemerisAggregationModule,
      EphemerisAggregationService,
    );
  });
});
